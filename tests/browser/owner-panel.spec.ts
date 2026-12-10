import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
const id='11111111-1111-4111-8111-111111111111';
const ok=(data:unknown)=>({status:200,json:{code:'OK',data}});
async function ownerNav(page:Page){await expect(page.locator('.owner-shell')).toBeVisible();const toggle=page.getByRole('button',{name:'فتح أقسام الإدارة'});if(await toggle.isVisible())await toggle.click();const nav=page.getByRole('navigation',{name:'أقسام لوحة المالك'});await expect(nav).toBeVisible();return nav;}
async function setup(page:Page,owner=true){
 await page.route('**/api/auth?action=session',r=>r.fulfill(ok({id,displayName:'حساب الاختبار'})));
 await page.route('**/api/host',r=>r.fulfill(ok({credits:2,events:[],products:[],contentVersions:[]})));
 await page.route('**/api/owner',r=>{
  const body=r.request().postDataJSON();
  if(body.action==='profile')return r.fulfill(ok({owner}));
  if(body.action==='view')return r.fulfill(ok(body.section==='overview'?{users:3,slots:2,pendingOrders:1,alerts:[]}:
   body.section==='health'?{database:'ok',discord:'unknown',whop:'unknown',vercel:'unknown'}:
   {rows:body.section==='users'?[{id,name:'مستخدم تجريبي',discord_id:'123456789012345678'}]:[]}));
  return r.fulfill(ok({id,replayed:false,code:'BUD-ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'}));
 });
 await page.goto('/?screen=events');
 await page.locator('.platform-account-trigger').click();
 await page.getByRole('menuitem',{name:'الملف الشخصي'}).click();
 await expect(page.getByRole('heading',{name:'الملف الشخصي',exact:true})).toBeVisible();
}
for(const width of [390,1440])for(const panel of ['profile','history'] as const)test(`account ${panel} opens from policies and survives navigation at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:844});await setup(page);
 await page.getByRole('button',{name:'الشروط',exact:true}).click();
 const policies=page.getByRole('heading',{name:'مركز المساعدة والسياسات',exact:true});
 await expect(policies).toBeVisible();
 await page.locator('.platform-account-trigger').click();
 await page.getByRole('menuitem',{name:panel==='profile'?'الملف الشخصي':'السجل',exact:true}).click();
 const heading=page.getByRole('heading',{name:panel==='profile'?'الملف الشخصي':'السجل',exact:true});
 await expect(heading).toBeVisible();await expect(policies).toHaveCount(0);
 await expect(page).toHaveURL(new RegExp(`/policies.*panel=${panel}.*#terms`));
 await page.reload();await expect(heading).toBeVisible();
 await page.goBack();await expect(policies).toBeVisible();
 await page.goForward();await expect(heading).toBeVisible();
 await page.getByRole('button',{name:'عودة',exact:true}).click();
 await expect(policies).toBeVisible();await expect(page).not.toHaveURL(/panel=/);
});
for(const size of [{width:1440,height:900},{width:390,height:844}])test(`owner panel includes all thirteen sections and has no horizontal clipping ${size.width}`,async({page})=>{
 await page.setViewportSize(size);await setup(page);
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 const nav=(await ownerNav(page));await expect(nav.getByRole('button')).toHaveCount(13);
 await expect(page.getByRole('heading',{name:'نظرة عامة وتنبيهات'})).toBeVisible();
 await (await ownerNav(page)).getByRole('button',{name:'المستخدمون',exact:true}).click();await expect(page.getByRole('button',{name:'فتح ملف المستخدم'})).toBeVisible();
 await (await ownerNav(page)).getByRole('button',{name:'صحة النظام',exact:true}).click();await expect(page.getByText('غير معروف',{exact:true}).first()).toBeVisible();
 await (await ownerNav(page)).getByRole('button',{name:'المفاتيح والمنح',exact:true}).click();await page.getByRole('button',{name:'مفتاح جديد',exact:true}).click();await expect(page.getByRole('heading',{name:'إنشاء مفتاح هدية أو حملة'})).toBeVisible();
 const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));expect(geometry.scroll).toBeLessThanOrEqual(geometry.width);
 await (await ownerNav(page)).getByRole('button',{name:'نظرة عامة',exact:true}).click();await expect(page.locator('.owner-metric')).toHaveCount(4);await page.evaluate(()=>{const label=document.createElement('small');label.textContent='بيانات اختبار — معاينة التصميم';label.style.cssText='position:fixed;bottom:6px;left:10px;z-index:90;background:#fdfdff;color:#71717a;border:1px solid #e5e5e8;border-radius:4px;padding:3px 8px;font-size:10px';document.body.append(label);});await page.screenshot({path:`docs/evidence/owner-panel-${size.width}.png`,fullPage:true});
});
test('owner payments do not label checkout drafts as paid and overview separates incomplete orders',async({page})=>{
 await setup(page);
 await page.route('**/api/owner',r=>{
  const body=r.request().postDataJSON();
  if(body.action==='profile')return r.fulfill(ok({owner:true}));
  if(body.action==='view'&&body.section==='overview')return r.fulfill(ok({users:3,slots:1,events:0,pendingOrders:2,checkoutNotStarted:1,checkoutUnverified:1,alerts:[]}));
  return r.fulfill(ok({rows:[{id,host_id:id,amount_minor:300,currency:'sar',state:'checkout_not_started',created_at:'2026-10-26T08:00:00Z'},{id:'22222222-2222-4222-8222-222222222222',host_id:id,amount_minor:300,currency:'sar',state:'checkout_unverified',created_at:'2026-10-26T08:00:00Z'}]}));
 });
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await expect(page.getByText('طلبات غير مكتملة')).toBeVisible();
 await expect(page.getByText('1 لم يبدأ الدفع • 1 الدفع غير مؤكد')).toBeVisible();
 await (await ownerNav(page)).getByRole('button',{name:'المدفوعات'}).click();
 await expect(page.getByText('لم يبدأ الدفع',{exact:true})).toBeVisible();
 await expect(page.getByText('الدفع غير مؤكد',{exact:true})).toBeVisible();
 await expect(page.getByText('بانتظار التسليم',{exact:true})).toHaveCount(0);
});

test('account menu is the redeem entry, ordinary user has no owner entry and invalid code can be corrected',async({page})=>{
 await setup(page,false);await expect(page.getByRole('button',{name:'لوحة المالك',exact:true})).toHaveCount(0);
 await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'استرداد مفتاح',exact:true}).click();
 await page.route('**/api/owner',r=>r.fulfill({status:400,json:{code:'INVALID_OR_EXPIRED_CODE'}}));
 await page.getByLabel('المفتاح',{exact:true}).fill('BUD-ABCDEFGHIJKLMNOPQRSTUVWXYZ234567');await page.getByRole('button',{name:'تأكيد',exact:true}).click();
 await expect(page.getByRole('alert')).toHaveText('المفتاح غير صالح أو غير متاح للاستخدام.');await expect(page.getByLabel('المفتاح',{exact:true})).toBeEnabled();
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
});
test('lost redeem response retries the same operation, then refreshes wallet',async({page})=>{
 await setup(page,false);const requests:any[]=[];
 await page.route('**/api/owner',r=>{const body=r.request().postDataJSON();if(body.action==='profile')return r.fulfill(ok({owner:false}));requests.push(body);return requests.length===1?r.abort('connectionfailed'):r.fulfill(ok({receipt:id,credits:3}));});
 await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'استرداد مفتاح',exact:true}).click();await page.getByLabel('المفتاح',{exact:true}).fill('BUD-ABCDEFGHIJKLMNOPQRSTUVWXYZ234567');await page.getByRole('button',{name:'تأكيد',exact:true}).click();
 await expect(page.getByRole('button',{name:'تأكيد',exact:true})).toBeVisible();await page.getByRole('dialog').getByRole('button',{name:'إغلاق',exact:true}).click();await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'استرداد مفتاح',exact:true}).click();await page.getByRole('button',{name:'تأكيد',exact:true}).click();
 await expect(page.locator('.bud-toast[data-tone=success]')).toContainText('تم استرداد المفتاح');expect(requests).toHaveLength(2);expect(requests[0]).toEqual(requests[1]);
});
test('routine code creation needs no typed confirmation; one-time code is removed when closing',async({page})=>{
 await setup(page);await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await (await ownerNav(page)).getByRole('button',{name:'المفاتيح والمنح'}).click();
 await page.getByRole('button',{name:'مفتاح جديد',exact:true}).click();await expect(page.getByLabel('انتهاء الصلاحية')).toHaveCount(0);await expect(page.getByText('صلاحية المفتاح 3 أشهر من تاريخ إنشائه، وتُحدد تلقائيًا.')).toBeVisible();await page.getByRole('button',{name:'إنشاء المفتاح'}).click();
 await expect(page.getByLabel(/اكتب المعرّف/)).toHaveCount(0);
 await expect(page.locator('output.owner-secret')).toHaveText('BUD-ABCDEFGHIJKLMNOPQRSTUVWXYZ234567');await page.getByRole('dialog').getByRole('button',{name:'إغلاق',exact:true}).click();await expect(page.locator('output.owner-secret')).toHaveCount(0);
 expect(await page.evaluate(()=>JSON.stringify({...sessionStorage}))).not.toContain('BUD-ABCDEFGHIJKLMNOPQRSTUVWXYZ234567');
});
test('uncertain administrative grant remains the same operation after closing the dialog and reloading',async({page})=>{
 await setup(page);const requests:any[]=[];let committed=false;
 await page.route('**/api/owner',r=>{
  const body=r.request().postDataJSON();
  if(body.action==='profile')return r.fulfill(ok({owner:true}));
  if(body.action==='view')return r.fulfill(ok({rows:[]}));
  if(body.action==='receipt')return r.fulfill(ok({found:committed,kind:'grant',result:{id,replayed:true}}));
  requests.push(body);committed=true;return r.abort('connectionfailed');
 });
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await (await ownerNav(page)).getByRole('button',{name:'المفاتيح والمنح'}).click();
 await page.getByRole('button',{name:'منحة إدارية',exact:true}).click();await page.getByLabel('معرّف الحساب الموثق').fill(id);await page.getByRole('button',{name:'مراجعة المنحة'}).click();
 await page.getByLabel(/اكتب المعرّف/).fill(id);await page.getByRole('button',{name:'تأكيد التنفيذ'}).click();
 await expect(page.getByLabel(/اكتب المعرّف/)).toBeDisabled();
 await page.getByRole('dialog').getByRole('button',{name:'إغلاق',exact:true}).click();await page.reload();
 await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'الملف الشخصي'}).click();await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await page.getByRole('button',{name:'التحقق من العملية السابقة',exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:'تأكيد التنفيذ'}).click();
 await expect(page.getByRole('dialog').locator('.bud-toast').filter({hasText:'العملية السابقة'})).toContainText('العملية السابقة');expect(requests).toHaveLength(1);
});
test('profile distinguishes an unavailable permission check from an ordinary account and can retry',async({page})=>{
 await setup(page);let unavailable=true;
 await page.route('**/api/owner',r=>r.fulfill(unavailable?{status:503,json:{code:'OWNER_BACKEND_UNAVAILABLE'}}:ok({owner:true})));
 await page.getByRole('button',{name:'عودة',exact:true}).click();await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'الملف الشخصي'}).click();
 await expect(page.getByRole('alert')).toContainText('تعذر التحقق من صلاحيات الحساب');unavailable=false;
 await page.getByRole('button',{name:'إعادة التحقق من الصلاحيات'}).click();await expect(page.getByRole('button',{name:'لوحة المالك',exact:true})).toBeVisible();
});
test('an absent grant receipt retries the original frozen payload rather than opening a different grant',async({page})=>{
 await setup(page);const requests:any[]=[];
 await page.route('**/api/owner',r=>{
  const body=r.request().postDataJSON();if(body.action==='profile')return r.fulfill(ok({owner:true}));if(body.action==='view')return r.fulfill(ok({rows:[]}));
  if(body.action==='receipt')return r.fulfill(ok({found:false}));
  requests.push(body);return requests.length===1?r.abort('connectionfailed'):r.fulfill(ok({id,replayed:false}));
 });
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await (await ownerNav(page)).getByRole('button',{name:'المفاتيح والمنح'}).click();
 await page.getByRole('button',{name:'منحة إدارية',exact:true}).click();await page.getByLabel('معرّف الحساب الموثق').fill(id);await page.getByRole('button',{name:'مراجعة المنحة'}).click();await page.getByLabel(/اكتب المعرّف/).fill(id);await page.getByRole('button',{name:'تأكيد التنفيذ'}).click();
 await expect(page.getByLabel(/اكتب المعرّف/)).toBeDisabled();await page.getByRole('dialog').getByRole('button',{name:'إغلاق',exact:true}).click();
 await page.getByRole('button',{name:'مراجعة المنحة'}).click();await expect(page.getByLabel(/اكتب المعرّف/)).toHaveValue(id);await page.getByRole('button',{name:'تأكيد التنفيذ'}).click();
 await expect(page.getByRole('dialog').getByRole('status').filter({hasText:'تمت العملية'})).toContainText('تمت العملية');expect(requests).toHaveLength(2);expect(requests[0]).toEqual(requests[1]);
});
test('unavailable tab storage blocks administrative dispatch before a mutation is sent',async({page})=>{
 await setup(page);let mutations=0;
 await page.route('**/api/owner',r=>{const body=r.request().postDataJSON();if(body.action==='profile')return r.fulfill(ok({owner:true}));if(body.action==='view')return r.fulfill(ok({rows:[]}));mutations++;return r.fulfill(ok({id,replayed:false}));});
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await (await ownerNav(page)).getByRole('button',{name:'المفاتيح والمنح'}).click();
 await page.evaluate(()=>{Object.defineProperty(window,'sessionStorage',{value:{getItem:()=>null,setItem:()=>{throw Error('fixture disabled storage');},removeItem:()=>{}}});});
 await page.getByRole('button',{name:'منحة إدارية',exact:true}).click();await page.getByLabel('معرّف الحساب الموثق').fill(id);await page.getByRole('button',{name:'مراجعة المنحة'}).click();await page.getByLabel(/اكتب المعرّف/).fill(id);await page.getByRole('button',{name:'تأكيد التنفيذ'}).click();
 await expect(page.getByRole('dialog').getByRole('alert')).toContainText('لم يُرسل الطلب');expect(mutations).toBe(0);
});

test('disabled owner configuration is distinct from permission failure; profile offers no purchase or redeem',async({page})=>{
 await setup(page,false);
 await page.route('**/api/owner',r=>r.fulfill({status:503,json:{code:'OWNER_PANEL_NOT_CONFIGURED'}}));
 await page.getByRole('button',{name:'عودة',exact:true}).click();await page.locator('.platform-account-trigger').click();await page.getByRole('menuitem',{name:'الملف الشخصي'}).click();
 await expect(page.getByRole('status')).toContainText('لوحة المالك غير مفعّلة حاليًا.');
 await expect(page.getByRole('button',{name:'إعادة التحقق من الصلاحيات'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'شراء مفاتيح'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'استرداد مفتاح',exact:true})).toHaveCount(0);
 await page.locator('.platform-account-trigger').click();await expect(page.getByRole('menuitem',{name:'استرداد مفتاح',exact:true})).toBeVisible();
});

test('dashboard tables keep details out of the list, format SAR and preserve full references on demand',async({page})=>{
 await setup(page);
 await page.route('**/api/owner',r=>{const body=r.request().postDataJSON();if(body.action==='profile')return r.fulfill(ok({owner:true}));return r.fulfill(ok({rows:[{id,host_id:id,amount_minor:300,currency:'sar',state:'pending',created_at:'2026-10-26T08:00:00Z'}]}));});
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await (await ownerNav(page)).getByRole('button',{name:'المدفوعات',exact:true}).click();
 await expect(page.getByRole('table')).toBeVisible();await expect(page.getByRole('cell',{name:'بانتظار التسليم'})).toBeVisible();
 await expect(page.getByRole('cell',{name:/3/})).toHaveCount(1);
 await expect(page.getByLabel('مرجع طلب بُعد')).toHaveCount(0);
 await page.getByRole('button',{name:'عرض التفاصيل'}).click();
 await expect(page.getByRole('dialog').getByText(id,{exact:true})).toHaveCount(2);
 await page.getByRole('button',{name:'إغلاق التفاصيل'}).click();await expect(page.getByRole('dialog')).not.toBeVisible();
});
test('keys and grant histories use separate tables and secondary history remains reachable',async({page})=>{
 await setup(page);
 await page.route('**/api/owner',r=>{const body=r.request().postDataJSON();if(body.action==='profile')return r.fulfill(ok({owner:true}));return r.fulfill(ok({rows:[],history:[{id,host_id:id,source:'admin_grant',qty:2,created_at:'2026-10-26T08:00:00Z'}],mayHaveMore:true}));});
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await (await ownerNav(page)).getByRole('button',{name:'المفاتيح والمنح',exact:true}).click();
 await expect(page.getByLabel('انتهاء الصلاحية')).toHaveCount(0);await expect(page.getByLabel('معرّف الحساب الموثق')).toHaveCount(0);
 await page.getByRole('tab',{name:'المفاتيح',exact:true}).focus();await page.keyboard.press('ArrowLeft');await expect(page.getByRole('tab',{name:'سجل الاستردادات والمنح'})).toBeFocused();await expect(page.getByRole('cell',{name:'منحة إدارية'})).toBeVisible();await expect(page.getByRole('button',{name:'التالي',exact:true})).toBeEnabled();
});

for(const width of [320,390,430])test('owner mobile drawer, record labels and profile identity '+width,async({page})=>{
 await page.setViewportSize({width,height:740});await setup(page);
 await expect(page.locator('.owner-profile-credit')).toContainText('2');
 await expect(page.locator('.owner-profile-identity')).toContainText('حساب الاختبار');
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 const toggle=page.getByRole('button',{name:'فتح أقسام الإدارة'});
 await expect(toggle).toBeVisible();
 await expect(page.getByRole('navigation',{name:'أقسام لوحة المالك'})).not.toBeVisible();
 await toggle.click();
 await expect(page.getByRole('navigation',{name:'أقسام لوحة المالك'})).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('navigation',{name:'أقسام لوحة المالك'})).not.toBeVisible();
 await expect(toggle).toBeFocused();
 await toggle.click();
 await page.getByRole('navigation',{name:'أقسام لوحة المالك'}).getByRole('button',{name:'المستخدمون',exact:true}).click();
 await expect(page.getByRole('navigation',{name:'أقسام لوحة المالك'})).not.toBeVisible();
 const record=page.locator('.owner-table-scroll tbody tr').first();
 await expect(record.locator('td[data-label="المستخدم"]')).toBeVisible();
 expect(await record.locator('td[data-label="المستخدم"]').evaluate(el=>getComputedStyle(el).display)).toBe('grid');
 await expect(record.getByRole('button',{name:'فتح ملف المستخدم'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('owner review actions confirm irreversible deletion and refresh the list',async({page})=>{
 await setup(page);
 const calls:any[]=[];let deleted=false;
 await page.route('**/api/owner',route=>{
  const body=route.request().postDataJSON();
  if(body.action==='profile')return route.fulfill(ok({owner:true}));
  if(body.action==='reviews')return route.fulfill(ok({rows:deleted?[]:[{id,display_name:'مراجع تجريبي',avatar_url:null,comment:'رأي للاختبار',status:'published',featured_rank:1}]}));
  if(body.action==='reviewDelete'){
   calls.push(body);deleted=true;
   return route.fulfill(ok({id,deleted:true,replayed:false}));
  }
  return route.fulfill(ok({rows:[]}));
 });
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await (await ownerNav(page)).getByRole('button',{name:'التقييمات',exact:true}).click();
 const remove=page.getByRole('button',{name:'حذف التقييم نهائيًا: مراجع تجريبي'});
 await expect(remove).toBeVisible();
 await expect(page.getByRole('button',{name:'إخفاء التقييم عن الجمهور'})).toHaveCount(0);
 page.once('dialog',async dialog=>{
  expect(dialog.message()).toContain('لا يمكن التراجع عنه');
  await dialog.accept('حذف');
 });
 await remove.click();
 await expect(remove).toHaveCount(0);
 await expect(page.getByText('لا توجد آراء واردة حتى الآن.')).toBeVisible();
 expect(calls).toHaveLength(1);
 expect(calls[0]).toMatchObject({action:'reviewDelete',confirmed:true,payload:{id}});
 expect(calls[0].payload.status).toBeUndefined();
});

test('grant and restriction require the exact target while lifting restriction saves directly',async({page})=>{
 await setup(page);const sent:any[]=[];
 await page.route('**/api/owner',r=>{const b=r.request().postDataJSON();if(b.action==='profile')return r.fulfill(ok({owner:true}));if(b.action==='view')return r.fulfill(ok({rows:b.section==='users'?[{id,name:'مستخدم تجريبي'}]:[]}));sent.push(b);return r.fulfill(ok({id,replayed:false}));});
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();await (await ownerNav(page)).getByRole('button',{name:'المستخدمون',exact:true}).click();await page.getByRole('button',{name:'فتح ملف المستخدم'}).click();
 await page.getByRole('button',{name:'تقييد الاستخدام',exact:true}).click();const confirm=page.getByRole('button',{name:'تأكيد التنفيذ'});await expect(confirm).toBeDisabled();await page.getByLabel(/اكتب المعرّف/).fill('wrong');await expect(confirm).toBeDisabled();expect(sent).toHaveLength(0);await page.getByLabel(/اكتب المعرّف/).fill(id);await confirm.click();await expect.poll(()=>sent.length).toBe(1);await page.getByRole('dialog').getByRole('button',{name:'إغلاق',exact:true}).click();
 await page.getByRole('button',{name:'رفع التقييد',exact:true}).click();await expect.poll(()=>sent.length).toBe(2);await expect(page.getByRole('dialog')).toBeHidden();expect(sent[1]).toMatchObject({action:'restrict',payload:{hostId:id,suspended:false}});
 await page.getByRole('button',{name:'منحة إدارية',exact:true}).click();await page.getByRole('button',{name:'مراجعة المنحة'}).click();await expect(confirm).toBeDisabled();await page.getByLabel(/اكتب المعرّف/).fill(id);await confirm.click();await expect.poll(()=>sent.length).toBe(3);
});

for(const viewport of [{width:390,height:844},{width:1440,height:900}])test(`icon-only owner actions retain names and RTL pagination at ${viewport.width}`,async({page})=>{
 await page.setViewportSize(viewport);await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await (await ownerNav(page)).getByRole('button',{name:'التقييمات',exact:true}).click();
 const copy=page.getByRole('button',{name:'نسخ الرابط',exact:true});await expect(copy).toHaveAttribute('title','نسخ الرابط');await expect(copy).toHaveText('');await expect(page.getByRole('link',{name:'معاينة',exact:true})).toHaveAttribute('title','معاينة');
 await (await ownerNav(page)).getByRole('button',{name:'المستخدمون',exact:true}).click();
 const prev=page.getByRole('button',{name:'السابق',exact:true});await expect(prev).toBeDisabled();await expect(prev).toHaveAttribute('title','السابق');await expect(prev).toHaveText('');
 await expect(page.getByRole('button',{name:'بحث',exact:true})).toHaveAttribute('title','بحث');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

for(const database of [undefined,'ok','failed','unknown','unexpected'])test(`overview database status comes from evidence: ${database}`,async({page})=>{
 await setup(page);
 await page.route('**/api/owner',r=>{
  const body=r.request().postDataJSON();
  if(body.action==='profile')return r.fulfill(ok({owner:true}));
  return r.fulfill(ok({users:3,slots:2,events:0,pendingOrders:0,alerts:[],health:{database,due:0,queue:{processing:0}}}));
 });
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 const status=page.locator('.owner-operation-strip > div').first();
 await expect(status).toContainText(database==='ok'?'سليم':database==='failed'?'فشل':'غير معروف');
 if(database!=='ok')await expect(status.locator('.owner-badge.good')).toHaveCount(0);
});

test('failed health refresh removes previous healthy badges instead of retaining a success',async({page})=>{
 await setup(page);
 await page.getByRole('button',{name:'لوحة المالك',exact:true}).click();
 await (await ownerNav(page)).getByRole('button',{name:'صحة النظام',exact:true}).click();
 await expect(page.locator('.owner-service').first()).toContainText('سليم');
 await page.route('**/api/owner',r=>r.fulfill({status:503,json:{code:'OWNER_BACKEND_UNAVAILABLE'}}));
 await page.getByRole('button',{name:'تحديث',exact:true}).click();
 await expect(page.locator('.owner-service')).toHaveCount(0);
 await expect(page.locator('.bud-toast[data-tone=danger]')).toBeVisible();
});
