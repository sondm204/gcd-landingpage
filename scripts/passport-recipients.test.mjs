import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function moduleAt(path,dependencies){const exports={};runInNewContext(ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:name=>name in dependencies?dependencies[name]:require(name)});return exports;}
test('registration details match exact normalized phone and exclude deleted profiles',async()=>{
 const filters=[];
 const db={from(table){assert.equal(table,'event_registrations');const query={select(){return query;},in(...args){filters.push(args);return query;},is(...args){filters.push(args);return Promise.resolve({data:[{phone:'+84912345678',full_name:'Registered Name',reference:'REF'}]});}};return query;}};
 const helper=moduleAt('lib/games/passport-recipients.ts',{'server-only':{},'./server':{gameDb:()=>db,GameError:Error}});
 const rows=await helper.matchRecipientRegistrations([{player_id:'one',game_players:{display_name:'Game Name',phone:'+84912345678'}},{player_id:'two',game_players:{display_name:'Other',phone:'+84912345679'}}]);
 assert.equal(rows[0].registration.full_name,'Registered Name');assert.equal(rows[0].game_players.display_name,'Game Name');assert.equal(rows[1].registration,null);assert(filters.some(args=>args[0]==='deleted_at'&&args[1]===null));
});
test('both list and export check passport permissions before accessing private data',async()=>{
 for(const path of ['app/api/game/passport/admin/recipients/route.ts','app/api/game/passport/admin/recipients/export/route.ts']){
  let reads=0;
  const route=moduleAt(path,{'next/server':{connection:async()=>{}},'@/lib/games/passport-server':{passportAdmin:async()=>{throw Error('denied');}},'@/lib/games/server':{gameError:()=>Response.json({error:'Forbidden'},{status:403})},'@/lib/games/passport-recipients':{recipientQuery(){reads++;}},'@/lib/admin/queries':{},'@/lib/admin/excel':{}});
  assert.equal((await route.GET(new Request('https://example.test/?page=1'))).status,403);assert.equal(reads,0);
 }
});
