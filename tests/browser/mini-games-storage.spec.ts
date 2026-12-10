import {expect,test} from '@playwright/test';
import type {Page} from '@playwright/test';

const owner='11111111-1111-4111-8111-111111111111';
const eventId='22222222-2222-4222-8222-222222222222';
const key=`bud-browser-event:v2:${owner}:${eventId}`;
const prize='جائزة ميني محلية خاصة';
const winner='فائز ميني محلي خاص';
type ApiCall={path:string;body:Record<string,unknown>|null};
const ok=(data:unknown)=>({status:200,json:{code:'OK',data}});

async function setup(page:Page){
 const calls:ApiCall[]=[];
 // Every API request stays in this fixture; no production payment or host API is reachable.
 await page.route('**/api/**',route=>{
  const request=route.request(),url=new URL(request.url());
  const body=request.method()==='POST'?request.postDataJSON() as Record<string,unknown>:null;
  calls.push({path:url.pathname+url.search,body});
  if(url.pathname==='/api/auth'&&url.searchParams.get('action')==='session')return route.fulfill(ok({id:owner,displayName:'مضيف اختبار معزول'}));
  if(url.pathname==='/api/checkout'&&url.searchParams.get('price')==='1')return route.fulfill(ok({baseAmountMinor:2000,amountMinor:2000,currency:'sar',promotion:null}));
  if(url.pathname==='/api/owner'&&body?.action==='profile')return route.fulfill(ok({owner:false}));
  if(url.pathname==='/api/host'){
   if(body?.action==='dashboard')return route.fulfill(ok({runtime:'browser-v1',ownerId:owner,credits:2,events:[],products:[],contentVersions:[],miniGamesAvailable:true}));
   if(body?.action==='miniStart')return route.fulfill(ok({eventId,ownerId:owner,title:body.title,kind:'mini-games',storage:'browser-v2'}));
   if(body?.action==='miniContent')return route.fulfill(ok({eventId,ownerId:owner,title:'ميني قيمز',kind:'mini-games',storage:'browser-v2',expiresAt:new Date(Date.now()+4*3600000).toISOString()}));
  }
  return route.fulfill({status:400,json:{code:'UNEXPECTED_FIXTURE_API_REQUEST'}});
 });
 await page.goto('/?screen=events');
 await page.getByTestId('event-mini-setup').click();
 const modal=page.getByRole('dialog',{name:'إعداد ميني قيمز'});
 await expect(modal).toBeVisible();
 await modal.getByLabel('الجوائز',{exact:true}).fill(prize);
 return {calls,modal};
}
async function start(page:Page){
 const fixture=await setup(page);
 await fixture.modal.getByRole('button',{name:'بدء الفعالية',exact:true}).click();
 await expect(page.locator('.mini-root')).toBeVisible();
 await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key)!==null,key)).toBe(true);
 expect(fixture.calls.filter(call=>call.body?.action==='miniStart')).toHaveLength(1);
 expect(fixture.calls.find(call=>call.body?.action==='miniStart')?.body).toEqual({action:'miniStart',idempotencyKey:expect.any(String),title:'ميني قيمز'});
 expect(JSON.stringify(fixture.calls)).not.toContain(prize);
 return fixture;
}

test('Mini Games storage unavailable rejects before a paid start request',async({page})=>{
 const {calls,modal}=await setup(page);
 await page.evaluate(()=>{
  Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{throw Error('fixture storage unavailable');},removeItem:()=>{}}});
 });
 await modal.getByRole('button',{name:'بدء الفعالية',exact:true}).click();
 await expect(page.getByRole('alert').filter({hasText:'تعذر تفعيل الحفظ المحلي'})).toBeVisible();
 expect(calls.filter(call=>['miniStart','miniContent'].includes(String(call.body?.action)))).toHaveLength(0);
 await expect(page.locator('.mini-root')).toHaveCount(0);
});

test('deleted Mini Games progress displays explicit loss without requesting cloud recovery',async({page})=>{
 const {calls}=await start(page);
 const count=calls.length;
 await page.evaluate(key=>localStorage.removeItem(key),key);
 await page.reload();
 await expect(page.getByRole('heading',{name:'تعذر فتح الفعالية',exact:true})).toBeVisible();
 await expect(page.getByRole('alert').filter({hasText:'الحفظ المحلي غير موجود'})).toContainText('لا توجد نسخة على الخادم');
 await expect(page.locator('.mini-root')).toHaveCount(0);
 expect(calls).toHaveLength(count);
});

test('Mini Games failed save warns while private winner changes remain local',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const {calls}=await start(page);
 const saved=await page.evaluate(key=>localStorage.getItem(key),key);
 const count=calls.length;
 await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('fixture quota exceeded');};});
 await page.getByRole('button',{name:/الفائزون/}).click();
 const manager=page.getByRole('dialog',{name:'الفائزون',exact:true});
 await manager.getByRole('button',{name:'إضافة فائز',exact:true}).click();
 await manager.getByLabel('اسم الفائز',{exact:true}).fill(winner);
 await manager.getByRole('button',{name:'إضافة فائز',exact:true}).click();
 await expect(manager.getByText(winner,{exact:true})).toBeVisible();
 await expect(page.getByRole('alert').filter({hasText:'تعذر الحفظ المحلي'})).toContainText('قد تفقد التقدم عند إغلاق المتصفح');
 expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(saved);
 expect(calls).toHaveLength(count);
 expect(JSON.stringify(calls)).not.toContain(winner);
 expect(JSON.stringify(calls)).not.toContain(prize);
 await manager.getByRole('button',{name:'إغلاق',exact:true}).press('Escape');
 await expect(manager).not.toBeVisible();
 await page.getByRole('button',{name:'عجلة الحروف',exact:true}).click();
 await expect(page.getByRole('dialog',{name:'عجلة الحروف',exact:true})).toBeVisible();
 expect(calls).toHaveLength(count);
});
