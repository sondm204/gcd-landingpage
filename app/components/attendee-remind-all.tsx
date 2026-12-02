"use client";
import {useEffect,useRef,useState} from 'react';
import {useLocale} from 'next-intl';
import {useToast} from './toast-provider';
import AttendeeActionIcon from './attendee-action-icon';

export default function AttendeeRemindAll({onChanged}:{onChanged:()=>void}){
 const en=useLocale()==='en',toast=useToast();
 const [busy,setBusy]=useState(false),[progress,setProgress]=useState('');
 const mounted=useRef(true),inFlight=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 async function send(){
  if(inFlight.current||!window.confirm(en?'Send reminders now to all registered attendees who have not received a successful reminder? This ignores filters and does not cancel the automatic reminder. Keep this page open until complete.':'Gửi nhắc lịch ngay cho toàn bộ người đăng ký chưa được gửi nhắc lịch thành công? Không áp dụng bộ lọc và không huỷ lịch gửi tự động. Vui lòng giữ trang mở đến khi hoàn tất.'))return;
  inFlight.current=true;setBusy(true);setProgress(en?'Preparing…':'Đang chuẩn bị…');
  const before=new Date().toISOString();let cursor:string|undefined,sent=0,failed=0;
  try{
   while(mounted.current){
    const response=await fetch('/api/registrations/admin/remind-all',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({before,cursor})});
    const result=await response.json();
    if(!response.ok)throw Error(result.error||(en?'Could not send reminders.':'Chưa gửi được email nhắc lịch.'));
    sent+=result.sent;failed+=result.failed;cursor=result.cursor;
    if(!mounted.current)return;
    setProgress(en?`Sent: ${sent} · Unsent: ${failed}`:`Đã gửi: ${sent} · Chưa gửi: ${failed}`);
    onChanged();
    if(result.done){toast(en?`Completed: ${sent} sent, ${failed} unsent.`:`Hoàn tất: đã gửi ${sent}, chưa gửi ${failed}.`,failed?'error':'success');break;}
   }
  }catch(error){if(mounted.current){const message=error instanceof Error?error.message:'Request failed';setProgress(en?`Paused. ${sent} sent. Retry to process remaining attendees.`:`Đã dừng. Đã gửi ${sent} email. Nhấn gửi lại để xử lý phần còn lại.`);toast(message,'error');}}
  finally{inFlight.current=false;if(mounted.current)setBusy(false);}
 }
 return <div className="attendee-remind-all"><button className="booth-button secondary compact" type="button" disabled={busy} aria-busy={busy} onClick={()=>void send()}><AttendeeActionIcon kind="reminder"/>{busy?(en?'Sending reminders…':'Đang gửi nhắc lịch…'):(en?'Remind all attendees':'Gửi nhắc lịch cho tất cả')}</button>{progress&&<span role="status">{progress}</span>}</div>;
}
