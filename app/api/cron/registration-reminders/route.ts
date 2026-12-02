import {connection} from 'next/server';
import {createHash,randomUUID,timingSafeEqual} from 'node:crypto';
import {setTimeout as pause} from 'node:timers/promises';
import {serviceClient,json} from '@/lib/booths/server';
import {sendRegistrationEmail} from '@/lib/registrations/email';
import {reminderIsDue,REMINDER_DUE_AT} from '@/lib/registrations/reminder-schedule';
export const maxDuration=300;
export async function GET(request:Request){
 await connection();
 const secret=process.env.CRON_SECRET;
 if(!secret)return json({error:'Cron is not configured'},503);
 const hash=(value:string)=>createHash('sha256').update(value).digest();
 if(!timingSafeEqual(hash(request.headers.get('authorization')||''),hash(`Bearer ${secret}`)))return json({error:'Unauthorized'},401);
 if(!reminderIsDue())return json({skipped:true,scheduled_for:REMINDER_DUE_AT});
 if(!process.env.RESEND_API_KEY||!process.env.REGISTRATION_EMAIL_FROM)return json({error:'Email is not configured'},503);
 const db=serviceClient(),token=randomUUID();let leased=false,sent=0,failed=0,cursor='';const started=Date.now();
 try{
  const lease=await db.rpc('claim_registration_reminder_job',{p_token:token});
  if(lease.error)throw Error('Could not claim job');
  if(!lease.data)return json({skipped:true,reason:'Another worker is running'});
  leased=true;
  while(Date.now()-started<240000){
   let query=db.from('event_registrations').select('id').is('deleted_at',null).is('scheduled_reminder_queued_at',null).lte('created_at',REMINDER_DUE_AT).order('id').limit(25);
   if(cursor)query=query.gt('id',cursor);
   const batch=await query;if(batch.error)throw Error('Could not load registrations');if(!batch.data?.length)break;
   for(const row of batch.data){
    if(Date.now()-started>=240000)break;
    const result=await sendRegistrationEmail(row.id,'reminder','event-2026-12-05');
    if(result.sent)sent++;else failed++;
    cursor=row.id;
    await pause(650); // Stay below the default provider request rate.
   }
  }
  const remaining=await db.from('event_registrations').select('id',{count:'exact',head:true}).is('deleted_at',null).is('scheduled_reminder_queued_at',null).lte('created_at',REMINDER_DUE_AT);
  if(remaining.error)throw Error('Could not count pending reminders');
  return json({sent,failed,remaining:remaining.count||0},remaining.count?503:200);
 }catch{return json({error:'Reminder job incomplete',sent,failed},503);}
 finally{if(leased)await db.from('registration_reminder_jobs').update({lease_until:null,lease_token:null}).eq('id','event-2026-12-05').eq('lease_token',token);}
}
