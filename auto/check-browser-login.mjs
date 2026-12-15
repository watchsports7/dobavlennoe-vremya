// Credentials are received only through stdin; never print requests or cookies.
import fs from 'node:fs';
import {chromium} from 'playwright';
const password=fs.readFileSync(0,'utf8');
let browser;
try {
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({serviceWorkers:'block'});
 const page=await context.newPage();
 await page.goto('https://90plus.ru/login.html?v=browser-check',{waitUntil:'domcontentloaded'});
 await page.locator('#login-user').fill('admin');
 await page.locator('#login-password').fill(password);
 const pending=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/login'&&r.request().method()==='POST');
 await page.locator('#login-submit').click();
 const response=await pending;
 let submitted;try{submitted=response.request().postDataJSON();}catch{}
 console.log('FORM_USERNAME_UNCHANGED:',submitted?.username==='admin');
 console.log('FORM_PASSWORD_UNCHANGED:',submitted?.password===password);
 console.log('BROWSER_LOGIN_HTTP:',response.status());
 const cookies=await context.cookies('https://90plus.ru');
 console.log('BROWSER_SESSION_COOKIE:',cookies.some(c=>c.name==='f90_admin'));
 const admin=await context.request.get('https://90plus.ru/admin/',{maxRedirects:0});
 console.log('BROWSER_ADMIN_HTTP:',admin.status());
 if(response.status()!==200){
  const direct=await context.request.post('https://90plus.ru/api/login',{headers:{'x-admin':'1',Origin:'https://90plus.ru'},data:{username:'admin',password}});
  console.log('BROWSER_DIRECT_HTTP:',direct.status());
 }
}catch{
 console.log('BROWSER_CHECK_FAILED: browser launch or page check failed; no credentials printed.');
 process.exitCode=1;
}finally{await browser?.close();}
