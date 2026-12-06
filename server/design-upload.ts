import {randomUUID} from 'node:crypto';
import {resolveOwnerSession} from './auth.ts';
import type {AuthEnv} from './auth.ts';
import {enforceRateLimit} from './rate-limit.ts';
import {liveBackend,liveResponse} from './live-commerce.ts';
import {boundedProviderText} from './whop.ts';

const PROJECT='https://cepmvqqrjcvhyzszqand.supabase.co';
const BUCKET='bud-site-designs';
const MAX_IMAGE_BYTES=4*1024*1024;
const envNow=():AuthEnv=>(globalThis as unknown as {process?:{env?:AuthEnv}}).process?.env??{};
function validSignature(buffer:ArrayBuffer,type:string){
 const a=new Uint8Array(buffer,0,Math.min(buffer.byteLength,16));
 if(type==='image/png')return a.length>=8&&[137,80,78,71,13,10,26,10].every((b,i)=>a[i]===b);
 if(type==='image/jpeg')return a.length>=3&&a[0]===255&&a[1]===216&&a[2]===255;
 if(type==='image/webp')return a.length>=12&&String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WEBP';
 return false;
}
/** Only the Discord-verified owner can submit media; never expose service keys to browsers. */
export async function handleDesignUpload(request:Request,env:AuthEnv=envNow(),transport:typeof fetch=fetch):Promise<Response>{
 if(request.method!=='POST')return liveResponse(405,'METHOD_NOT_ALLOWED');
 const secret=liveBackend(env);
 if(env.BUD_OWNER_PANEL_ENABLED!=='true'||env.BUD_AUTH_ENABLED!=='true'||!env.BUD_APP_ORIGIN||!secret)return liveResponse(503,'OWNER_PANEL_NOT_CONFIGURED');
 const url=new URL(request.url);
 if(url.origin!==env.BUD_APP_ORIGIN||request.headers.get('origin')!==url.origin||!url.pathname.endsWith('/api/owner')||url.searchParams.size!==1||url.searchParams.get('upload')!=='design')return liveResponse(403,'ORIGIN_DENIED');
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data;'))return liveResponse(415,'INVALID_REQUEST');
 const claimed=Number(request.headers.get('content-length')||0);
 if(!Number.isFinite(claimed)||claimed>MAX_IMAGE_BYTES+1024*64)return liveResponse(413,'IMAGE_TOO_LARGE');
 let refreshed:Headers|undefined;
 try{
  const limited=await enforceRateLimit(request,env,transport,'host');if(limited)return limited;
  const session=await resolveOwnerSession(request,env,transport);
  if(!session)return liveResponse(401,'DISCORD_AUTH_REQUIRED');
  refreshed=session.headers;
  const ownerResult=await transport(PROJECT+'/rest/v1/rpc/bud_owner_check',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
   headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json'},
   body:JSON.stringify({p_actor:session.hostId,p_discord:session.discordId})
  });
  if(!ownerResult.ok)return liveResponse(503,'OWNER_SERVICE_UNAVAILABLE',undefined,refreshed);
  const isOwner=JSON.parse(await boundedProviderText(ownerResult.body,128))===true;
  if(!isOwner)return liveResponse(403,'OWNER_REQUIRED',undefined,refreshed);
  const data=await request.formData();
  const file=data.get('file');
  if(!(file instanceof File)||Array.from(data.keys()).some(key=>key!=='file')||file.size<24||file.size>MAX_IMAGE_BYTES)return liveResponse(400,'INVALID_REQUEST',undefined,refreshed);
  const types:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
  const ext=types[file.type];
  if(!ext)return liveResponse(415,'INVALID_IMAGE_TYPE',undefined,refreshed);
  const buffer=await file.arrayBuffer();
  if(!validSignature(buffer,file.type))return liveResponse(415,'INVALID_IMAGE_TYPE',undefined,refreshed);
  const key='gallery/'+randomUUID()+'.'+ext;
  const put=await transport(PROJECT+'/storage/v1/object/'+BUCKET+'/'+key,{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
   headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':file.type,'Cache-Control':'max-age=31536000','x-upsert':'false'},
   body:buffer
  });
  if(!put.ok)return liveResponse(503,'DESIGN_UPLOAD_FAILED',undefined,refreshed);
  return liveResponse(200,'OK',{imageUrl:PROJECT+'/storage/v1/object/public/'+BUCKET+'/'+key},refreshed);
 }catch{return liveResponse(503,'DESIGN_UPLOAD_FAILED',undefined,refreshed);}
}
