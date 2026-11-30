import "server-only";
import { serviceClient } from "@/lib/booths/server";
import QRCode from "qrcode";
import { registrationEmailTemplate } from "./email-template";

export async function sendRegistrationEmail(id: string) {
  const db = serviceClient();
  if (!process.env.RESEND_API_KEY || !process.env.REGISTRATION_EMAIL_FROM) return { sent:false, reason:"Email chưa được cấu hình." };
  // A single atomic update leases the send to avoid duplicate concurrent requests.
  const {data:row,error} = await db.from("event_registrations").update({email_status:"sending",email_attempted_at:new Date().toISOString()})
    .eq("id",id).is("deleted_at",null).or(`email_status.neq.sending,email_attempted_at.lt.${new Date(Date.now()-120000).toISOString()}`).select("id,reference,email,full_name,email_attempted_at").maybeSingle();
  if(error || !row) return {sent:false,reason:"Email đang được gửi hoặc hồ sơ không tồn tại."};
  try {
    const response = await fetch("https://api.resend.com/emails", {method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"Content-Type":"application/json","Idempotency-Key":`registration-${id}-${row.email_attempted_at}`},signal:AbortSignal.timeout(15000),body:JSON.stringify({
      from:process.env.REGISTRATION_EMAIL_FROM,to:[row.email],subject:"Global Citizens Day 2026 — Xác nhận đăng ký",
      attachments:[{filename:"GCD2026-checkin.png",content_id:"registration-checkin",content:(await QRCode.toBuffer(row.reference,{width:400,margin:3})).toString('base64')}],
      html:registrationEmailTemplate(row.full_name,row.reference),
    })});
    if(!response.ok) throw Error("Email provider rejected request");
    const result=await response.json();
    const saved=await db.from("event_registrations").update({email_status:"sent",email_sent_at:new Date().toISOString(),email_provider_id:result.id}).eq("id",id).eq("email_attempted_at",row.email_attempted_at);
    if(saved.error) return {sent:false,reason:"Nhà cung cấp đã nhận email nhưng chưa cập nhật được trạng thái. Kiểm tra trước khi gửi lại."};
    return {sent:true};
  } catch {
    await db.from("event_registrations").update({email_status:"failed"}).eq("id",id).eq("email_attempted_at",row.email_attempted_at);
    return {sent:false,reason:"Chưa gửi được email. Admin có thể thử lại."};
  }
}
