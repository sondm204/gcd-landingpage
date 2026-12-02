import {z} from 'zod';
import {setTimeout as pause} from 'node:timers/promises';
import {BoothError,checkOrigin,json,readJson,requireAdmin,responseError,serviceClient} from '@/lib/booths/server';
import {sendRegistrationEmail} from '@/lib/registrations/email';

export const maxDuration=300;
const schema=z.object({before:z.iso.datetime(),cursor:z.uuid().optional()});
export async function POST(request:Request){
 try{
  checkOrigin(request);
  await requireAdmin(['admin']);
  const parsed=schema.safeParse(await readJson(request));
  if(!parsed.success)throw new BoothError(400,'Thông tin gửi email không hợp lệ.');
  if(!process.env.RESEND_API_KEY||!process.env.REGISTRATION_EMAIL_FROM)throw new BoothError(503,'Email chưa được cấu hình.');
  const db=serviceClient();
  let query=db.from('event_registrations').select('id').is('deleted_at',null).lte('created_at',parsed.data.before).in('reminder_status',['pending','failed','bounced','sending']).order('id').limit(10);
  if(parsed.data.cursor)query=query.gt('id',parsed.data.cursor);
  const {data,error}=await query;
  if(error)throw new BoothError(503,'Chưa tải được danh sách gửi nhắc lịch.');
  let sent=0,failed=0;
  for(const row of data||[]){
   // The database claim checks delivery status again to prevent concurrent bulk sends.
   try{if((await sendRegistrationEmail(row.id,'reminder',undefined,true)).sent)sent++;else failed++;}
   catch{failed++;}
   await pause(650);
  }
  return json({sent,failed,cursor:data?.at(-1)?.id,done:(data?.length||0)<10});
 }catch(error){return responseError(error);}
}
