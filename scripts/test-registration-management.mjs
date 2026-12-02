import QRCode from "qrcode";
import {createHmac} from "node:crypto";
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {chromium,expect} from '@playwright/test';
import {conceptPositions} from '../lib/booths/types.ts';
const key='workspace-test-key',id='11111111-1111-4111-8111-111111111111';let active=true,locked=false;
const user={id,email:'admin@example.test',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{},created_at:new Date().toISOString()};
const jwt=()=>`${Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify({sub:id,aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')}.test`;
const games=['craft','print','rhythm','place','postcard'].map(game=>({game,is_open:true}));
let redeemed=false;const attendee={id:'22222222-2222-4222-8222-222222222222',reference:'GCD2026-ABCDEF123456',full_name:'Test Guest',birth_date:'2000-01-01',phone:'+84912345678',email:'guest@example.test',facebook_url:'https://facebook.com/test.guest',is_jci:false,chapter:'',created_at:'2026-11-30T00:00:00Z',checked_in_at:null,email_status:'pending',deleted_at:null};
const passport=()=>({card_code:'a'.repeat(64),settings:{collecting_open:true,redeeming_open:true,minimum_stamps:1,reward_label:'Gift'},count:2,redemption:redeemed?{redeemed_at:'2026-11-29T12:00:00Z',reward_label:'Gift'}:null,stations:[]});
const json=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json',...headers});res.end(JSON.stringify(data));};
const backend=createServer(async(req,res)=>{const url=new URL(req.url,'http://localhost'),chunks=[];for await(const c of req)chunks.push(c);const body=chunks.length?JSON.parse(Buffer.concat(chunks)):{};
 if(url.pathname==='/auth/v1/token')return json(res,200,{access_token:jwt(),refresh_token:'test',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user});
 if(url.pathname==='/auth/v1/user')return json(res,200,user);
 if(url.pathname==='/auth/v1/logout'){res.writeHead(204);return res.end();}
 if(req.headers.apikey!==key)return json(res,403,{message:'Service role required'});
 if(url.pathname.endsWith('/booth_admins'))return json(res,200,active?[{user_id:id,role:"admin"}]:[]);
 if(url.pathname.endsWith('/game_players')){assert.equal(url.searchParams.get('select'),'passport_code');const prefix=url.searchParams.get('id')||'';const rows=prefix.includes('ffffffff')?[{passport_code:'a'.repeat(64)},{passport_code:'b'.repeat(64)}]:prefix.includes('abcd1234')?[{passport_code:'a'.repeat(64)}]:[];return json(res,200,rows);}
 if(url.pathname.endsWith('/event_passport_lookup')){assert.equal(body.p_card,'a'.repeat(64));return json(res,200,{player:{id:'abcd1234-1111-4111-8111-111111111111',display_name:'Test Player'},passport:passport()});}
 if(url.pathname.endsWith('/event_passport_redeem')){assert.equal(body.p_card,'a'.repeat(64));redeemed=true;return json(res,200,{reused:false});}
 if(url.pathname.endsWith('/booth_consume_rate_limit'))return json(res,200,true);
 if(url.pathname.endsWith('/booth_public_map'))return json(res,200,conceptPositions().map(p=>({...p,is_locked:p.id===1&&locked})));
 if(url.pathname.endsWith('/set_booth_position_lock')){locked=body.p_locked;return json(res,200,{id:body.p_position_id,is_locked:locked});}
 if(url.pathname.endsWith('/booth_proposals'))return json(res,200,[],{'Content-Range':'0-0/0'});
 if(url.pathname.endsWith('/event_registrations')){if(req.method==='PATCH'){if(attendee.deleted_at || (url.searchParams.get('checked_in_at')==='is.null' && attendee.checked_in_at))return json(res,200,null);Object.assign(attendee,body);return json(res,200,attendee);}if(req.headers.accept?.includes('vnd.pgrst.object'))return json(res,200,attendee.deleted_at?null:attendee);return json(res,200,attendee.deleted_at?[]:[attendee],{'Content-Range':attendee.deleted_at?'0-0/0':'0-0/1'});}
 if(url.pathname.endsWith('/booth_vouchers'))return json(res,200,[]);
 if(url.pathname.endsWith('/game_availability')){if(req.method==='PATCH'){const game=games.find(g=>'eq.'+g.game===url.searchParams.get('game'));Object.assign(game,body);return json(res,200,{game:game.game});}return json(res,200,games);}
 if(url.pathname.endsWith('/event_passport_admin_state'))return json(res,200,{settings:{collecting_open:false,redeeming_open:false,minimum_stamps:null,reward_label:'Gift'},stations:[],total_stamps:0,total_players:0,total_redemptions:0});
 return json(res,404,{message:'Unexpected mock endpoint'});
});
await new Promise(r=>backend.listen(0,'127.0.0.1',r));const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));const origin=`http://127.0.0.1:${port}`;
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p',String(port)],{windowsHide:true,env:{...process.env,SUPABASE_URL:`http://127.0.0.1:${backend.address().port}`,SUPABASE_PUBLISHABLE_KEY:'test-publishable',SUPABASE_SERVICE_ROLE_KEY:key,BOOTH_RATE_LIMIT_SECRET:'workspace-test-secret',APP_ORIGIN:origin,RESEND_API_KEY:"",REGISTRATION_EMAIL_FROM:"",RESEND_WEBHOOK_SECRET:"whsec_"+Buffer.from("webhook-test-secret").toString("base64")}});let logs='',browser;child.stdout.on('data',v=>logs+=v);child.stderr.on('data',v=>logs+=v);
try{let ready=false;for(let i=0;i<80;i++){try{if((await fetch(origin+'/admin/login')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}assert(ready,logs);browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/api/booths/admin/login',async route=>{await new Promise(r=>setTimeout(r,800));await route.continue();});await page.route('**/api/registrations/admin?*',async route=>{await new Promise(r=>setTimeout(r,800));await route.continue();});
 const qrImage=await QRCode.toDataURL(attendee.reference,{width:420,margin:4});
 await page.addInitScript(({qrImage})=>{navigator.mediaDevices.getUserMedia=async()=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=640;const context=canvas.getContext('2d');const img=new Image();img.src=qrImage;await img.decode();const draw=()=>{context.fillStyle='white';context.fillRect(0,0,640,640);context.drawImage(img,110,110,420,420);};draw();const timer=setInterval(draw,100);const stream=canvas.captureStream(10);stream.getTracks().forEach(track=>track.addEventListener('ended',()=>clearInterval(timer)));return stream;};},{qrImage});
 await page.goto(origin+'/en/admin/booths');await expect(page).toHaveURL(/\/en\/admin\/login\?next=/);await expect(page.locator('.site-header')).toHaveCount(0);assert.equal((await page.request.get(origin+'/api/registrations/admin')).status(),401);
 await page.locator('[name=email]').fill(user.email);await page.locator('[name=password]').fill('test-password-123');await page.locator('.admin-login button').click();await expect(page.locator('.admin-login button')).toHaveAttribute('aria-busy','true');assert(await page.locator('.admin-login button').evaluate(el=>getComputedStyle(el,'::before').animationName==='feedback-spin'));await expect(page).toHaveURL(origin+'/en/admin/booths');await expect(page.locator('.booth-admin-panel')).toBeVisible();await expect(page.locator('.admin-position-list button')).toHaveCount(40);await expect(page.locator('form[aria-label="Guest"]')).toHaveCount(0);

 await page.goto(origin+'/en/admin/attendees');await expect(page.locator('.registration-results-toolbar strong')).toHaveText('1 registrations');
 let reminderBatches=0;
 await page.route('**/api/registrations/admin/remind-all',async route=>{
  const body=route.request().postDataJSON();assert(body.before);reminderBatches++;
  await route.fulfill({json:reminderBatches===1?{sent:10,failed:0,cursor:attendee.id,done:false}:{sent:1,failed:0,done:true}});
 });
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Remind all attendees',exact:true}).click();
 await expect(page.locator('.attendee-remind-all [role=status]')).toHaveText('Sent: 11 · Unsent: 0');assert.equal(reminderBatches,2);
 await expect(page.getByRole('button',{name:'Remind all attendees',exact:true})).toBeEnabled();
 const assertCentered=async locator=>{const box=await locator.boundingBox(),viewport=page.viewportSize();assert(box);assert(Math.abs(box.x+box.width/2-viewport.width/2)<2,'Dialog horizontal center');assert(Math.abs(box.y+box.height/2-viewport.height/2)<2,'Dialog vertical center');};
 const row=page.locator('.registration-table tbody tr').first();
 await row.getByRole('button',{name:'Edit',exact:true}).click();await assertCentered(page.locator('.attendee-edit[open]'));await page.locator('.attendee-edit[open] [name=full_name]').fill('Updated Guest');await page.locator('.attendee-edit[open]').getByRole('button',{name:'Save',exact:true}).click();await expect(row).toContainText('Updated Guest');
 await page.locator('.attendee-code-form .passport-scanner-toggle').click();
 await expect(page.locator('.attendee-checkin-result[open]')).toBeVisible({timeout:20000});assert.equal(attendee.checked_in_at,null);await expect(page.locator('.attendee-checkin-result[open] h2')).toHaveText('Confirm guest information');await page.locator('.attendee-checkin-result[open]').getByRole('button',{name:'Confirm check-in',exact:true}).click();await expect(page.locator('.attendee-checkin-result[open] h2')).toHaveText('Check-in successful');await assertCentered(page.locator('.attendee-checkin-result[open]'));await page.setViewportSize({width:390,height:844});await assertCentered(page.locator('.attendee-checkin-result[open]'));await page.setViewportSize({width:1440,height:1000});await expect(page.locator('.attendee-checkin-result[open]')).toContainText('Updated Guest');await expect(page.locator('.attendee-checkin-result[open]')).toContainText(attendee.reference);await expect(row.getByRole('button',{name:'Check-in',exact:true})).toHaveCount(0);await page.locator('.attendee-checkin-result[open] button').click();
 const firstCheckin=attendee.checked_in_at;
 await page.locator('.attendee-code-form .passport-scanner-toggle').click();await expect(page.locator('.attendee-checkin-result[open] h2')).toHaveText('Already checked in',{timeout:20000});await expect(page.locator('.attendee-checkin-result[open]')).toContainText(attendee.reference);assert.equal(attendee.checked_in_at,firstCheckin);await page.locator('.attendee-checkin-result[open] button').click();
 const manage=payload=>page.request.post(origin+'/api/registrations/admin/manage',{headers:{Origin:origin},data:payload});
 assert.equal((await (await manage({action:'checkin',reference:attendee.reference})).json()).reused,true);
 assert.equal((await manage({action:'checkin',reference:'invalid'})).status(),400);
 assert.equal((await manage({action:'email',id:attendee.id})).status(),503);page.once('dialog',dialog=>dialog.accept());await row.getByRole('button',{name:'Send reminder',exact:true}).click();await expect(page.locator('.site-toast[data-tone=error]').last()).toBeVisible();assert.equal((await manage({action:'reminder',id:attendee.id})).status(),503);
 assert.equal((await page.request.post(origin+'/api/registrations/admin/manage',{headers:{Origin:'https://evil.example'},data:{action:'delete',id:attendee.id}})).status(),403);
 const event=JSON.stringify({type:'email.delivered',data:{email_id:'test-email'}}),timestamp=String(Math.floor(Date.now()/1000)),eventId='test-webhook';
 const signature=createHmac('sha256','webhook-test-secret').update(eventId+'.'+timestamp+'.'+event).digest('base64');
 assert.equal((await page.request.post(origin+'/api/registrations/email-webhook',{data:event,headers:{'svix-id':eventId,'svix-timestamp':timestamp,'svix-signature':'v1,invalid'}})).status(),401);
 assert.equal((await page.request.post(origin+'/api/registrations/email-webhook',{data:event,headers:{'svix-id':eventId,'svix-timestamp':timestamp,'svix-signature':'v1,'+signature}})).status(),204);
 assert.equal(attendee.email_status,'delivered');
 page.once('dialog',dialog=>dialog.accept());await row.getByRole('button',{name:'Delete',exact:true}).click();await expect(page.locator('.registration-results-toolbar strong')).toHaveText('0 registrations');
 assert.equal((await manage({action:'checkin',reference:attendee.reference})).status(),404);
 await page.goto(origin+'/en');await expect(page.locator('.cloud-intro')).toHaveCount(0,{timeout:15000});for(const logo of await page.locator('.sponsor-tier-logo img').all()){await logo.scrollIntoViewIfNeeded();await logo.evaluate(img=>img.decode());}await expect(page.locator('.sponsor-tier')).toHaveCount(4);await expect(page.locator('.sponsor-tier-logo')).toHaveCount(6);await expect(page.locator('.sponsor-tiers')).not.toContainText('LDir');
 await page.setViewportSize({width:390,height:844});await page.locator('.sponsor-tiers').screenshot({path:'test-results/sponsor-tiers-mobile.png'});assert(await page.locator('.sponsor-tiers').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
 active=false;assert.equal((await manage({action:'delete',id:attendee.id})).status(),403);assert.deepEqual(errors,[]);console.log('PASS: admin edit, check-in by code, duplicate check-in, invalid code, disabled email, CSRF, soft delete, revoked admin and sponsor tiers on mobile.');
}catch(e){console.error(logs.slice(-1200));throw e;}finally{if(browser)await browser.close();child.kill();backend.close();}
