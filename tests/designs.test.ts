import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handlePublicDesigns} from '../server/designs.ts';
import type {AuthEnv} from '../server/auth.ts';

const url='https://bud-events-website-preview.vercel.app/api/owner?public=designs';
const project='https://cepmvqqrjcvhyzszqand.supabase.co';
test('isolated Vercel preview shows an explicit empty gallery without contacting production data',async()=>{
 let called=false;
 const transport=(async()=>{called=true;throw new Error('Preview must not contact private backend');}) as typeof fetch;
 const response=await handlePublicDesigns(new Request(url),{VERCEL_ENV:'preview'},transport);
 assert.equal(response.status,200);
 assert.equal(response.headers.get('x-bud-designs-mode'),'preview');
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.deepEqual(await response.json(),{code:'OK',data:[]});
 assert.equal(called,false);
});
test('unconfigured production gallery keeps a 503 error rather than pretending to be empty',async()=>{
 const response=await handlePublicDesigns(new Request(url),{VERCEL_ENV:'production'});
 assert.equal(response.status,503);
 assert.deepEqual(await response.json(),{code:'DESIGNS_NOT_CONFIGURED'});
});
test('configured production gallery only returns validated published RPC rows',async()=>{
 const valid=[{id:'11111111-1111-4111-8111-111111111111',title:'أول تصميم',description:'',imageUrl:'https://assets.example.com/one.webp'}];
 let remoteCalls=0;
 const transport=(async(input:RequestInfo|URL,init?:RequestInit)=>{
  remoteCalls++;
  assert.equal(String(input),project+'/rest/v1/rpc/bud_site_designs_public');
  assert.equal(init?.method,'POST');
  return Response.json(valid);
 }) as typeof fetch;
 const env:AuthEnv={BUD_BACKEND_ENABLED:'true',SUPABASE_URL:project,SUPABASE_SERVICE_ROLE_KEY:'unit-test-only',VERCEL_ENV:'production'};
 const response=await handlePublicDesigns(new Request(url),env,transport);
 assert.equal(response.status,200);
 assert.equal(response.headers.get('x-bud-designs-mode'),null);
 assert.deepEqual(await response.json(),{code:'OK',data:valid});
 assert.equal(remoteCalls,1);
});
test('invalid public gallery paths cannot bypass validation even in preview',async()=>{
 const response=await handlePublicDesigns(new Request('https://example.com/api/owner?public=designs&extra=1'),{VERCEL_ENV:'preview'});
 assert.equal(response.status,400);
});
