import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
const id='11111111-1111-4111-8111-111111111111';
const ok=(data:unknown)=>({status:200,json:{code:'OK',data}});
const sizes=[{width:1440,height:900},{width:1366,height:768},{width:390,height:844},{width:375,height:667},{width:360,height:800},{width:1366,height:600}];
const evidence='docs/strategic-v2/bot-ownership-correction/evidence';
async function fixtures(page:Page,owner=false){
 await page.route('**/api/**',route=>{
  const url=new URL(route.request().url());
  if(url.pathname==='/api/auth')return route.fulfill(ok({id,displayName:'حساب اختبار محلي'}));
  if(url.pathname==='/api/host')return route.fulfill(ok({credits:2,events:[],products:[],contentVersions:[]}));
  if(url.pathname==='/api/checkout'&&url.searchParams.get('price')==='1')return route.fulfill(ok({baseAmountMinor:2000,amountMinor:2000,currency:'sar',promotion:null}));
  if(url.pathname==='/api/owner'){
   if(url.searchParams.has('public'))return route.fulfill(ok([]));
   const body=route.request().postDataJSON();
   if(body.action==='profile')return route.fulfill(ok({owner}));
   if(body.action==='view')return route.fulfill(ok(body.section==='overview'?{users:3,slots:2,events:0,pendingOrders:0,alerts:[],health:{}}:body.section==='health'?{database:'unknown',discord:'unknown',whop:'unknown',vercel:'unknown'}:{rows:[]}));
  }
  throw new Error(`Unexpected API action in read-only audit: ${route.request().method()} ${url.pathname}`);
 });
}
async function geometry(page:Page){
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
}
async function nav(page:Page,id:string){
 const toggle=page.getByRole('button',{name:'فتح قائمة التنقل'});
 if(await toggle.isVisible())await toggle.click();
 await page.getByTestId('nav-'+id).click();
 await expect(page.getByRole('dialog',{name:'قائمة التنقل'})).toBeHidden();
}
async function ownerNav(page:Page,name:string){
 const toggle=page.getByRole('button',{name:'فتح أقسام الإدارة'});
 if(await toggle.isVisible())await toggle.click();
 await page.getByRole('navigation',{name:'أقسام لوحة المالك'}).getByRole('button',{name,exact:true}).click();
}
for(const size of sizes)test(`strategic T1 public and account ${size.width}x${size.height}`,async({page})=>{
 await page.setViewportSize(size);await page.emulateMedia({reducedMotion:'reduce'});await fixtures(page);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.goto('/');await expect(page.getByTestId('hero-explore')).toBeVisible();await geometry(page);
 await page.getByTestId('hero-explore').click();await expect(page.getByTestId('event-catalog')).toBeVisible();await geometry(page);
 await page.getByTestId('event-how').click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toBeHidden();await expect(page.getByTestId('event-how')).toBeFocused();
 await nav(page,'bots');await expect(page.getByRole('heading',{name:'لا توجد بوتات معروضة حاليًا'})).toBeVisible();await expect(page.locator('.bud-bot-card')).toHaveCount(0);await geometry(page);
 mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/bots-after-${size.width}x${size.height}.png`,fullPage:true,animations:'disabled'});
 await nav(page,'designs');await expect(page.getByRole('heading',{name:'معرضنا قيد التجهيز'})).toBeVisible();await geometry(page);
 await page.getByRole('button',{name:'الشروط',exact:true}).click();await expect(page.getByRole('heading',{name:'مركز المساعدة والسياسات',exact:true})).toBeVisible();
 await page.getByRole('tab',{name:'سياسة الخصوصية',exact:true}).click();await expect(page.getByRole('tab',{name:'سياسة الخصوصية',exact:true})).toHaveAttribute('aria-selected','true');await geometry(page);
 await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'الملف الشخصي',exact:true}).click();await expect(page.getByRole('heading',{name:'الملف الشخصي',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'لوحة المالك',exact:true})).toHaveCount(0);await geometry(page);
 await page.getByRole('button',{name:'عودة',exact:true}).click();await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'السجل',exact:true}).click();await expect(page.getByRole('heading',{name:'السجل',exact:true})).toBeVisible();await geometry(page);
 expect(errors).toEqual([]);
});
for(const size of sizes)test(`strategic T1 owner read-only ${size.width}x${size.height}`,async({page})=>{
 await page.setViewportSize(size);await page.emulateMedia({reducedMotion:'reduce'});await fixtures(page,true);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.goto('/events');await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'الملف الشخصي',exact:true}).click();await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await expect(page.getByRole('heading',{name:'نظرة عامة وتنبيهات'})).toBeVisible();await geometry(page);
 await expect(page.locator('.owner-operation-strip')).toContainText('غير معروف');
 mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/owner-after-${size.width}x${size.height}.png`,fullPage:true,animations:'disabled'});
 for(const name of ['المستخدمون','المفاتيح والمنح','المدفوعات','الفعاليات','سجل العمليات','صحة النظام']){await ownerNav(page,name);await expect(page.locator('.owner-content')).toBeVisible();await geometry(page);}
 expect(errors).toEqual([]);
});
test('strategic T1 keyboard menu Escape and reduced motion',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await fixtures(page);
 await page.goto('/');const toggle=page.getByRole('button',{name:'فتح قائمة التنقل'});await toggle.press('Enter');await expect(page.getByRole('dialog',{name:'قائمة التنقل'})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog',{name:'قائمة التنقل'})).toBeHidden();await expect(toggle).toBeFocused();
});
test('strategic baseline screenshots only',async({page})=>{
 test.skip(process.env.BUD_AUDIT_BASELINE!=='1','Opt-in baseline server at 4183');
 await fixtures(page,true);mkdirSync(evidence,{recursive:true});
 for(const size of [sizes[0],sizes[2]]){
  await page.setViewportSize(size);await page.goto('http://127.0.0.1:4183/bots');await expect(page.locator('.bud-bot-card')).toHaveCount(8);await page.screenshot({path:`${evidence}/bots-before-${size.width}x${size.height}.png`,fullPage:true,animations:'disabled'});
  await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'الملف الشخصي',exact:true}).click();await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await expect(page.locator('.owner-operation-strip')).toContainText('سليم');await page.screenshot({path:`${evidence}/owner-before-${size.width}x${size.height}.png`,fullPage:true,animations:'disabled'});
 }
});
