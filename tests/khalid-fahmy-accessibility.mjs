import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize } from 'node:path';

const root=process.cwd();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  try{
    let rel=decodeURIComponent((req.url||'/').split('?')[0]);
    if(rel==='/'||rel==='/khalid-fahmy-library') rel='/khalid-fahmy-library/index.html';
    let file=join(root,normalize(rel.split('/').filter(Boolean).join('/')));
    const info=await stat(file).catch(()=>null);
    if(info?.isDirectory()) file=join(file,'index.html');
    const data=await readFile(file);
    if(res.headersSent) return;
    res.writeHead(200,{'content-type':mime[file.slice(file.lastIndexOf('.'))]||'application/octet-stream'});
    res.end(data);
  }catch{
    if(!res.headersSent){res.writeHead(404);res.end('not found')}
  }
});
await new Promise(resolve=>server.listen(4175,'127.0.0.1',resolve));
const browser=await chromium.launch({headless:true});
try{
  const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await nojs.goto('http://127.0.0.1:4175/khalid-fahmy-library/',{waitUntil:'domcontentloaded'});
  if(!(await nojs.locator('.kf-noscript').isVisible())) throw new Error('لا تظهر رسالة بديل JavaScript');
  await nojs.close();
  for(const viewport of [{width:320,height:800},{width:390,height:844},{width:768,height:900},{width:1366,height:820}]){
    const page=await browser.newPage({viewport});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:4175/khalid-fahmy-library/',{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(1200);
    if(!(await page.locator('#root[role="main"]').count())) throw new Error('حاوية المحتوى غير دلالية');
    if((await page.locator('body').evaluate(el=>el.scrollWidth))>viewport.width+1) throw new Error('تجاوز أفقي عند '+viewport.width);
    await page.locator('.kf-skip-link').focus();
    if(!(await page.locator('.kf-skip-link').evaluate(el=>document.activeElement===el))) throw new Error('رابط التخطي لا يأخذ التركيز');
    if(errors.length) throw new Error(errors.join('; '));
    await page.close();
  }
  await browser.close();server.close();
  console.log('PASS: no-script fallback, semantic main, skip-link focus, four viewports');
}catch(error){await browser.close();server.close();throw error}
