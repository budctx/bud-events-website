import {test,expect} from '@playwright/test';
const oneByOne=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l4sAAAAASUVORK5CYII=','base64');
const items=Array.from({length:6},(_,index)=>({id:`11111111-1111-4111-8111-${String(index+1).padStart(12,'0')}`,title:'تصميم '+(index+1),description:index===0?'عمل إبداعي لمجتمع بُعد.':'',imageUrl:`https://cdn.example.com/design-${index+1}.png`}));
const ok=(data:unknown)=>({status:200,json:{code:'OK',data}});
test('gallery displays three image-only cards per desktop row and opens a keyboard-accessible viewer',async({page})=>{
 await page.route('**/api/owner?public=designs',route=>route.fulfill(ok(items)));
 await page.route('https://cdn.example.com/**',route=>route.fulfill({status:200,contentType:'image/png',body:oneByOne}));
 await page.setViewportSize({width:1440,height:900});await page.goto('/designs');
 const cards=page.locator('.bud-design-tile');
 await expect(cards).toHaveCount(6);
 await expect(page.getByRole('heading',{name:'قريبًا'})).toHaveCount(0);
 const a=await cards.nth(0).boundingBox(),b=await cards.nth(1).boundingBox(),c=await cards.nth(2).boundingBox(),d=await cards.nth(3).boundingBox();
 expect(a&&b&&c&&d).toBeTruthy();
 expect(Math.abs(a!.y-b!.y)).toBeLessThan(2);expect(Math.abs(a!.y-c!.y)).toBeLessThan(2);
 expect(d!.y).toBeGreaterThan(a!.y+30);
 await cards.first().click();
 const dialog=page.getByRole('dialog',{name:'تصميم 1'});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByText('عمل إبداعي لمجتمع بُعد.')).toBeVisible();
 await page.keyboard.press('ArrowLeft');
 await expect(page.getByRole('dialog',{name:'تصميم 2'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toBeHidden();
});
test('gallery is one column and scroll-free horizontally on mobile',async({page})=>{
 await page.route('**/api/owner?public=designs',route=>route.fulfill(ok(items)));
 await page.route('https://cdn.example.com/**',route=>route.fulfill({status:200,contentType:'image/png',body:oneByOne}));
 await page.setViewportSize({width:390,height:844});await page.goto('/designs');
 const cards=page.locator('.bud-design-tile');await expect(cards).toHaveCount(6);
 const first=await cards.nth(0).boundingBox(),second=await cards.nth(1).boundingBox();
 expect(first&&second).toBeTruthy();expect(second!.y).toBeGreaterThan(first!.y);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await cards.first().click();await expect(page.getByRole('dialog',{name:'تصميم 1'})).toBeVisible();
 await page.getByRole('button',{name:'إغلاق المعاينة'}).click();
 await expect(page.getByRole('dialog')).toBeHidden();
});
test('gallery empty and network-error states never fabricate customer work',async({page})=>{
 await page.route('**/api/owner?public=designs',route=>route.fulfill(ok([])));
 await page.goto('/designs');await expect(page.getByRole('heading',{name:'معرضنا قيد التجهيز'})).toBeVisible();
 await expect(page.locator('.bud-design-tile')).toHaveCount(0);
 await page.unroute('**/api/owner?public=designs');
 await page.route('**/api/owner?public=designs',route=>route.fulfill({status:503,json:{code:'DESIGNS_UNAVAILABLE'}}));
 await page.reload();await expect(page.getByRole('heading',{name:'تعذر تحميل التصاميم'})).toBeVisible();
 await expect(page.getByRole('button',{name:/إعادة المحاولة/})).toBeVisible();
});
test('isolated preview displays an honest empty-state instead of a network error',async({page})=>{
 await page.route('**/api/owner?public=designs',route=>route.fulfill({status:200,headers:{'X-Bud-Designs-Mode':'preview'},json:{code:'OK',data:[]}}));
 await page.goto('/designs');
 await expect(page.getByRole('heading',{name:'معاينة المعرض جاهزة'})).toBeVisible();
 await expect(page.getByText('هذه معاينة للواجهة دون اتصال ببيانات الإنتاج.',{exact:false})).toBeVisible();
 await expect(page.getByRole('heading',{name:'تعذر تحميل التصاميم'})).toHaveCount(0);
 await expect(page.locator('.bud-design-tile')).toHaveCount(0);
});
test('owner uploads, reviews and publishes a real gallery entry via existing confirmation workflow',async({page})=>{
 const ownerId='11111111-1111-4111-8111-111111111111';
 const owned:Array<(typeof items)[number]&{sortOrder:number;visible:boolean}>=[];
 const asset='https://cepmvqqrjcvhyzszqand.supabase.co/storage/v1/object/public/bud-site-designs/gallery/test.png';
 await page.route('**/api/auth?action=session',r=>r.fulfill(ok({id:ownerId,displayName:'مالك بُعد'})));
 await page.route('**/api/host',r=>r.fulfill(ok({credits:2,events:[],products:[],contentVersions:[]})));
 await page.route('**/api/owner?public=designs',r=>r.fulfill(ok(owned.filter(x=>x.visible))));
 await page.route('https://cepmvqqrjcvhyzszqand.supabase.co/storage/v1/object/public/**',r=>r.fulfill({status:200,contentType:'image/png',body:oneByOne}));
 await page.route('**/api/owner?upload=design',r=>r.fulfill(ok({imageUrl:asset})));
 await page.route('**/api/owner',r=>{
  const body=r.request().postDataJSON();
  if(body.action==='profile')return r.fulfill(ok({owner:true}));
  if(body.action==='view')return r.fulfill(ok({rows:[],users:0,alerts:[]}));
  if(body.action==='designs')return r.fulfill(ok(owned));
  if(body.action==='designSave'){
   owned.push({...body.payload,id:'44444444-4444-4444-8444-444444444444'});
   return r.fulfill(ok({saved:true,replayed:false,id:owned[0].id}));
  }
  return r.fulfill(ok({}));
 });
 await page.goto('/events');
 await page.locator('.platform-account-trigger').click();
 await page.getByRole('menuitem',{name:'الملف الشخصي'}).click();
 await page.getByRole('button',{name:'لوحة المالك'}).click();
 await page.getByRole('navigation',{name:'أقسام لوحة المالك'}).getByRole('button',{name:'معرض التصاميم'}).click();
 await expect(page.getByRole('heading',{name:'إضافة تصميم'})).toBeVisible();
 await page.getByLabel('رفع صورة التصميم من الجهاز').setInputFiles({name:'test.png',mimeType:'image/png',buffer:oneByOne});
 await expect(page.locator('#owner-design-imageUrl')).toHaveValue(asset);
 await page.locator('#owner-design-title').fill('تصميم تجريبي');
 await page.getByRole('checkbox',{name:'إظهار التصميم في الموقع بعد الحفظ'}).check();
 await page.getByRole('button',{name:'مراجعة الحفظ'}).click();
 const dialog=page.getByRole('dialog');
 await dialog.getByLabel('سبب الإجراء').fill('نشر التصميم المعتمد');
 await dialog.getByRole('checkbox').check();
 await dialog.getByRole('button',{name:'تأكيد التنفيذ'}).click();
 await dialog.getByRole('button',{name:'إغلاق',exact:true}).click();
 await expect(page.getByText('1 منشور من 1')).toBeVisible();
 await page.getByRole('button',{name:'العودة إلى البروفايل'}).click();
 await page.goto('/designs');
 await expect(page.getByRole('button',{name:'عرض تصميم: تصميم تجريبي'})).toBeVisible();
});

for(const count of [1,2])test(`desktop showcase uses the available space for ${count} designs`,async({page})=>{
 await page.route('**/api/owner?public=designs',route=>route.fulfill(ok(items.slice(0,count))));
 await page.route('https://cdn.example.com/**',route=>route.fulfill({status:200,contentType:'image/png',body:oneByOne}));
 await page.setViewportSize({width:1440,height:900});await page.goto('/designs');
 const cards=page.locator('.bud-design-tile');await expect(cards).toHaveCount(count);
 const card=await cards.first().boundingBox();
 expect(card!.width).toBeGreaterThan(count===1?800:450);
});

for(const viewport of [{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:1440,height:900}])test(`viewer keeps tall artwork and controls in view at ${viewport.width}x${viewport.height}`,async({page})=>{
 const tall={...items[0],title:'عنوان تصميم طويل '.repeat(12),description:'وصف مفصل للتصميم '.repeat(80)};
 await page.route('**/api/owner?public=designs',route=>route.fulfill(ok([tall,items[1]])));
 await page.route('https://cdn.example.com/**',route=>route.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="2400"><rect width="600" height="2400" fill="#96a3d8"/></svg>'}));
 await page.setViewportSize(viewport);await page.goto('/designs');
 await page.locator('.bud-design-tile').first().click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 for(const locator of [dialog,page.getByRole('button',{name:'إغلاق المعاينة'}),page.getByRole('button',{name:'التصميم التالي'}),dialog.locator('.bud-design-viewer-media img')]){
  const bounds=await locator.boundingBox();expect(bounds).toBeTruthy();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(viewport.width);
  expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(viewport.height);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'التصميم التالي'}).click();
 await expect(page.getByRole('dialog',{name:items[1].title})).toBeVisible();
 await page.keyboard.press('Escape');await expect(dialog).toBeHidden();
 await expect(page.locator('.bud-design-tile').first()).toBeFocused();
});

test('single banner viewer follows artwork height without empty screen or disabled navigation',async({page})=>{
 await page.route('**/api/owner?public=designs',r=>r.fulfill(ok([{...items[0],description:''}])));
 await page.route('https://cdn.example.com/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500"><rect width="1200" height="500" fill="#96a3d8"/></svg>'}));
 await page.setViewportSize({width:390,height:844});await page.goto('/designs');await page.locator('.bud-design-tile').click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 expect((await dialog.boundingBox())!.height).toBeLessThan(300);
 await expect(dialog.getByRole('button',{name:'التصميم التالي'})).toHaveCount(0);
 await expect(dialog.getByRole('button',{name:'التصميم السابق'})).toHaveCount(0);
});
