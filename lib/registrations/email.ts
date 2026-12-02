import "server-only";
import { serviceClient } from "@/lib/booths/server";
import QRCode from "qrcode";
import { registrationEmailTemplate } from "./email-template";
import {REMINDER_DUE_AT,reminderIsDue} from './reminder-schedule';

export async function sendRegistrationEmail(id: string,kind:"confirmation"|"reminder"="confirmation",campaign?:string,onlyUnsent=false) {
  const db = serviceClient();
  if(campaign&&!reminderIsDue())return {sent:false,reason:'Reminder scheduling window closed.'};
  const prefix=campaign?'scheduled_reminder':kind==='reminder'?'reminder':'email';
  if (!process.env.RESEND_API_KEY || !process.env.REGISTRATION_EMAIL_FROM) return { sent:false, reason:"Email chưa được cấu hình." };
  // A single atomic update leases the send to avoid duplicate concurrent requests.
  const attemptedAt=new Date().toISOString();
  let claim=db.from("event_registrations").update({[`${prefix}_status`]:"sending",[`${prefix}_attempted_at`]:attemptedAt}).eq("id",id).is("deleted_at",null);
  if(campaign)claim=claim.is('scheduled_reminder_queued_at',null);
  if(onlyUnsent&&kind==='reminder'&&!campaign)claim=claim.in('reminder_status',['pending','failed','bounced','sending']);
  const {data:row,error} = await claim.or(`${prefix}_status.neq.sending,${prefix}_attempted_at.lt.${new Date(Date.now()-120000).toISOString()}`).select("id,reference,email,full_name,scheduled_reminder_key").maybeSingle();
  if(error || !row) return {sent:false,reason:"Email đang được gửi hoặc hồ sơ không tồn tại."};
  try {
    const response = await fetch("https://api.resend.com/emails", {method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json","Idempotency-Key":campaign?`${campaign}-${row.scheduled_reminder_key}`:`registration-${kind}-${id}-${attemptedAt}`},signal:AbortSignal.timeout(15000),body:JSON.stringify({
      ...(campaign?{scheduled_at:REMINDER_DUE_AT}:{}),
      from:process.env.REGISTRATION_EMAIL_FROM,to:[row.email],subject:kind==='reminder'?"Global Citizens Day 2026 — Nhắc lịch tham dự ngày 06/12/2026":"Global Citizens Day 2026 — Xác nhận đăng ký",
      attachments:[{filename:"GCD2026-checkin.png",content_id:"registration-checkin",content:(await QRCode.toBuffer(row.reference,{width:400,margin:3})).toString('base64')}],
      html:registrationEmailTemplate(row.full_name,row.reference,kind),
    })});
    if(!response.ok) throw Error("Email provider rejected request");
    const result=await response.json();
    const saved=await db.from("event_registrations").update({[`${prefix}_status`]:campaign?"scheduled":"sent",...(!campaign?{[`${prefix}_sent_at`]:new Date().toISOString()}:{scheduled_reminder_queued_at:new Date().toISOString()}),[`${prefix}_provider_id`]:result.id}).eq("id",id).eq(`${prefix}_attempted_at`,attemptedAt);
    if(saved.error) return {sent:false,reason:"Nhà cung cấp đã nhận email nhưng chưa cập nhật được trạng thái. Kiểm tra trước khi gửi lại."};
    return {sent:true};
  } catch {
    await db.from("event_registrations").update({[`${prefix}_status`]:"failed"}).eq("id",id).eq(`${prefix}_attempted_at`,attemptedAt);
    return {sent:false,reason:"Chưa gửi được email. Admin có thể thử lại."};
  }
}
