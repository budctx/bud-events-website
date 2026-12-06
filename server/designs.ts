import {liveBackend,liveResponse} from './live-commerce.ts';
import type {AuthEnv} from './auth.ts';
import {boundedProviderText} from './whop.ts';

const PROJECT='https://cepmvqqrjcvhyzszqand.supabase.co';
const envNow=():AuthEnv=>(globalThis as unknown as {process?:{env?:AuthEnv}}).process?.env??{};
export type PublicDesign={id:string;title:string;imageUrl:string;description:string};
export async function handlePublicDesigns(request:Request,env:AuthEnv=envNow(),transport:typeof fetch=fetch):Promise<Response>{
 if(request.method!=='GET')return liveResponse(405,'METHOD_NOT_ALLOWED');
 const url=new URL(request.url);
 if(!url.pathname.endsWith('/api/owner')||url.searchParams.size!==1||url.searchParams.get('public')!=='designs')return liveResponse(400,'INVALID_REQUEST');
 const secret=liveBackend(env);
 // Vercel Preview deliberately has no production Supabase credentials.
 // Render an explicit read-only preview state instead of misreporting a database outage.
 // Never mask missing credentials on the production deployment.
 if(!secret){
  if(env.VERCEL_ENV==='preview'){
   const empty=liveResponse(200,'OK',[]);
   empty.headers.set('X-Bud-Designs-Mode','preview');
   return empty;
  }
  return liveResponse(503,'DESIGNS_NOT_CONFIGURED');
 }
 try{
  const response=await transport(PROJECT+'/rest/v1/rpc/bud_site_designs_public',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
   headers:{apikey:secret,Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:'{}'
  });
  if(!response.ok)return liveResponse(503,'DESIGNS_UNAVAILABLE');
  const data:unknown=JSON.parse(await boundedProviderText(response.body,128000));
  if(!Array.isArray(data)||data.length>120)return liveResponse(503,'DESIGNS_UNAVAILABLE');
  const valid=(value:unknown):value is PublicDesign=>{
   if(!value||typeof value!=='object'||Array.isArray(value))return false;
   const item=value as Record<string,unknown>;
   if(typeof item.id!=='string'||typeof item.title!=='string'||typeof item.imageUrl!=='string'||typeof item.description!=='string'||item.title.length>100||item.description.length>280)return false;
   try{
    const src=new URL(item.imageUrl);
    return src.protocol==='https:'&&!src.username&&!src.password&&!src.hash&&/\.(png|jpe?g|webp)$/i.test(src.pathname);
   }catch{return false;}
  };
  if(!data.every(valid))return liveResponse(503,'DESIGNS_UNAVAILABLE');
  const result=liveResponse(200,'OK',data);
  result.headers.set('Cache-Control','no-store');
  return result;
 }catch{return liveResponse(503,'DESIGNS_UNAVAILABLE');}
}
