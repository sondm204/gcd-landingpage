import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url),id='11111111-1111-4111-8111-111111111111';
const compiled=ts.transpileModule(readFileSync('app/api/registrations/admin/remind-all/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
function setup({role='admin',configured=true,origin=true,rows=[{id}],success=true}={}){
 const exports={},sent=[],filters=[];
 class BoothError extends Error{constructor(status,message){super(message);this.status=status;}}
 const db={from(){const query={select(){return query;},is(...args){filters.push(args);return query;},lte(...args){filters.push(args);return query;},in(...args){filters.push(args);return query;},order(){return query;},limit(){return query;},gt(...args){filters.push(args);return query;},then(resolve){return Promise.resolve({data:rows}).then(resolve);}};return query;}};
 runInNewContext(compiled,{exports,process:{env:configured?{RESEND_API_KEY:'test',REGISTRATION_EMAIL_FROM:'test@example.test'}:{}},require(name){if(name==='node:timers/promises')return {setTimeout:async()=>{}};if(name==='@/lib/registrations/email')return {sendRegistrationEmail:async(...args)=>{sent.push(args);return {sent:success};}};if(name==='@/lib/booths/server')return {BoothError,checkOrigin(){if(!origin)throw new BoothError(403,'Origin rejected');},async requireAdmin(roles){if(!roles.includes(role))throw new BoothError(403,'Forbidden');},readJson:r=>r.json(),serviceClient:()=>db,json:(data,status=200)=>Response.json(data,{status}),responseError:error=>Response.json({error:error.message},{status:error.status||500})};return require(name);}});
 return {post:exports.POST,sent,filters};
}
const request=(data={before:'2026-12-02T10:00:00.000Z'})=>new Request('https://example.test/api/registrations/admin/remind-all',{method:'POST',body:JSON.stringify(data)});
test('bulk sending requires full admin, a valid origin and configured email',async()=>{
 for(const options of [{role:'attendee_staff'},{role:'passport_staff'},{role:'guest'},{origin:false}]){const job=setup(options);assert.equal((await job.post(request())).status,403);assert.equal(job.sent.length,0);}
 const disabled=setup({configured:false});assert.equal((await disabled.post(request())).status,503);assert.equal(disabled.sent.length,0);
});
test('bulk requests validate cursors, paginate all active attendees and use duplicate-safe claims',async()=>{
 const job=setup();assert.equal((await job.post(request({before:'invalid'}))).status,400);
 const response=await job.post(request({before:'2026-12-02T10:00:00.000Z',cursor:id}));assert.equal(response.status,200);const result=await response.json();assert.equal(result.sent,1);assert.equal(result.done,true);assert.equal(result.cursor,id);
 assert.equal(job.sent[0][1],'reminder');assert.equal(job.sent[0][2],undefined);assert.equal(job.sent[0][3],true);assert(job.filters.some(args=>args[0]==='deleted_at'&&args[1]===null));assert(job.filters.some(args=>args[0]==='id'&&args[1]===id));
});
test('failed emails are counted without aborting the rest of a batch',async()=>{
 const job=setup({success:false,rows:[{id},{id:'22222222-2222-4222-8222-222222222222'}]});const result=await(await job.post(request())).json();assert.equal(result.sent,0);assert.equal(result.failed,2);assert.equal(job.sent.length,2);
});
