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
let redeemed=false;
const passport=()=>({event_checked_in:true,card_code:'a'.repeat(64),settings:{collecting_open:true,redeeming_open:true,minimum_stamps:1,reward_label:'Gift'},count:2,redemption:redeemed?{redeemed_at:'2026-11-29T12:00:00Z',reward_label:'Gift'}:null,stations:[]});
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
 if(url.pathname.endsWith('/event_registrations'))return json(res,200,[],{'Content-Range':'0-0/0'});
 if(url.pathname.endsWith('/booth_vouchers'))return json(res,200,[]);
 if(url.pathname.endsWith('/game_availability')){if(req.method==='PATCH'){const game=games.find(g=>'eq.'+g.game===url.searchParams.get('game'));Object.assign(game,body);return json(res,200,{game:game.game});}return json(res,200,games);}
 if(url.pathname.endsWith('/event_passport_stations'))return json(res,200,{qr_token:'c'.repeat(64)});
 if(url.pathname.endsWith('/event_passport_admin_state'))return json(res,200,{settings:{collecting_open:false,redeeming_open:false,minimum_stamps:null,reward_label:'Gift'},stations:[{id:1,code:'TM01',name:'Test booth',zone:'Commercial',enabled:true,active:true,qr_token:'c'.repeat(64),visits:0,title:null},{id:2,code:'TM02',name:'Disabled booth',zone:'Commercial',enabled:false,active:true,qr_token:'d'.repeat(64),visits:0,title:null}],total_stamps:0,total_players:0,total_redemptions:0});
 return json(res,404,{message:'Unexpected mock endpoint'});
});
await new Promise(r=>backend.listen(0,'127.0.0.1',r));const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));const origin=`http://127.0.0.1:${port}`;
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p',String(port)],{windowsHide:true,env:{...process.env,SUPABASE_URL:`http://127.0.0.1:${backend.address().port}`,SUPABASE_PUBLISHABLE_KEY:'test-publishable',SUPABASE_SERVICE_ROLE_KEY:key,BOOTH_RATE_LIMIT_SECRET:'workspace-test-secret',APP_ORIGIN:origin}});let logs='',browser;child.stdout.on('data',v=>logs+=v);child.stderr.on('data',v=>logs+=v);
try{let ready=false;for(let i=0;i<80;i++){try{if((await fetch(origin+'/admin/login')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}assert(ready,logs);browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/api/booths/admin/login',async route=>{await new Promise(r=>setTimeout(r,800));await route.continue();});await page.route('**/api/registrations/admin?*',async route=>{await new Promise(r=>setTimeout(r,800));await route.continue();});
 await page.goto(origin+'/en/admin/booths');await expect(page).toHaveURL(/\/en\/admin\/login\?next=/);await expect(page.locator('.site-header')).toHaveCount(0);assert.equal((await page.request.get(origin+'/api/registrations/admin')).status(),401);assert.equal((await page.request.get(origin+'/api/game/passport/admin/qr-word')).status(),401);
 await page.locator('[name=email]').fill(user.email);await page.locator('[name=password]').fill('test-password-123');await page.locator('.admin-login button').click();await expect(page.locator('.admin-login button')).toHaveAttribute('aria-busy','true');assert(await page.locator('.admin-login button').evaluate(el=>getComputedStyle(el,'::before').animationName==='feedback-spin'));await expect(page).toHaveURL(origin+'/en/admin/booths');await expect(page.locator('.booth-admin-panel')).toBeVisible();await expect(page.locator('.admin-position-list button')).toHaveCount(40);await expect(page.locator('form[aria-label="Guest"]')).toHaveCount(0);
 await page.locator('.booth-position-lock button').click();await expect.poll(()=>locked).toBe(true);await expect(page.locator(".site-toast[data-tone=success]").last()).toBeVisible();await page.locator(".site-toast button").last().click();
 await page.locator('.admin-sidebar nav').getByRole('link',{name:'Attendees',exact:true}).click();await expect(page.locator('.loading-skeleton-table')).toBeVisible();mkdirSync('test-results',{recursive:true});await page.locator('.registration-admin').screenshot({path:'test-results/loading-attendees.png'});await expect(page.locator('.registration-results-toolbar strong')).toHaveText('0 registrations');
 await page.locator('.admin-sidebar nav').getByRole('link',{name:'Online games',exact:true}).click();await expect(page.locator('.passport-admin > section:first-of-type button')).toHaveCount(6);await page.locator('.passport-admin > section:first-of-type button').first().click();await expect.poll(()=>games[0].is_open).toBe(false);await expect(page.locator(".site-toast[data-tone=success]").last()).toBeVisible();
 await page.locator('.admin-sidebar nav').getByRole('link',{name:'Heritage passport',exact:true}).click();await expect(page.locator('.passport-admin-stats')).toBeVisible();
 const wordDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Tải Word QR đang bật',exact:true}).click();const word=await wordDownload;assert(word.suggestedFilename().endsWith('.docx'));assert.equal(await word.failure(),null);
 const png=await page.request.get(origin+'/api/game/passport/admin/qr/1?format=png&download');assert.equal(png.status(),200);assert.equal(png.headers()['content-type'],'image/png');assert((await png.body()).subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));

 await page.locator('.passport-inspect input').fill('ABCD1234');await page.locator('.passport-inspect button').click();await expect(page.locator('.passport-lookup h3')).toHaveText('Test Player');
 await page.locator('.passport-lookup>button').click();await page.locator('.passport-confirm button').first().click();await expect.poll(()=>redeemed).toBe(true);
 assert.equal((await page.request.post(origin+'/api/game/passport/admin',{headers:{Origin:origin},data:{action:'lookup',card:'ffffffff'}})).status(),409);
 assert.equal((await page.request.post(origin+'/api/game/passport/admin',{headers:{Origin:origin},data:{action:'lookup',card:'99999999'}})).status(),404);
 await page.locator('.passport-lookup-options button').first().click();await page.locator('.passport-admin-scan .passport-scanner-toggle').click();await expect(page.locator('.passport-admin-scan .passport-scanner-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.passport-admin-scan .passport-scanner-dialog')).not.toBeVisible();
 await page.goto(origin+'/en/game/admin#card='+'a'.repeat(64));await expect(page).toHaveURL(origin+'/en/admin/passport#card='+'a'.repeat(64));
 await page.goto(origin+'/en/admin');await expect(page.locator('.admin-overview-list>a')).toHaveCount(4);mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/admin-workspace-desktop.png'});
 await page.setViewportSize({width:390,height:844});await page.locator('.admin-menu').click();await expect(page.locator('.admin-sidebar')).toHaveClass(/is-open/);await page.locator('.admin-sidebar nav').getByRole('link',{name:'Booths',exact:true}).click();await expect(page.locator('.booth-admin-panel')).toBeVisible();await expect(page.locator('.admin-sidebar')).toBeHidden();await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'test-results/admin-workspace-mobile.png'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.goto(origin+'/booths');await expect(page.locator('.booth-form-card')).toBeVisible();await expect(page.locator('.booth-admin-panel')).toHaveCount(0);
 active=false;assert.equal((await page.request.get(origin+'/api/registrations/admin')).status(),403);assert.deepEqual(errors,[]);console.log('PASS: admin login, sidebar navigation, booth locking, attendees, game switching, passport, legacy QR redirects, mobile layout, guest separation and API role enforcement.');
}catch(e){console.error(logs.slice(-1200));throw e;}finally{if(browser)await browser.close();child.kill();backend.close();}
