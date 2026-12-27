const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');
const data=require('../scripts/locales.json');
const base='https://ziontechgroup.com/contract-obligation-tracker/';
const url=l=>base+(l.route?'index-'+l.route+'.html':'');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const networkPages={
 en:'https://ziontechgroup.com/zion-app-network/',
 'pt-BR':'https://ziontechgroup.com/zion-app-network/home-pt.html',
 es:'https://ziontechgroup.com/zion-app-network/home-es.html',
 fr:'https://ziontechgroup.com/zion-app-network/home-fr.html',
 de:'https://ziontechgroup.com/zion-app-network/home-de.html'
};
const fixtures=Object.fromEntries(Object.values(data).map(l=>[url(l),read(l.route?'index-'+l.route+'.html':'index.html')]));
const runtime=read('assets/sample.js');
async function test() {
 const browser=await chromium.launch();
 try {
  for(const width of [390,1366])for(const [lang,l] of Object.entries(data)) {
   const page=await browser.newPage({viewport:{width,height:768}});
   const directory='https://ziontechgroup.com/zion-app-network/directory-'+l.directory+'.html';
   const evidence='https://ziontechgroup.com/zion-app-network/field-documentation-readiness'+(l.route?'-'+l.route:'')+'.html';
   const networkHome=networkPages[lang];
   const unexpected=[];
   await page.route('**/*',r=>{
    const u=r.request().url();
    if(fixtures[u])return r.fulfill({contentType:'text/html; charset=utf-8',body:fixtures[u]});
    if(u===base+'assets/sample.js')return r.fulfill({contentType:'application/javascript',body:runtime});
    if(u===evidence)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h2 id="pedido-titulo" tabindex="-1">Evidence request fixture</h2></main></html>'});
    if(u===directory)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><h1>Directory fixture</h1>'});
    if(u===networkHome)return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><h1>Network home fixture</h1></html>'});
    unexpected.push(u);
    return r.abort();
   });
   assert.equal((await page.goto(url(l)+'#obligation-example')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='obligation-example',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url(l));
   assert.equal(await page.locator('nav [aria-current=page]').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('form,input,textarea,select').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   assert.equal(await page.locator('#discovery').getAttribute('href'),'https://ziontechgroup.com/discovery/');
   const state=()=>page.locator('tbody tr').evaluateAll(rows=>rows.map(r=>[r.dataset.days,r.dataset.state,[...r.cells].map(c=>c.textContent)]));
   const expected=l.copy[9].map((t,i)=>[String([6,41,-3,18,9][i]),['working','on-track','escalated','on-track','working'][i],[t,l.copy[10][i],l.copy[11][[0,1,2,1,0][i]]]]);
   assert.deepEqual(await state(),expected);
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'review-sample');
   await page.keyboard.press('Space');
   assert.equal(await page.locator('#sample-status').innerText(),l.copy[5]);
   assert.deepEqual(await state(),expected);
   assert.equal(await page.locator(':focus').getAttribute('id'),'review-sample');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('href'),directory);
   await Promise.all([page.waitForURL(directory),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();
   for(const [k,v] of Object.entries(data)){
    assert.equal(await page.locator('nav [hreflang="'+k+'"]').evaluate(a=>a.href),url(v));
    assert.equal(await page.locator('link[rel=alternate][hreflang="'+k+'"]').getAttribute('href'),url(v));
   }
   // Follow the native keyboard route from the same example entry; no external navigation is needed.
   await page.goto('about:blank');
   assert.equal((await page.goto(url(l)+'#obligation-example')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='obligation-example',undefined,{timeout:5000});
   for(let i=0;i<10;i++)await page.keyboard.press('Tab');
   const repository='https://github.com/Zion-support/zion-app-network';
   const footer=page.locator('footer').getByRole('link',{name:l.copy[19],exact:true});
   assert.equal(await footer.getAttribute('href'),repository);
   assert.equal(await page.locator('footer a:focus').getAttribute('href'),repository);
   assert.match(await footer.innerText(),/GitHub/);
   assert.equal(await page.locator('#directory-return').getAttribute('href'),directory);
   const header=page.locator('header p a');
   assert.deepEqual(await header.evaluateAll(as=>as.map(a=>a.href)),[
    'https://zion-support.github.io/apps/',networkHome,'https://github.com/Zion-support/contract-obligation-tracker'
   ]);
   assert.equal(await page.locator('header').getByRole('link',{name:l.copy[17],exact:true}).getAttribute('hreflang'),lang);
   await header.first().press('Tab');
   assert.equal(await page.locator('a:focus').getAttribute('href'),networkHome);
   await Promise.all([page.waitForURL(networkHome),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goto(url(l)+'#obligation-example');
   await page.waitForFunction(()=>document.activeElement?.id==='obligation-example',undefined,{timeout:5000});
   for(const id of ['review-sample','directory-return','evidence-request-link']){
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),id);
   }
   const evidenceLink=page.locator('#evidence-request-link:focus');
   assert.equal(await evidenceLink.getAttribute('href'),evidence+'#pedido-titulo');
   assert.equal(await evidenceLink.getAttribute('hreflang'),lang);
   assert.equal(await evidenceLink.innerText(),l.evidenceLink);
   await Promise.all([page.waitForURL(evidence+'#pedido-titulo'),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='pedido-titulo',undefined,{timeout:5000});
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   console.log(lang+' '+width+'px: the evidence request reached its native same-language heading');
   await page.goto(url(l)+'#extension-example');
   await page.waitForFunction(()=>document.activeElement?.id==='extension-example',undefined,{timeout:5000});
   const extension=page.locator('section[aria-labelledby="extension-example"]');
   assert.equal(await extension.getByRole('heading',{level:2}).innerText(),l.extensionTitle);
   assert.equal(await extension.locator('[data-extension-context]').textContent(),l.extensionContext);
   assert.equal(await extension.locator('[data-extension-decision]').textContent(),l.extensionDecision);
   assert.equal(await extension.locator('[data-extension-limit]').textContent(),l.extensionLimit);
   assert.match(l.extensionContext,/\b0\b/);
   assert.match(l.extensionContext,/\b3\b/);
   assert.match(l.extensionContext,/\b5\b/);
   assert.equal(await extension.locator('a,input,textarea,select,button,form,script,iframe').count(),0);
   assert.deepEqual(await state(),expected);
   assert.equal(await page.locator('tbody tr[data-days="-3"]').getAttribute('data-state'),'escalated');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'directory-return');
   assert.equal(await page.locator(':focus').getAttribute('href'),directory);
   assert.equal(await page.locator(':focus').evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'evidence-request-link');
   assert.equal(await page.locator(':focus').getAttribute('href'),evidence+'#pedido-titulo');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   console.log(lang+' '+width+'px: hypothetical extension request keeps original overdue row; native fragment and keyboard links');
   assert.deepEqual(unexpected,[]);
   console.log(lang+' '+width+'px: five fixed outcomes, Space, focus, localized repository label, keyboard focus, Directory and public Network home OK');
   await page.close();
  }
 }finally{await browser.close();}
}
test().catch(e=>{console.error(e);process.exitCode=1;});
