"use client";
export function ReminderStatus({status,sentAt,en,scheduledStatus}:{status?:string;sentAt?:string|null;en:boolean;scheduledStatus?:string}){
 const label=status==='delivered'?(en?'Reminder delivered':'Email nhắc lịch đã đến hộp thư'):status==='sent'?(en?'Reminder sent':'Đã gửi email nhắc lịch'):status==='sending'?(en?'Sending reminder':'Đang gửi email nhắc lịch'):status==='failed'||status==='bounced'?(en?'Reminder failed':'Email nhắc lịch chưa gửi được'):(en?'Reminder not sent':'Chưa gửi email nhắc lịch');
 return <><p title={sentAt||''}>{label}</p>{scheduledStatus==='scheduled'&&<p>{en?'Automatic reminder scheduled for 05/12 at 09:00 (Vietnam)':'Đã hẹn nhắc lịch tự động: 09:00 ngày 05/12'}</p>}</>;
}
