import {randomUUID} from "node:crypto";
import {cancelScheduledReminder} from "@/lib/registrations/cancel-reminder";
import { z } from "zod";
import { BoothError,checkOrigin,json,readJson,requireAdmin,responseError,serviceClient } from "@/lib/booths/server";
import { registrationSchema } from "@/lib/registrations/validation";
import { sendRegistrationEmail } from "@/lib/registrations/email";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("edit"),id:z.uuid(),data:registrationSchema}),
 z.object({action:z.literal("delete"),id:z.uuid()}),
 z.object({action:z.literal("email"),id:z.uuid()}),
 z.object({action:z.literal("reminder"),id:z.uuid()}),
 z.object({action:z.literal("lookup"),reference:z.string().trim().toUpperCase().regex(/^GCD2026-[A-F0-9]{12}$/)}),
 z.object({action:z.literal("checkin"),reference:z.string().trim().toUpperCase().regex(/^GCD2026-[A-F0-9]{12}$/)}),
]);
export async function POST(request:Request){
 try{
  checkOrigin(request); const {user,role}=await requireAdmin(["admin","attendee_staff"]);
  const parsed=schema.safeParse(await readJson(request));if(!parsed.success)throw new BoothError(400,"Thông tin không hợp lệ. Kiểm tra lại các trường và mã đăng ký.");
  const value=parsed.data; if(role!=="admin" && !["lookup","checkin"].includes(value.action))throw new BoothError(403,"Forbidden");
  const db=serviceClient();
  if(value.action==="lookup"){
   const {data,error}=await db.from("event_registrations").select("full_name,reference,checked_in_at,phone,email,chapter").eq("reference",value.reference).is("deleted_at",null).maybeSingle();
   if(error)throw new BoothError(503,"Chưa thể tra cứu đăng ký.");
   if(!data)throw new BoothError(404,"Không tìm thấy mã đăng ký.");
   return json({ok:true,preview:!data.checked_in_at,reused:!!data.checked_in_at,registration:data});
  }
  if(value.action==="email" || value.action==="reminder") {const result=await sendRegistrationEmail(value.id,value.action==="reminder"?"reminder":"confirmation");if(!result.sent)throw new BoothError(503,result.reason!);return json({ok:true});}
  if(value.action==="checkin"){
   const {data,error}=await db.from("event_registrations").update({checked_in_at:new Date().toISOString(),checked_in_by:user.id}).eq("reference",value.reference).is("deleted_at",null).is("checked_in_at",null).select("full_name,reference,checked_in_at,phone,email,chapter").maybeSingle();
   if(error)throw new BoothError(503,"Chưa thể check-in.");
   if(data)return json({ok:true,registration:data});
   const existing=await db.from("event_registrations").select("full_name,reference,checked_in_at,phone,email,chapter").eq("reference",value.reference).is("deleted_at",null).maybeSingle();
   if(existing.error)throw new BoothError(503,"Chưa thể kiểm tra check-in.");
   if(!existing.data)throw new BoothError(404,"Không tìm thấy mã đăng ký.");
   return json({ok:true,reused:true,registration:existing.data});
  }
  await cancelScheduledReminder(value.id);
  const update=value.action==="delete"?{deleted_at:new Date().toISOString()}:(()=>{const {consent,website_confirm,...fields}=value.data;void consent;void website_confirm;return {...fields,email_status:"pending",email_sent_at:null,email_provider_id:null,email_delivered_at:null,reminder_status:"pending",reminder_provider_id:null,reminder_sent_at:null,reminder_delivered_at:null,scheduled_reminder_status:"pending",scheduled_reminder_queued_at:null,scheduled_reminder_sent_at:null,scheduled_reminder_provider_id:null,scheduled_reminder_delivered_at:null,scheduled_reminder_key:randomUUID()};})();
  const {data,error}=await db.from("event_registrations").update(update).eq("id",value.id).is("deleted_at",null).neq("email_status","sending").neq("reminder_status","sending").neq("scheduled_reminder_status","sending").neq("scheduled_reminder_status","scheduled").select("id").maybeSingle();
  if(error)throw new BoothError(error.code==="23505"?409:503,error.code==="23505"?"Số điện thoại hoặc email đã được sử dụng.":"Chưa thể cập nhật hồ sơ.");
  if(!data)throw new BoothError(409,"Hồ sơ đang gửi email hoặc không còn tồn tại. Vui lòng tải lại.");
  if(value.action==="edit")await sendRegistrationEmail(value.id,"reminder","event-2026-12-05");
  return json({ok:true});
 }catch(error){return responseError(error);}
}
