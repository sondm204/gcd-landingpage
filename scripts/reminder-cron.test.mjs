import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const source=ts.transpileModule(readFileSync('app/api/cron/registration-reminders/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function setup({due=true,claimed=true,success=true}={}){
 const exports={},sent=[],filters=[];let batches=0,released=false;
 const db={rpc:async()=>({data:claimed,error:null}),from(table){let head=false;const query={select(_columns,options){head=!!options?.head;return query;},is(...values){filters.push(values);return query;},lte(...values){filters.push(values);return query;},order(){return query;},limit(){return query;},gt(){return query;},update(){released=true;return query;},eq(){return query;},then(resolve){return Promise.resolve(table==='registration_reminder_jobs'?{error:null}:head?{count:success?0:1,error:null}:{data:batches++?[]:[{id:'registration-one'}],error:null}).then(resolve);}};return query;}};
 runInNewContext(source,{exports,process:{env:{CRON_SECRET:'cron-test-secret',RESEND_API_KEY:'mail-test-key',REGISTRATION_EMAIL_FROM:'test@example.test'}},Date,require(name){if(name==='next/server')return {connection:async()=>{}};if(name==='node:timers/promises')return {setTimeout:async()=>{}};if(name==='@/lib/booths/server')return {serviceClient:()=>db,json:(data,status=200)=>Response.json(data,{status})};if(name==='@/lib/registrations/email')return {sendRegistrationEmail:async(...args)=>{sent.push(args);return {sent:success};}};if(name==='@/lib/registrations/reminder-schedule')return {reminderIsDue:()=>due,REMINDER_DUE_AT:'2026-12-05T02:00:00.000Z'};return require(name);}});
 return {get:exports.GET,sent,filters,released:()=>released};
}
const request=(authorized=true)=>new Request('https://example.test/api/cron/registration-reminders',{headers:authorized?{authorization:'Bearer cron-test-secret'}:{}});
test('cron refuses unauthorized callers and skips outside the reminder date',async()=>{
 const worker=setup({due:false});assert.equal((await worker.get(request(false))).status,401);assert.equal((await (await worker.get(request())).json()).skipped,true);assert.equal(worker.sent.length,0);
});
test('only one leased worker sends reminders, limited to registrations existing at the scheduled time',async()=>{
 const locked=setup({claimed:false});assert.equal((await (await locked.get(request())).json()).skipped,true);assert.equal(locked.sent.length,0);
 const worker=setup();const response=await worker.get(request());assert.equal(response.status,200);assert.equal((await response.json()).sent,1);assert.equal(worker.sent[0][1],'reminder');assert.equal(worker.sent[0][2],'event-2026-12-05');assert(worker.filters.some(values=>values[0]==='created_at'&&values[1]==='2026-12-05T02:00:00.000Z'));assert(worker.filters.some(values=>values[0]==='deleted_at'&&values[1]===null));assert(worker.released());
});
test('failed sends remain retryable and produce a non-success job response',async()=>{
 const worker=setup({success:false}),response=await worker.get(request());assert.equal(response.status,503);const result=await response.json();assert.equal(result.failed,1);assert.equal(result.remaining,1);assert(worker.released());
});
