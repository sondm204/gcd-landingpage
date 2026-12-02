import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';

const compiled=ts.transpileModule(readFileSync('lib/registrations/cancel-reminder.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function setup({status='scheduled',ok=true,afterDeadline=false}={}){
 const exports={},requests=[],updates=[];
 const db={from(){const query={select(){return query;},eq(){return query;},is(){return query;},update(value){updates.push(value);return query;},async maybeSingle(){return {data:{scheduled_reminder_status:status,scheduled_reminder_provider_id:'provider-id',scheduled_reminder_key:'key'}};},then(resolve){return Promise.resolve({error:null}).then(resolve);}};return query;}};
 class BoothError extends Error{constructor(status,message){super(message);this.status=status;}}
 runInNewContext(compiled,{exports,AbortSignal,Date:{now:()=>Date.parse(afterDeadline?'2026-12-06T00:00:00Z':'2026-12-02T00:00:00Z'),parse:Date.parse},process:{env:{RESEND_API_KEY:'test'}},require(name){if(name==='server-only')return {};if(name==='@/lib/booths/server')return {serviceClient:()=>db,BoothError};if(name==='./reminder-schedule')return {REMINDER_DUE_AT:'2026-12-05T02:00:00.000Z'};throw Error(name);},fetch:async(url,options)=>{requests.push({url,options});return {ok};}});
 return {cancel:exports.cancelScheduledReminder,requests,updates};
}
test('editing a queued registration cancels its provider email first',async()=>{
 const job=setup();await job.cancel('guest');assert.equal(job.requests[0].url,'https://api.resend.com/emails/provider-id/cancel');assert.equal(job.requests[0].options.method,'POST');assert.equal(job.updates[0].scheduled_reminder_status,'cancelled');
});
test('provider cancellation failure and an active scheduling lease block editing',async()=>{
 const failed=setup({ok:false});await assert.rejects(failed.cancel('guest'),error=>error.status===503);assert.equal(failed.updates.length,0);
 const busy=setup({status:'sending'});await assert.rejects(busy.cancel('guest'),error=>error.status===409);assert.equal(busy.requests.length,0);
});
test('no provider cancellation is requested after the scheduled send or for an unscheduled profile',async()=>{
 const past=setup({afterDeadline:true});await past.cancel('guest');assert.equal(past.requests.length,0);
 const pending=setup({status:'pending'});await pending.cancel('guest');assert.equal(pending.requests.length,0);assert.equal(pending.updates.length,0);
});
