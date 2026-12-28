import { readFileSync, writeFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('./locales.json', import.meta.url),'utf8'));
const site='https://ziontechgroup.com';
const base=site+'/contract-obligation-tracker/';
const repo='https://github.com/Zion-support/contract-obligation-tracker';
const networkRepo='https://github.com/Zion-support/zion-app-network';
const showcase='https://zion-support.github.io/apps/';
const legacy='https://zion-support.github.io/';
const route=m=>m.route?'index-'+m.route+'.html':'';
const esc=s=>s.replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const statusIndex=[0,1,2,1,0];
const days=[6,41,-3,18,9];
const states=['working','on-track','escalated'];
const css='body{margin:auto;max-width:880px;padding:20px;font:16px/1.6 system-ui,sans-serif;color:#102040;overflow-wrap:anywhere}a{color:#154891}a:focus-visible,button:focus-visible{outline:3px solid #154891;outline-offset:4px}nav{display:flex;flex-wrap:wrap;gap:8px 18px;margin:12px 0}nav [aria-current]{font-weight:700}section{margin:24px 0}.sample{background:#f4f7fc;border:1px solid #7e90af;border-radius:12px;padding:14px}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{text-align:left;padding:.5rem;border-bottom:1px solid #afbad0}th:first-child{width:44%}button{border:1px solid #114886;border-radius:6px;color:#fff;background:#17538f;padding:.55rem 1rem;font:inherit}footer{border-top:1px solid #afbad0;padding-top:12px}';
function render(lang,l){
 const [title,summary,example,explain,button,ann,obligation,due,status,tasks,dates,labels,nav,dir,discovery,related,show,hubLabel,all,master]=l.copy;
 const links=Object.entries(data).map(([k,v])=>'<link rel="alternate" hreflang="'+k+'" href="'+base+route(v)+'">');
 const languages=Object.entries(data).map(([k,v])=>'<a href="./'+route(v)+'" hreflang="'+k+'" lang="'+k+'"'+(k===lang?' aria-current="page"':'')+'>'+esc(v.language)+'</a>');
 const networkHome=site+'/zion-app-network/'+(lang==='en'?'':'home-'+l.directory+'.html');
 const rows=tasks.map((task,i)=>'<tr data-days="'+days[i]+'" data-state="'+states[statusIndex[i]]+'"><td>'+esc(task)+'</td><td>'+esc(dates[i])+'</td><td>'+esc(labels[statusIndex[i]])+'</td></tr>');
 return ['<!doctype html>','<html lang="'+lang+'">','<head>','<meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<title>'+esc(title)+' | Zion Tech Group</title>','<meta name="description" content="'+esc(summary)+'">','<link rel="canonical" href="'+base+route(l)+'">',...links,'<link rel="alternate" hreflang="x-default" href="'+base+'">','<style>'+css+'</style>','<script src="./assets/sample.js" defer></script>','</head>','<body>',
  '<header><a href="'+site+'">Zion Tech Group</a><h1>'+esc(title)+'</h1><p>'+esc(summary)+'</p>',
  '<nav aria-label="'+esc(nav)+'">'+languages.join('')+'</nav>',
  '<p><a href="'+showcase+'">'+esc(show)+'</a> · <a href="'+networkHome+'" hreflang="'+lang+'">'+esc(hubLabel)+'</a> · <a href="'+repo+'">GitHub</a></p></header>',
  '<main><section class="sample" aria-labelledby="obligation-example">','<h2 id="obligation-example" tabindex="-1">'+esc(example)+'</h2>',
  '<p>'+esc(explain)+'</p>','<p id="relative-date-note">'+esc(l.relativeNote)+'</p>','<button id="review-sample" type="button" hidden data-success="'+esc(ann)+'">'+esc(button)+'</button>','<p id="sample-status" role="status" aria-live="polite"></p>',
  '<table aria-labelledby="obligation-example"><thead><tr><th scope="col">'+esc(obligation)+'</th><th scope="col">'+esc(due)+'</th><th scope="col">'+esc(status)+'</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>','</section>',
  '<section aria-labelledby="extension-example">','<h2 id="extension-example" tabindex="-1">'+esc(l.extensionTitle)+'</h2>',
  '<p data-extension-context>'+esc(l.extensionContext)+'</p>','<p data-extension-decision>'+esc(l.extensionDecision)+'</p>','<p data-extension-limit>'+esc(l.extensionLimit)+'</p>','</section>',
  '<p><a id="directory-return" href="'+site+'/zion-app-network/directory-'+l.directory+'.html" hreflang="'+lang+'">'+esc(dir)+'</a></p>',
  '<p><a id="evidence-request-link" href="'+site+'/zion-app-network/field-documentation-readiness'+(l.route?'-'+l.route:'')+'.html#pedido-titulo" hreflang="'+lang+'">'+esc(l.evidenceLink)+'</a></p>',
  '<section><h2>'+esc(related)+'</h2><ul><li><a href="'+legacy+'contract-renewal-radar/" lang="en">Contract Renewal Radar</a></li><li><a href="'+legacy+'contract-clause-reviewer/" lang="en">Contract Clause Reviewer</a></li><li><a href="'+legacy+'proposal-builder-ai/" lang="en">Proposal Builder AI</a></li><li><a href="'+showcase+'">'+esc(all)+'</a></li></ul><p><a id="discovery" href="'+site+(lang==='pt-BR'?'':'/'+lang)+'/discovery/#dq" lang="'+lang+'" hreflang="'+lang+'" aria-describedby="discovery-note">'+esc(discovery)+'</a></p><p id="discovery-note">'+esc(l.discoveryNote)+'</p></section></main>',
  '<footer><a href="'+site+'">Zion Tech Group</a> · <a href="'+networkRepo+'">'+esc(master)+'</a></footer>','</body>','</html>',''].join('\n');
}
for(const [lang,l] of Object.entries(data)){
 const url=new URL('../'+(route(l)||'index.html'),import.meta.url);
 const s=render(lang,l);
 if(process.argv.includes('--check')){if(readFileSync(url,'utf8')!==s)throw Error('Generated page is stale: '+url.pathname);}else writeFileSync(url,s);
}
