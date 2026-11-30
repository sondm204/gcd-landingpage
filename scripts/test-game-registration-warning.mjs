// Real Next.js HTTP/UI against an isolated fake Supabase transport; SQL invariants run separately on PostgreSQL.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium,expect } from '@playwright/test';
import { shuffledOrders, products } from '../app/game/craft-shop/engine.ts';
import { notes } from '../app/game/rhythm/engine.ts';
import { places, roundOrder } from '../app/game/place/engine.ts';
const players=[], sessions=[], attempts=[], letters=[];let registered=false;
const adminId='11111111-1111-4111-8111-111111111111';
const settings={collecting_open:false,redeeming_open:false,minimum_stamps:null,reward_label:'Event gift'};
const stations=[1,2,3].map(id=>({booth_id:id,code:`TM0${id}`,name:`Heritage Booth ${id}`,zone:'Gian thương mại',enabled:true,active:true,title:null,qr_token:(String(id).repeat(64))}));
const stamps=[],redemptions=[];
const passport=p=>({card_code:p.passport_code,settings:{...settings},count:stamps.filter(s=>s.player_id===p.id).length,redemption:redemptions.find(r=>r.player_id===p.id)??null,stations:stations.filter(s=>s.enabled||stamps.some(st=>st.booth_id===s.booth_id&&st.player_id===p.id)).map(s=>({id:s.booth_id,code:s.code,name:s.title||s.name,zone:s.zone,active:s.enabled&&s.active,received_at:stamps.find(st=>st.booth_id===s.booth_id&&st.player_id===p.id)?.received_at??null}))});
const key='game-integration-server-only-key';
let loseLetterResponse=true;
const json=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(body));};
const error=(res,message,code='P0001')=>json(res,400,{message,code});
const backend=createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    const chunks=[];for await(const chunk of req)chunks.push(chunk);
    const body=chunks.length?JSON.parse(Buffer.concat(chunks).toString()):{};
    const admin={id:adminId,email:'admin@example.test',role:'authenticated',aud:'authenticated',app_metadata:{},user_metadata:{},created_at:new Date().toISOString()};
    if(url.pathname==='/auth/v1/token')return json(res,200,{access_token:`${Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify({sub:adminId,aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')}.test`,refresh_token:'test-refresh',expires_in:3600,token_type:'bearer',user:admin});
    if(url.pathname==='/auth/v1/user')return req.headers.authorization?.includes('.test')?json(res,200,admin):json(res,401,{message:'No admin'});
    if(req.headers.apikey!==key)return json(res,403,{message:'Service role required'});
    const fn=url.pathname.replace('/rest/v1/rpc/','');
    if(fn==='booth_consume_rate_limit')return json(res,200,true);
    if(fn==='game_registration_status')return json(res,200,{registered,checked_in:false});
    if(fn==='game_open_session'){
      let player=players.find(p=>p.phone===body.p_phone);
      if(!player){if(!body.p_name)return error(res,'NAME_REQUIRED');if(players.some(p=>p.name_key===body.p_name_key))return error(res,'duplicate name','23505');player={id:randomUUID(),phone:body.p_phone,name_key:body.p_name_key,display_name:body.p_name,passport_code:randomUUID().replaceAll('-','')+randomUUID().replaceAll('-','')};players.push(player);}
      sessions.push({token_hash:body.p_token_hash,player_id:player.id,expires_at:new Date(Date.now()+86400000).toISOString()});
      return json(res,200,{id:player.id,display_name:player.display_name});
    }
    if(fn==='game_start_attempt'){
      const previous=attempts.find(a=>a.player_id===body.p_player&&a.request_key===body.p_request_key);
      if(previous)return json(res,200,previous);
      const used=attempts.filter(a=>a.player_id===body.p_player&&a.game===body.p_game);
      if(used.length>=3)return error(res,'ATTEMPT_LIMIT');
      used.filter(a=>a.status==='started').forEach(a=>{a.status='abandoned';});
      const attempt={id:randomUUID(),player_id:body.p_player,game:body.p_game,mode:body.p_mode,request_key:body.p_request_key,seed:body.p_seed,attempt_number:used.length+1,status:'started',score:null,started_at:new Date().toISOString()};
      attempts.push(attempt);return json(res,200,attempt);
    }
    if(fn==='game_finish_attempt'){
      const a=attempts.find(a=>a.id===body.p_attempt&&a.player_id===body.p_player);
      if(!a)return error(res,'ATTEMPT_NOT_FOUND');
      if(a.status==='completed')return a.result_digest===body.p_digest?json(res,200,a):error(res,'RESULT_CONFLICT');
      if(a.status!=='started')return error(res,'ATTEMPT_CLOSED');
      Object.assign(a,{status:'completed',score:body.p_score,result_digest:body.p_digest,result:body.p_result});
      if(a.game==='postcard'){
        letters.push({attempt_id:a.id,player_id:a.player_id,...body.p_result});
        if(loseLetterResponse){loseLetterResponse=false;return json(res,503,{message:'Simulated lost commit response'});}
      }
      return json(res,200,a);
    }
    if(fn==='game_leaderboard'){
      const totals=players.map(p=>{
        const best={};for(const a of attempts.filter(a=>a.player_id===p.id&&a.status==='completed'))best[a.game]=Math.max(best[a.game]??0,a.score);
        return {player_id:p.id,display_name:p.display_name,best_scores:best,score:body.p_game?best[body.p_game]:Object.values(best).reduce((a,b)=>a+b,0)};
      }).filter(p=>p.score!==undefined&&Object.keys(p.best_scores).length).sort((a,b)=>b.score-a.score||a.display_name.localeCompare(b.display_name));
      const rows=totals.map(p=>({...p,rank:totals.findIndex(r=>r.score===p.score)+1,total_rows:totals.length}));
      return json(res,200,rows.slice(body.p_offset,body.p_offset+50));
    }
    if(fn.startsWith('event_passport_')){
      if(!['event_passport_state','event_passport_claim'].includes(fn)&&body.p_admin!==adminId)return error(res,'NOT_ADMIN');
      if(fn==='event_passport_state')return json(res,200,passport(players.find(p=>p.id===body.p_player)));
      if(fn==='event_passport_admin_state')return json(res,200,{settings,stations:stations.map(s=>({...s,id:s.booth_id,name:s.title||s.name,visits:stamps.filter(st=>st.booth_id===s.booth_id).length})),total_stamps:stamps.length,total_players:new Set(stamps.map(s=>s.player_id)).size,total_redemptions:redemptions.length});
      if(fn==='event_passport_claim'){
        const station=stations.find(s=>s.qr_token===body.p_token);if(!station)return error(res,'QR_INVALID');
        const existing=stamps.find(s=>s.player_id===body.p_player&&s.booth_id===station.booth_id);if(existing)return json(res,200,{reused:true,station_id:station.booth_id,received_at:existing.received_at});
        if(!settings.collecting_open)return error(res,'COLLECTION_CLOSED');if(!station.enabled)return error(res,'STATION_DISABLED');
        const stamp={player_id:body.p_player,booth_id:station.booth_id,received_at:new Date().toISOString()};stamps.push(stamp);return json(res,200,{reused:false,station_id:station.booth_id,received_at:stamp.received_at});
      }
      if(fn==='event_passport_configure'){Object.assign(settings,{collecting_open:body.p_collecting,redeeming_open:body.p_redeeming,minimum_stamps:body.p_minimum,reward_label:body.p_reward});return json(res,200,null);}
      if(fn==='event_passport_station_update'){const s=stations.find(s=>s.booth_id===body.p_id);s.enabled=body.p_enabled;s.title=body.p_title;if(body.p_rotate)s.qr_token=randomUUID().replaceAll('-','')+randomUUID().replaceAll('-','');return json(res,200,null);}
      if(fn==='event_passport_sync')return json(res,200,null);
      const player=players.find(p=>p.passport_code===body.p_card);if(!player)return error(res,'PASSPORT_NOT_FOUND');
      if(fn==='event_passport_lookup')return json(res,200,{player:{id:player.id,display_name:player.display_name},passport:passport(player)});
      if(fn==='event_passport_redeem'){
        const previous=redemptions.find(r=>r.player_id===player.id);if(previous)return json(res,200,{reused:true,redemption:previous});
        if(!settings.redeeming_open||settings.minimum_stamps===null)return error(res,'REDEMPTION_CLOSED');
        const count=passport(player).count;if(count<settings.minimum_stamps)return error(res,'NOT_ENOUGH_STAMPS');
        const redemption={player_id:player.id,stamp_count:count,reward_label:settings.reward_label,redeemed_at:new Date().toISOString()};redemptions.push(redemption);return json(res,200,{reused:false,redemption});
      }
    }
    const table=url.pathname.replace('/rest/v1/','');
    const source={game_availability:['craft','print','rhythm','place','postcard'].map(game=>({game,is_open:true})),event_registrations:[],game_players:players,game_sessions:sessions,game_attempts:attempts,event_passport_stations:stations,booth_admins:[{user_id:adminId,active:true,role:"admin"}]}[table];
    if(source){
      const matches=row=>[...url.searchParams].every(([field,value])=>['select','limit','order'].includes(field)||value.startsWith('eq.')&&String(row[field])===value.slice(3)||value.startsWith('gt.')&&String(row[field])>value.slice(3));
      const rows=source.filter(matches);
      if(req.method==='DELETE'){for(const row of rows)source.splice(source.indexOf(row),1);return json(res,200,[]);}
      const fields=url.searchParams.get('select')?.split(',');
      const projected=fields?rows.map(row=>Object.fromEntries(fields.map(f=>[f,row[f]]))):rows;
      return json(res,200,req.headers.accept?.includes('vnd.pgrst.object')?projected[0]:projected);
    }
    return json(res,404,{message:'Unhandled fake endpoint'});
  }catch(e){return json(res,500,{message:e.message});}
});
await new Promise(resolve=>backend.listen(0,'127.0.0.1',resolve));
const probe=createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
const origin=`http://127.0.0.1:${port}`;
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p',String(port)],{env:{...process.env,SUPABASE_URL:`http://127.0.0.1:${backend.address().port}`,SUPABASE_SERVICE_ROLE_KEY:key,SUPABASE_PUBLISHABLE_KEY:'test-publishable-key',BOOTH_RATE_LIMIT_SECRET:'test-game-rate-secret',APP_ORIGIN:origin},windowsHide:true});
let output='';child.stdout.on('data',b=>{output=(output+b).slice(-3000);});child.stderr.on('data',b=>{output=(output+b).slice(-3000);});
let browser;
try{
  let ready=false;for(let i=0;i<100;i++){try{if((await fetch(origin+'/api/game/session')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
  assert(ready,output);
  browser=await chromium.launch({channel:'chrome',headless:true});
  const context=await browser.newContext({viewport:{width:390,height:740}}),page=await context.newPage();
  const consoleErrors=[];page.on('pageerror',e=>consoleErrors.push(e.message));
  const api=async(method,path,body)=>{const r=await context.request.fetch(origin+path,{method,headers:{origin},...(body===undefined?{}:{data:body})});return {status:r.status(),body:await r.json()};};
  assert.equal((await api('POST','/api/game/attempts',{game:'craft',mode:'online',request_key:randomUUID()})).status,401);
  await page.goto(origin+'/game');
  await page.getByLabel('Số điện thoại',{exact:true}).fill('0912345678');
  assert.equal(await page.getByLabel('Tên hiển thị',{exact:true}).count(),0);
  await page.getByRole('button',{name:'Tiếp tục →',exact:true}).click();
  await expect(page.locator('.game-registration-warning[open]')).toBeVisible();assert.equal(players.length,0);await page.locator('.game-registration-warning button').click();
  await page.getByLabel('Tên hiển thị',{exact:true}).fill('Heritage Player');
  await page.getByRole('button',{name:'Tạo hộ chiếu →'}).click();
  await page.getByRole('heading',{name:'Xin chào, Heritage Player'}).waitFor();

  await expect(page.locator('.game-registration-warning[open]')).toHaveCount(0);
  await page.reload();await expect(page.locator('.game-registration-warning[open]')).toBeVisible();await page.locator('.game-registration-warning a').click();await expect(page).toHaveURL(origin+'/register');
  registered=true;await page.goto(origin+'/game');await expect(page.getByRole('heading',{name:'Xin chào, Heritage Player'})).toBeVisible();await expect(page.locator('.game-registration-warning[open]')).toHaveCount(0);assert.deepEqual(consoleErrors,[]);console.log('PASS: missing registration warning, continue playing, registration navigation and registered player bypass.');
}finally{if(browser)await browser.close();child.kill();backend.close();}
