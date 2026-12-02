import 'server-only';
import {BoothError,serviceClient} from '@/lib/booths/server';
import {REMINDER_DUE_AT} from './reminder-schedule';
export async function cancelScheduledReminder(id:string){
 const db=serviceClient();
 const result=await db.from('event_registrations').select('scheduled_reminder_status,scheduled_reminder_provider_id,scheduled_reminder_key').eq('id',id).is('deleted_at',null).maybeSingle();
 if(result.error)throw new BoothError(503,'Chưa kiểm tra được lịch email.');
 const row=result.data;
 if(row?.scheduled_reminder_status==='sending')throw new BoothError(409,'Hồ sơ đang được đặt lịch email. Vui lòng thử lại sau.');
 if(row?.scheduled_reminder_status!=='scheduled')return;
 if(Date.now()<Date.parse(REMINDER_DUE_AT)){
  if(!process.env.RESEND_API_KEY||!row.scheduled_reminder_provider_id)throw new BoothError(503,'Chưa thể huỷ lịch email cũ.');
  const response=await fetch(`https://api.resend.com/emails/${encodeURIComponent(row.scheduled_reminder_provider_id)}/cancel`,{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`},signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new BoothError(503,'Chưa huỷ được lịch email cũ. Vui lòng thử lại.');
 }
 const saved=await db.from('event_registrations').update({scheduled_reminder_status:'cancelled'}).eq('id',id).eq('scheduled_reminder_key',row.scheduled_reminder_key);
 if(saved.error)throw new BoothError(503,'Chưa cập nhật được trạng thái huỷ lịch.');
}
