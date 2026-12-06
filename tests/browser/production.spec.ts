import { test, expect } from '@playwright/test';
async function navigate(page:import('@playwright/test').Page,id:string,method:'click'|'tap'='click'){
 const toggle=page.getByRole('button',{name:'فتح قائمة التنقل'});
 if(!await page.getByRole('dialog',{name:'قائمة التنقل'}).isVisible()&&await toggle.isVisible())await toggle.click();
 const link=page.getByTestId('nav-'+id);
 if(method==='tap')await link.tap();else await link.click();
}

test.beforeEach(async({page})=>{await page.route('**/api/checkout?price=1',r=>r.fulfill({status:200,json:{code:'OK',data:{baseAmountMinor:2000,amountMinor:2000,currency:'sar',promotion:null}}}));});
import { readFileSync } from 'node:fs';

test.beforeEach(async ({page}) => {
  await page.route('**/api/auth**', route => route.fulfill({status:route.request().url().includes('action=session') ? 401 : 503,json:{code:'AUTH_UNAVAILABLE'}}));
});

const sizes = [ {width:1440,height:900}, {width:1366,height:768}, {width:390,height:844}, {width:375,height:667}, {width:360,height:800} ];

test('public controls stay responsive while account and partners load in the background',async({page})=>{
  let releaseSession=()=>{},releasePartners=()=>{};
  const sessionPending=new Promise<void>(resolve=>{releaseSession=resolve;});
  const partnersPending=new Promise<void>(resolve=>{releasePartners=resolve;});
  await page.unroute('**/api/auth**');
  await page.route('**/api/auth?action=session',async route=>{await sessionPending;await route.fulfill({status:401,json:{code:'DISCORD_AUTH_REQUIRED'}});});
  await page.route('**/api/owner?public=partners',async route=>{await partnersPending;await route.fulfill({status:200,json:{code:'OK',data:[]}});});
  await page.goto('/?lang=ar');
  await expect(page.locator('.platform-login')).toBeEnabled();
  await expect(page.getByTestId('hero-explore')).toBeEnabled();
  await navigate(page,'events');
  await expect(page.getByTestId('product-card-qc')).toBeEnabled();
  releaseSession();releasePartners();
});

test('built application renders and navigates under the configured production CSP',async({page})=>{
  const config=JSON.parse(readFileSync('vercel.json','utf8'));
  const headers=Object.fromEntries(config.headers.find((rule:any)=>rule.source==='/(.*)').headers.map((entry:any)=>[entry.key,entry.value]));
  const violations:string[]=[];
  page.on('console',message=>{if(message.type()==='error'&&/Content Security Policy|violates.*directive/i.test(message.text()))violations.push(message.text());});
  page.on('pageerror',error=>violations.push(error.message));
  await page.route('http://127.0.0.1:4175/**',async route=>{
    if(route.request().url().includes('/api/auth'))return route.fulfill({status:503,json:{code:'AUTH_NOT_CONFIGURED'},headers});
    const response=await route.fetch();return route.fulfill({response,headers:{...response.headers(),...headers}});
  });
  await page.goto('http://127.0.0.1:4175/?lang=ar');
  await expect(page.getByTestId('hero-explore')).toBeVisible();
  await page.locator('.platform-art img').evaluate((img:HTMLImageElement)=>img.decode());
  await page.getByTestId('hero-explore').click();
  await expect(page.getByTestId('event-preview')).toBeVisible();
  await page.getByTestId('event-preview').getByRole('button').first().click();
  await page.getByRole('button',{name:'سجّل دخولك عبر Discord'}).click();
  await expect(page.locator('.bud-toast[data-tone=danger]').last()).toContainText('تعذر إتمام الطلب');
  await expect(page.getByTestId('event-preview')).toBeVisible();
  expect(violations).toEqual([]);
});
for (const locale of ['ar','en']) for (const size of sizes) {
  test(`platform ${locale} ${size.width}x${size.height}`, async ({ page }, info) => {
    await page.setViewportSize(size);
    const errors:string[]=[]; page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/?lang=${locale}`);
    await expect(page.getByTestId('platform-root')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    if(size.width<=700)await page.getByRole('button',{name:'فتح قائمة التنقل'}).click();
    await expect(page.getByTestId('nav-events')).toBeVisible();
    await expect(page.getByTestId('nav-designs')).toBeVisible();
    await expect.poll(() => page.locator('.platform-art img').evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBeTruthy();
    await page.locator('.platform-art img').evaluate((el: HTMLImageElement) => el.decode());
    const expectHit=async(selector:string)=>{
      const control=page.locator(selector);
      const box=await control.boundingBox();
      expect(box?.height,selector).toBeGreaterThanOrEqual(44);
      await expect.poll(() => control.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      }),{message:`${selector} should receive pointer hits after UI animations`}).toBeTruthy();
    };
    if(size.width<=700){
      // Check content with the navigation closed; an open menu intentionally overlays the page.
      await page.getByRole('button',{name:'إغلاق قائمة التنقل'}).click();
      // The Sheet stays modal during its exit animation; await actual dismissal before checking hit targets.
      await expect(page.getByRole('dialog',{name:'قائمة التنقل'})).toBeHidden();
      await expectHit('.platform-login');
      await expectHit('[data-testid="hero-explore"]');
      await page.getByRole('button',{name:'فتح قائمة التنقل'}).click();
      await expectHit('[data-testid="nav-events"]');
    }else{
      for(const selector of ['.platform-login','[data-testid="nav-events"]','[data-testid="hero-explore"]'])await expectHit(selector);
    }
    await expect(page.locator('.platform-art-logo:visible')).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBeTruthy();
    await page.screenshot({path:info.outputPath(`home-${locale}-${size.width}.png`),fullPage:true,animations:'disabled'});
    await navigate(page,'events');
    await expect(page.getByTestId('product-card-qc')).toHaveText('شراء 20');
    await expect(page.getByTestId('product-dialog')).toHaveCount(0);
    await page.screenshot({path:info.outputPath(`events-${locale}-${size.width}.png`),fullPage:true,animations:'disabled'});
    await navigate(page,'bots');
    await expect(page.getByTestId('platform-root')).toContainText('قريبًا');
    expect(errors).toEqual([]);
  });
}

for(const locale of ['ar','en']) test(`manual journey ${locale}`,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(`/?screen=game&lang=${locale}`);
  const ar=true;
  await page.getByLabel(ar?'أدخل الجوائز':'Enter prizes').fill(ar?'هدية خاصة':'Special gift');
  await page.getByRole('switch').check();
  await page.getByRole('spinbutton', {name:ar?'مدة المؤقت':'Timer duration'}).fill('13');
  await page.getByRole('button',{name:ar?'بدء الفعالية':'Start event',exact:true}).click();
  await expect(page.getByRole('timer')).toHaveText('13');
  await expect(page.locator('#mg-winner-name')).not.toBeVisible();
  await page.getByRole('button',{name:ar?'اكشف سؤال':'Reveal Question',exact:true}).click();
  await expect(page.getByRole('timer')).toHaveText('13');
  await page.getByRole('button',{name:ar?'اكشف شرط':'Reveal Condition',exact:true}).click();
  await page.getByRole('button',{name:ar?'صحيحة':'Correct',exact:true}).click();
  const winnerDialog=page.getByRole('dialog',{name:ar?'تسجيل الفائز':'Register winner',exact:true});
  await expect(winnerDialog).toBeVisible();
  await expect(page.getByLabel(ar?'اسم الفائز':'Winner name',{exact:true})).toBeFocused();
  await page.getByLabel(ar?'اسم الفائز':'Winner name',{exact:true}).fill('Test Winner');
  await page.getByRole('button',{name:ar?'إضافة فائز':'Add winner',exact:true}).click();
  await expect(winnerDialog).not.toBeVisible();
  await expect(page.locator('.event-journey-heading h1')).toBeFocused();
  await page.screenshot({path:info.outputPath(`game-${locale}.png`),fullPage:true,animations:'disabled'});
  await page.getByRole('button',{name:ar?'الجوائز':'Prize page',exact:true}).click();
  await page.locator('.mg-winner-option').click();
  await page.locator('.mg-prize-card').click();
  await page.getByRole('button',{name:ar?'فتح الجائزة':'Open their prize!',exact:true}).click();
  await page.getByRole('button',{name:ar?'اللي بعده':'Continue draw',exact:true}).click();
  await expect(page.locator('.mg-prize-card')).toContainText('Test Winner');
  await page.getByRole('button',{name:ar?'انهاء':'End event',exact:true}).click();
  await page.getByRole('button',{name:ar?'إنهاء وعرض النتائج':'End and view results',exact:true}).click();
  await expect(page.locator('.event-closing-panel textarea')).toHaveValue(/Test Winner/);
  await expect(page.locator('.event-closing-panel textarea')).not.toHaveValue(/local-manual/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBeTruthy();
  await page.screenshot({path:info.outputPath(`closing-${locale}.png`),fullPage:true,animations:'disabled'});
});

test('reduced motion and retired participant route',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?screen=game&legacyPreview=1');
  await expect(page.locator('.manual-game')).toBeVisible();
  await expect(page.locator('input[name*=participant], .participant')).toHaveCount(0);
  await page.getByRole('button',{name:'بدء الفعالية',exact:true}).click();
  const card=page.getByRole('button',{name:'اكشف سؤال',exact:true});
  await card.click();
  expect(await page.locator('.mg-flip-inner').first().evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
});


test('direct buy CTA reports unavailable checkout without product modal or credit changes',async({page})=>{
 await page.route('**/api/auth?action=session', route=>route.fulfill({status:200,json:{code:'OK',data:{id:'host',displayName:'Host'}}}));
 await page.route('**/api/host',route=>route.fulfill({status:200,json:{code:'OK',data:{credits:0,events:[],products:[],contentVersions:[]}}}));
 let checkoutCalls=0;
 await page.route('**/api/checkout', route=>{checkoutCalls++;return route.fulfill({status:503,json:{code:'SANDBOX_CHECKOUT_NOT_CONFIGURED'}});});
 await page.goto('/?screen=events&lang=en');
 await expect(page.getByTestId('event-keys')).toContainText('0');
 await page.getByTestId('product-card-qc').click();
 await expect(page.locator('.bud-toast[data-tone=danger]').last()).toContainText('الشراء غير متاح');
 expect(checkoutCalls).toBe(1);
 await expect(page.getByRole('dialog')).not.toBeVisible();
 await expect(page.getByTestId('event-keys')).toContainText('0');
});

test('game fills short viewport without clipping controls',async({page})=>{
 await page.setViewportSize({width:375,height:667});
 await page.goto('/?screen=game');
 await page.getByRole('button',{name:'بدء الفعالية',exact:true}).click();
 const geometry=await page.locator('.manual-game').evaluate(el=>({height:el.getBoundingClientRect().height, viewport:innerHeight, minHeight:getComputedStyle(el).minHeight, display:getComputedStyle(el).display, classes:el.className}));
 expect(geometry.height).toBeGreaterThanOrEqual(geometry.viewport);
 await expect(page.getByRole('button',{name:'الجوائز',exact:true})).toBeInViewport();
});

test('event explanation preserves the dotted secondary button asset',async({page})=>{
  await page.goto('/?lang=ar');
  await navigate(page,'events');
  const secondary=page.getByTestId('event-how');
  await expect(secondary).toBeVisible();
  const image=await secondary.evaluate(el=>getComputedStyle(el).backgroundImage);
  expect(image).toContain('community-dots-secondary.svg');
  const response=await page.request.get('/assets/community-dots-secondary.svg');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/svg+xml');
  expect((await response.body()).length).toBeGreaterThan(1000);
});

for (const locale of ['ar','en']) test(`homepage explanation and product discovery ${locale}`, async ({ page }) => {
  for (const size of [{width:320,height:568},{width:768,height:1024},{width:844,height:390},{width:1920,height:1080}]) {
    await page.setViewportSize(size);
    await page.goto(`/?lang=${locale}`);
    await expect(page.getByTestId('hero-how')).toHaveCount(0);
    await page.getByTestId('hero-explore').click();
    await page.getByTestId('event-how').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.platform-how-steps li')).toHaveCount(3);
    for(let i=0;i<5;i++) { await page.keyboard.press('Tab'); expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBeTruthy(); }
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('event-how')).toBeFocused();
    await page.getByTestId('event-how').click();
    await expect(page.getByTestId('how-try')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('event-preview')).toBeVisible();
    await expect(page.locator('.manual-game')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  }
});

for (const locale of ['ar', 'en']) test(`Arabic homepage fits mobile viewport for legacy URL ${locale}`, async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true });
  const page = await context.newPage();
  for (const size of [{width:320,height:568},{width:360,height:667},{width:390,height:844},{width:430,height:932},{width:844,height:390},{width:667,height:375},{width:568,height:320}]) {
    await page.setViewportSize(size);
    await page.goto(`/?lang=${locale}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByTestId('hero-explore')).toBeInViewport({ratio:1});
    const stage=page.locator('.platform-mobile-art');
    if(size.width<=700){
      await expect(stage).toBeVisible();
      const action=await page.getByTestId('hero-explore').boundingBox(),art=await stage.boundingBox(),footer=await page.locator('.platform-footer').boundingBox();
      expect(art!.y).toBeGreaterThanOrEqual(action!.y+action!.height+8);
      expect(footer!.y).toBeGreaterThanOrEqual(art!.y+art!.height);
      await expect(page.getByRole('button',{name:'فتح قائمة التنقل'})).toBeVisible();
      await expect(page.getByTestId('nav-events')).not.toBeVisible();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
    await navigate(page,'events','tap');
    await expect(page.getByTestId('event-how')).toBeVisible();
  }
  await context.close();
});

test('desktop navigation flips on hover and keyboard focus, Discord uses official branding', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=ar');
  const nav = page.getByTestId('nav-events');
  await expect(nav.locator('.platform-nav-label')).toHaveCSS('opacity','0');
  await nav.hover();
  await expect(nav.locator('.platform-nav-label')).toHaveCSS('opacity','1');
  await expect(nav.locator('.platform-nav-icon')).toHaveCSS('opacity','0');
  await page.mouse.move(0,0); await page.keyboard.press('Tab'); await nav.focus();
  await expect(nav.locator('.platform-nav-label')).toHaveCSS('opacity','1');
  const login = page.getByRole('button',{name:'سجّل دخولك عبر Discord'});
  await expect(login).toHaveCSS('background-color','rgb(88, 101, 242)');
  await expect(login).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(login.locator('img')).toHaveAttribute('src','/assets/discord-symbol-white.svg');
  await login.click();
  await expect(page).not.toHaveURL(/screen=host/);
  await expect(page.locator('.bud-toast[data-tone=danger]').last()).toContainText('تعذر إتمام الطلب');
});

test('timer is optional and setup tooltips work with keyboard and touch', async ({page,browser}) => {
  await page.goto('/?screen=game&lang=ar');
  await expect(page.getByRole('spinbutton',{name:'مدة المؤقت'})).toHaveCount(0);
  await expect(page.getByRole('switch')).not.toBeChecked();
  const help = page.getByRole('button',{name:'توضيح الجوائز',exact:true});
  await help.focus();
  await expect(page.getByRole('tooltip')).toContainText('كل سطر غير فارغ');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await page.getByRole('switch').focus(); await page.keyboard.press('Space');
  await expect(page.getByRole('spinbutton',{name:'مدة المؤقت'})).toBeVisible();
  await page.getByRole('spinbutton',{name:'مدة المؤقت'}).fill('13');
  await page.getByRole('switch').uncheck();
  await expect(page.getByRole('spinbutton',{name:'مدة المؤقت'})).toHaveCount(0);
  await page.getByRole('button',{name:'بدء الفعالية',exact:true}).click();
  await expect(page.getByRole('timer')).toHaveCount(0);
  const context = await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:360,height:667}});
  const touch = await context.newPage(); await touch.goto('/?screen=game&lang=ar');
  const tip = touch.getByRole('button',{name:'توضيح الجوائز',exact:true});
  await tip.tap(); await expect(touch.getByRole('tooltip')).toContainText('الحد الأقصى للفائزين');
  await tip.tap(); await expect(touch.getByRole('tooltip')).toHaveCount(0);
  await tip.tap(); await touch.locator('h1').tap(); await expect(touch.getByRole('tooltip')).toHaveCount(0);
  await context.close();
});

test('Question and Condition has no attempt limit control or counter', async ({page}) => {
  await page.goto('/?screen=game&lang=ar');
  await expect(page.getByRole('spinbutton',{name:'المحاولات',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:/زيادة المحاولات|تقليل المحاولات/})).toHaveCount(0);
  await page.getByRole('button',{name:'بدء الفعالية',exact:true}).click();
  for(let round=0;round<4;round++){
    for(const name of ['اكشف سؤال','اكشف شرط','خاطئة'])await page.getByRole('button',{name,exact:true}).click();
    await expect(page.getByRole('button',{name:'اكشف سؤال',exact:true})).toBeEnabled();
  }
  for(const name of ['اكشف سؤال','اكشف شرط'])await page.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('.mg-judgment')).toBeVisible();
  await expect(page.locator('.mg-judgment')).not.toContainText('المحاولة');
});

test('artwork spans Home through the footer without opaque footer link boxes', async ({page}) => {
  for(const size of [{width:1243,height:845},{width:1440,height:900},{width:390,height:844}]) {
    await page.setViewportSize(size); await page.goto('/?lang=ar');
    const geometry=await page.locator('.platform-art').evaluate(el=>({art:el.getBoundingClientRect().bottom,root:el.parentElement!.getBoundingClientRect().bottom}));
    expect(Math.abs(geometry.art-geometry.root)).toBeLessThan(1);
    await expect(page.locator('.platform-footer-links button').first()).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  }
});


test('Nav User opens by click, preserves account actions and supports keyboard navigation', async ({page}) => {
  await page.route('**/api/auth?action=session', route => route.fulfill({
    status:200, json:{code:'OK', data:{id:'test-host',displayName:'Discord Tester',avatarUrl:null}}
  }));
  await page.route('**/api/host', route => route.fulfill({
    status:200, json:{code:'OK',data:{credits:3,events:[],products:[],contentVersions:[]}}
  }));
  await page.goto('/?lang=ar');
  const trigger=page.locator('.platform-account-trigger');
  await expect(trigger).toBeVisible();
  await trigger.hover();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await trigger.click();
  const menu=page.getByRole('menu',{name:'قائمة حسابك'});
  await expect(menu).toBeVisible();
  await expect(menu).toContainText('Discord Tester');
  await expect(menu).toContainText('رصيد المفاتيح');
  await expect(menu.getByRole('menuitem',{name:'الملف الشخصي'})).toBeVisible();
  await expect(menu.getByRole('menuitem',{name:'السجل'})).toBeVisible();
  await expect(menu.getByRole('menuitem',{name:'استرداد مفتاح'})).toBeVisible();
  await expect(menu.getByRole('menuitem',{name:'الدعم'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.press('ArrowDown');
  await expect(menu.getByRole('menuitem',{name:'الملف الشخصي'})).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem',{name:'السجل'})).toBeFocused();
  await page.keyboard.press('End');
  await expect(menu.getByRole('menuitem',{name:'تسجيل الخروج'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await menu.getByRole('menuitem',{name:'الدعم'}).click();
  await expect(page.getByRole('heading',{name:'مركز المساعدة والسياسات'})).toBeVisible();
});

test('Nav User stays inside a narrow mobile viewport and respects reduced motion', async ({page},info) => {
  await page.setViewportSize({width:320,height:568});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/auth?action=session', route => route.fulfill({
    status:200,json:{code:'OK',data:{id:'mobile-host',displayName:'Discord account with a very long display name'}}
  }));
  await page.route('**/api/host', route => route.fulfill({
    status:200,json:{code:'OK',data:{credits:10,events:[],products:[],contentVersions:[]}}
  }));
  await page.goto('/');
  await page.locator('.platform-account-trigger').click();
  const menu=page.getByRole('menu',{name:'قائمة حسابك'});
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS('animation-name','none');
  const bounds=await menu.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(321);
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.screenshot({path:info.outputPath('nav-user-mobile.png'),animations:'disabled'});
});


test('Arabic header keeps brand on left and account entry on right across pages and sizes', async ({page}, info) => {
  const sizes=[
    {width:320,height:568},
    {width:360,height:800},
    {width:390,height:844},
    {width:667,height:375},
    {width:768,height:1024},
    {width:1440,height:900}
  ];
  for (const size of sizes) {
    await page.setViewportSize(size);
    for (const screen of ['home','events'] as const) {
      await page.goto(screen==='home'?'/?lang=ar':'/?screen=events&lang=ar');
      const brand=page.getByRole('button',{name:'بُعد — الرئيسية'});
      const login=page.getByRole('button',{name:'سجّل دخولك عبر Discord'});
      await expect(brand).toBeVisible();
      await expect(login).toBeVisible();
      const mark=await brand.boundingBox();
      const access=await login.boundingBox();
      expect(mark).not.toBeNull();
      expect(access).not.toBeNull();
      if(size.width<=700){
        expect(Math.abs(mark!.x+mark!.width/2-size.width/2)).toBeLessThanOrEqual(2);
        expect(access!.x+access!.width).toBeLessThan(mark!.x);
        const toggle=await page.getByRole('button',{name:'فتح قائمة التنقل'}).boundingBox();
        expect(toggle!.x).toBeGreaterThan(mark!.x+mark!.width);
      }else{
        expect(mark!.x+mark!.width).toBeLessThan(access!.x);
      }
      expect(access!.x+access!.width).toBeLessThanOrEqual(size.width+1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
      if(size.width<=700)await page.getByRole('button',{name:'فتح قائمة التنقل'}).click();
      await expect(page.getByTestId('nav-events')).toBeVisible();
      if ((size.width===320||size.width===1440)&&screen==='home') {
        await page.screenshot({path:info.outputPath(`header-guest-${size.width}.png`),animations:'disabled'});
      }
    }
  }
});

test('Arabic signed-in header anchors Nav User and its dropdown inside the right edge',async ({page},info)=>{
  await page.route('**/api/auth?action=session',route=>route.fulfill({
    status:200,json:{code:'OK',data:{id:'account-right-test',displayName:'Discord user with a long nickname',avatarUrl:null}}
  }));
  await page.route('**/api/host',route=>route.fulfill({
    status:200,json:{code:'OK',data:{credits:7,events:[],products:[],contentVersions:[]}}
  }));
  for(const size of [{width:320,height:568},{width:390,height:844},{width:667,height:375},{width:1440,height:900}]){
    await page.setViewportSize(size);
    for(const screen of ['home','events'] as const){
      await page.goto(screen==='home'?'/?lang=ar':'/?screen=events&lang=ar');
      const account=page.locator('.platform-account-trigger');
      const brand=page.getByRole('button',{name:'بُعد — الرئيسية'});
      await expect(account).toBeVisible();
      await expect(brand).toBeVisible();
      const a=await account.boundingBox(),b=await brand.boundingBox();
      expect(a).not.toBeNull();expect(b).not.toBeNull();
      if(size.width<=700){
        expect(Math.abs(b!.x+b!.width/2-size.width/2)).toBeLessThanOrEqual(2);
        expect(a!.x+a!.width).toBeLessThan(b!.x);
      }else{
        expect(b!.x+b!.width).toBeLessThan(a!.x);
      }
      expect(a!.x+a!.width).toBeLessThanOrEqual(size.width+1);
      await account.click();
      const menu=page.getByRole('menu',{name:'قائمة حسابك'});
      await expect(menu).toBeVisible();
      const m=await menu.boundingBox();
      expect(m).not.toBeNull();
      expect(m!.x).toBeGreaterThanOrEqual(-1);
      expect(m!.x+m!.width).toBeLessThanOrEqual(size.width+1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
      if((size.width===320||size.width===1440)&&screen==='home'){
        await page.screenshot({path:info.outputPath(`header-account-${size.width}.png`),animations:'disabled'});
      }
    }
  }
});

test('bot category expands with keyboard access, Escape and focus restoration without selling unavailable bots',async({page})=>{
 await page.goto('/?screen=bots');
 const trigger=page.getByRole('button',{name:'تفاصيل الرومات المؤقتة',exact:true});
 await trigger.press('Enter');
 const dialog=page.getByRole('dialog',{name:'الرومات المؤقتة',exact:true});
 await expect(dialog).toBeVisible();
 await expect(dialog).toContainText('لم يُطرح هذا البوت للشراء أو الإضافة بعد');
 await expect(dialog.getByRole('button',{name:/شراء|إضافة البوت/})).toHaveCount(0);
 await dialog.getByRole('button',{name:'إغلاق تفاصيل البوتات'}).press('Escape');
 await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
 await page.setViewportSize({width:320,height:700});await trigger.click();
 await expect(dialog).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('login error toast survives section navigation and repeats on a new attempt',async({page})=>{
 await page.route('**/api/auth?action=session',r=>r.fulfill({status:401,json:{code:'DISCORD_AUTH_REQUIRED'}}));
 let calls=0;await page.route('**/api/auth?action=signin',r=>{calls++;return r.fulfill({status:503,json:{code:'AUTH_NOT_CONFIGURED'}});});
 await page.goto('/');await page.getByRole('button',{name:'سجّل دخولك عبر Discord'}).click();
 await expect(page.locator('.bud-toast[data-tone=danger]')).toContainText('تعذر إتمام الطلب');
 await navigate(page,'events');
 await expect(page.locator('.bud-toast[data-tone=danger]')).toBeVisible();
 await page.getByRole('button',{name:'سجّل دخولك عبر Discord'}).click();
 await expect(page.locator('.bud-toast[data-tone=danger]')).toHaveCount(2);expect(calls).toBe(2);
 await expect(page.locator('.platform-account-notice')).toHaveCount(0);
});

test.describe('touch button presentation',()=>{
 test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
 test('touch and automatic modal focus show no button ring or tooltip; keyboard keeps a visible focus indicator',async({page})=>{
  await page.goto('/?screen=bots');
  const details=page.getByRole('button',{name:'تفاصيل الرومات المؤقتة',exact:true});await details.tap();
  const dialog=page.getByRole('dialog',{name:'الرومات المؤقتة',exact:true});await expect(dialog).toBeVisible();
  const close=dialog.getByRole('button',{name:'إغلاق تفاصيل البوتات'});
  await expect(close).toBeFocused();
  expect(await close.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('none');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await close.tap();await expect(dialog).not.toBeVisible();
  expect(await details.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('none');
  await navigate(page,'events','tap');
  expect(await page.getByTestId('nav-events').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('none');
  await page.getByRole('button',{name:'فتح قائمة التنقل'}).tap();
  await page.getByTestId('nav-home').press('Tab');
  await expect(page.getByTestId('nav-events')).toBeFocused();
  expect(await page.getByTestId('nav-events').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
 });
});

for(const width of [390,1440])test(`events catalogue contains the released Mini Games product, one upcoming event and eight named bots at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:850});await page.goto('/?screen=events');
 await expect(page.locator('.platform-event-catalog .platform-product-card')).toHaveCount(3);
 const mini=page.getByTestId('product-card-mini');
 await expect(mini.getByRole('heading',{name:'ميني قيمز',exact:true})).toBeVisible();
 await expect(mini.getByRole('button',{name:'قريبًا',exact:true})).toHaveCount(0);
 await expect(page.getByTestId('product-card-mini-buy')).toHaveCount(1);
 const card=page.getByTestId('event-coming-lucky-cards');
 await expect(card.getByRole('heading',{name:'كروت الحظ',exact:true})).toBeVisible();
 await expect(card.getByRole('button',{name:'قريبًا',exact:true})).toBeDisabled();
 await expect(card.getByRole('button',{name:/اشتر|إعداد/})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await navigate(page,'bots');await expect(page.locator('.bud-bot-card')).toHaveCount(8);
 for(const name of ['الرومات المؤقتة','التيكت','قيف اواي','الالعاب','اللفلات','تجمعات','الحماية','اشتراكات']){
  const trigger=page.getByRole('button',{name:'تفاصيل '+name,exact:true});await trigger.click();
  const dialog=page.getByRole('dialog',{name,exact:true});await expect(dialog).toBeVisible();await expect(dialog).toContainText('قريبًا');
  await expect(dialog.getByRole('button',{name:/شراء|إضافة البوت/})).toHaveCount(0);
  await dialog.getByRole('button',{name:'إغلاق تفاصيل البوتات'}).press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

for(const width of [390,1440])test(`selected catalogues: four-column bots and visible event cards at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900});await page.goto('/?screen=bots');
  await expect(page.locator('.bud-bot-card')).toHaveCount(8);
  const rows=await page.locator('.bud-bot-card').evaluateAll(cards=>cards.map(card=>Math.round(card.getBoundingClientRect().top)));
  expect(rows.filter(y=>y===rows[0])).toHaveLength(width===1440?4:1);
  await navigate(page,'events');
  await expect(page.getByTestId('event-catalog')).toBeVisible();
  const cards=page.locator('.bud-product-grid > article');
  await expect(cards).toHaveCount(3);
  const cardRows=await cards.evaluateAll(items=>items.map(item=>Math.round(item.getBoundingClientRect().top)));
  expect(cardRows.filter(y=>y===cardRows[0])).toHaveLength(width===1440?3:1);
  for(const name of ['سؤال وشرط','ميني قيمز','كروت الحظ']){
   const card=cards.filter({has:page.getByRole('heading',{name,exact:true})});
   await expect(card).toBeVisible();await expect(card).toHaveAttribute('class',/bud-catalog-card/);
   await card.scrollIntoViewIfNeeded();
  }
  await expect(page.getByTestId('product-card-qc').locator('xpath=ancestor::*[@inert]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

for(const width of [320,390,430])test(`mobile event cards keep comic titles and actions inside their content at ${width}`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?screen=events');
 for(const name of ['سؤال وشرط','ميني قيمز','كروت الحظ']){
  const heading=page.getByRole('heading',{name,exact:true});await expect(heading).toBeVisible();
  const article=heading.locator('xpath=ancestor::article');const title=heading.locator('.bud-comic-layers');
  const card=await article.boundingBox(),text=await title.boundingBox();
  expect(text!.x).toBeGreaterThan(card!.x+8);expect(text!.x+text!.width).toBeLessThan(card!.x+card!.width-8);
  const description=await article.locator('.platform-product-description').boundingBox();
  expect(description!.y).toBeGreaterThan(text!.y+text!.height);
  const action=article.locator('.platform-action');await expect(action).toHaveCount(1);const button=await action.boundingBox();
  expect(button!.height).toBeGreaterThanOrEqual(44);expect(button!.x).toBeGreaterThan(card!.x);expect(button!.x+button!.width).toBeLessThan(card!.x+card!.width);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.mouse.click(10,300);
  await page.screenshot({path:info.outputPath(`event-${name}-${width}.png`),fullPage:true,animations:'disabled'});
 }
});

for(const width of [390,1440])test(`policy centre deep links tabs search and accordions at ${width}`,async({page},info)=>{
 await page.setViewportSize({width,height:844});await page.goto('/?screen=policies&lang=ar#privacy');
 await expect(page.getByRole('tab')).toHaveCount(5);
 await expect(page.getByRole('tab',{name:'سياسة الخصوصية'})).toHaveAttribute('aria-selected','true');
 const search=page.getByRole('searchbox');await search.fill('التخزين');await expect(page.locator('.bud-policy-topic')).toHaveCount(1);await expect(page.locator('.bud-policy-topic')).toHaveAttribute('data-active','true');
 await search.fill('zzzz');await expect(page.getByText('لا توجد نتائج مطابقة. جرّب كلمة أخرى.')).toBeVisible();
 await page.getByRole('tab',{name:'الشروط والأحكام'}).click();await expect(search).toHaveValue('');await expect(page).toHaveURL(/#terms$/);
 await page.reload();await expect(page.getByRole('tab',{name:'الشروط والأحكام'})).toHaveAttribute('aria-selected','true');
 await page.getByRole('tab',{name:'الشروط والأحكام'}).press('ArrowLeft');
 await expect(page.getByRole('tab',{name:'الشراء والمفاتيح'})).toBeFocused();
 await expect(page.getByRole('tab',{name:'الشراء والمفاتيح'})).toHaveAttribute('aria-selected','true');
 await page.getByRole('button',{name:'خصم المفتاح وبدء الفعالية'}).click();
 const panel=page.getByRole('tabpanel',{name:'الشراء والمفاتيح'});
 await expect(panel).toContainText('يُخصم رصيد تشغيل واحد');
 await page.getByRole('button',{name:'أكواد الاسترداد وصلاحيتها'}).click();
 await expect(panel).toContainText('لا يُطبّق انتهاء تلقائي مماثل على رصيد التشغيل الحالي');
 await page.screenshot({path:info.outputPath(`policies-purchase-${width}.png`),fullPage:true,animations:'disabled'});
 await page.goBack();await expect(page.getByRole('tab',{name:'الشروط والأحكام'})).toHaveAttribute('aria-selected','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await expect(page.getByRole('link',{name:'تواصل عبر Discord'})).toHaveAttribute('href','https://discord.gg/9Tg4HHTmzm');
});

for(const width of [390,1440]) test(`Arabic policies, refunds and official certificate verification ${width}px`, async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.goto('/policies#terms');
 await expect(page.getByRole('heading',{name:'مركز المساعدة والسياسات'})).toBeVisible();
 await expect(page.getByRole('tab',{name:'الشروط والأحكام'})).toHaveAttribute('aria-selected','true');
 await expect(page.locator('.bud-freelance-document')).toContainText('FL-650432038');
 await expect(page.getByRole('link',{name:/التحقق عبر منصة العمل الحر/})).toHaveAttribute('href','https://freelance.sa/ar/certificate-validation');
 await page.getByRole('tab',{name:'الشراء والمفاتيح'}).click();
 await page.getByRole('button',{name:'مدة الجلسة واستكمالها'}).click();
 await expect(page.getByRole('tabpanel',{name:'الشراء والمفاتيح'})).toContainText('أربع ساعات من وقت بدئها');
 await page.reload();await expect(page.getByRole('tab',{name:'الشراء والمفاتيح'})).toHaveAttribute('aria-selected','true');
 await page.getByRole('tab',{name:'الإلغاء والاسترداد ومعالجة الأعطال'}).click();
 await expect(page).toHaveURL(/#refund$/);
 await page.getByRole('button',{name:'حق الفسخ النظامي'}).click();
 await expect(page.getByRole('tabpanel')).toContainText('سبعة أيام');
 await page.getByRole('button',{name:'خلل من جهة بُعد'}).click();
 await expect(page.getByRole('tabpanel')).toContainText('التعويض برصيد بديل لا يحل محل استرداد يوجبه النظام');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('clean public links normalize old URLs and survive direct reload and history',async({page})=>{
 await page.goto('/?screen=events&lang=en');
 await expect(page).toHaveURL(/\/events$/);
 await expect(page.getByTestId('event-catalog')).toBeVisible();
 await page.reload();await expect(page.getByTestId('event-catalog')).toBeVisible();
 await page.getByRole('button',{name:'الشروط',exact:true}).click();
 await expect(page).toHaveURL(/\/policies#terms$/);
 await page.reload();await expect(page.getByRole('tab',{name:'الشروط والأحكام'})).toHaveAttribute('aria-selected','true');
 await page.goBack();await expect(page).toHaveURL(/\/events$/);
 await page.goForward();await expect(page).toHaveURL(/\/policies#terms$/);
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://budteam.net/policies');
});

test('cached clean public paths remain navigable offline',async({page,context})=>{
 await page.goto('http://127.0.0.1:4175/events');
 await expect(page.getByTestId('event-catalog')).toBeVisible();
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise<void>(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}));});
 await page.getByRole('button',{name:'الشروط',exact:true}).click();
 await expect(page.getByRole('heading',{name:'مركز المساعدة والسياسات',exact:true})).toBeVisible();
 await context.setOffline(true);await page.reload();
 await expect(page.getByRole('heading',{name:'مركز المساعدة والسياسات',exact:true})).toBeVisible();
 await expect(page).toHaveURL(/\/policies#terms$/);
 await context.setOffline(false);
});


for(const viewport of [{width:320,height:568},{width:390,height:844},{width:667,height:375}])test(`mobile event typography preserves card fit at ${viewport.width}x${viewport.height}`,async({page})=>{
 await page.setViewportSize(viewport);
 await page.goto('/?screen=events&lang=ar');
 const preview=page.getByTestId('event-preview');
 await expect(preview).toBeVisible();
 const cardTitle=await preview.locator('.mg-face-title').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
 const cardFooter=await preview.locator('.mg-face-footer').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
 expect(cardTitle).toBeGreaterThanOrEqual(9);expect(cardFooter).toBeGreaterThanOrEqual(10);
 if(viewport.height>=741){
  const description=await page.locator('.platform-product-description').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  expect(description).toBeGreaterThanOrEqual(13);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932}])test('supporting pages responsive layout '+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);
 await page.goto('/?screen=policies&lang=ar#privacy');
 const tabbar=page.getByRole('tablist',{name:'أقسام المساعدة والسياسات'});
 await expect(tabbar).toBeVisible();
 await expect(tabbar.getByRole('tab',{name:'سياسة الخصوصية'})).toHaveAttribute('aria-selected','true');
 expect(await tabbar.evaluate(el=>getComputedStyle(el).overflowX)).toBe('auto');
 await page.goto('/?screen=bots&lang=ar');
 const card=page.locator('.bud-bot-card').first();
 await expect(card).toBeVisible();
 expect(await card.locator('.bud-magic-content').evaluate(el=>getComputedStyle(el).flexDirection)).toBe('row');
 await card.getByRole('button',{name:'تفاصيل الرومات المؤقتة'}).click();
 await expect(page.getByRole('dialog',{name:'الرومات المؤقتة'})).toContainText('لم يُطرح');
 await page.keyboard.press('Escape');
 await page.route('**/api/owner?public=designs',route=>route.fulfill({status:200,json:{code:'OK',data:[]}}));
 await page.goto('/?screen=designs&lang=ar');
 await expect(page.getByTestId('design-gallery')).toBeVisible();
 await expect(page.getByRole('heading',{name:'معرضنا قيد التجهيز'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
