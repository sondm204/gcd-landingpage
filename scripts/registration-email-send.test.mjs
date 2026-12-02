import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import {registrationEmailTemplate} from '../lib/registrations/email-template.ts';
import {registrationLinks} from '../lib/registrations/links.ts';
const require=createRequire(import.meta.url);
const compiled=ts.transpileModule(readFileSync('lib/registrations/email.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
function setup(configured=true){
 const updates=[],requests=[],exports={},filters=[];
 const db={from(){const query={update(value){updates.push(value);return query;},eq(){return query;},is(){return query;},or(){return query;},in(...values){filters.push(values);return query;},select(){return query;},async maybeSingle(){return {data:{id:'guest',reference:'GCD2026-ABCDEF123456',email:'guest@example.test',full_name:'Guest',scheduled_reminder_key:'campaign-key'},error:null};},then(resolve){return Promise.resolve({error:null}).then(resolve);}};return query;}};
 runInNewContext(compiled,{exports,Buffer,AbortSignal,process:{env:configured?{RESEND_API_KEY:'test-key',REGISTRATION_EMAIL_FROM:'Event <event@example.test>'}:{}},require(name){if(name==='server-only')return {};if(name==='@/lib/booths/server')return {serviceClient:()=>db};if(name==='./email-template')return {registrationEmailTemplate};if(name==='./links')return {registrationLinks};if(name==='./reminder-schedule')return {reminderIsDue:()=>true,REMINDER_DUE_AT:'2026-12-05T02:00:00.000Z'};return require(name);},fetch:async(url,options)=>{requests.push({url,options,payload:JSON.parse(options.body)});return {ok:true,json:async()=>({id:'provider-id'})};}});
 return {send:exports.sendRegistrationEmail,updates,requests,filters};
}
test('manual reminders use a distinct subject, tracking fields and only the inline check-in QR',async()=>{
 const {send,updates,requests}=setup();const result=await send('guest','reminder');assert(result.sent);assert.equal(requests.length,1);
 assert(requests[0].payload.subject.includes('Nhắc lịch'));assert(requests[0].payload.html.includes('06/12/2026'));
 assert.deepEqual(requests[0].payload.to,['guest@example.test']);
 assert.deepEqual(requests[0].payload.attachments.map(image=>image.content_id),['registration-checkin']);
 assert.equal(updates[0].reminder_status,'sending');assert.equal(updates[1].reminder_status,'sent');assert.equal(updates[1].reminder_provider_id,'provider-id');assert(!updates.some(value=>'email_status' in value));
});
test('confirmation keeps its own delivery tracking; unconfigured mail does not send',async()=>{
 const confirmation=setup();assert((await confirmation.send('guest')).sent);assert.equal(confirmation.updates[1].email_status,'sent');
 const disabled=setup(false);assert.equal((await disabled.send('guest','reminder')).sent,false);assert.equal(disabled.requests.length,0);
});
test('scheduled reminders use a stable provider idempotency key and track delivery separately from manual tests',async()=>{
 const job=setup();assert((await job.send('guest','reminder','event-2026-12-05')).sent);
 assert.equal(job.requests[0].options.headers['Idempotency-Key'],'event-2026-12-05-campaign-key');
 assert(job.updates[1].scheduled_reminder_queued_at);assert.equal(job.updates[1].scheduled_reminder_status,'scheduled');assert.equal(job.requests[0].payload.scheduled_at,'2026-12-05T02:00:00.000Z');
});

test('bulk reminders atomically exclude registrations already sent or delivered',async()=>{
 const job=setup();assert((await job.send('guest','reminder',undefined,true)).sent);
 assert.equal(job.filters[0][0],'reminder_status');assert(!job.filters[0][1].includes('sent'));assert(!job.filters[0][1].includes('delivered'));assert(job.filters[0][1].includes('failed'));
});
