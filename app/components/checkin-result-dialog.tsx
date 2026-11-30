"use client";
import { useEffect,useId,useRef } from "react";
import { useLocale } from "next-intl";
export type CheckinResult={preview?:boolean;reused?:boolean;registration:{full_name:string;reference:string;checked_in_at:string|null;phone?:string;email?:string;chapter?:string}};
export default function CheckinResultDialog({result,onClose,onConfirm,busy=false,error=""}:{result:CheckinResult|null;onClose:()=>void;onConfirm:()=>void;busy?:boolean;error?:string}){
 const ref=useRef<HTMLDialogElement>(null),id=useId(),en=useLocale()==='en';
 useEffect(()=>{if(result&&!ref.current?.open)ref.current?.showModal();},[result]);
 return <dialog ref={ref} className="attendee-checkin-result" aria-labelledby={id} onClose={onClose} onCancel={e=>{if(busy)e.preventDefault();}}>
 {result&&<><span className="checkin-result-icon" aria-hidden="true">✓</span><h2 id={id}>{result.preview?(en?'Confirm guest information':'Xác nhận thông tin khách'):result.reused?(en?'Already checked in':'Khách đã check-in trước đó'):(en?'Check-in successful':'Check-in thành công')}</h2><h3>{result.registration.full_name}</h3><dl>{[[en?'Registration code':'Mã đăng ký',result.registration.reference],[en?'Check-in time':'Thời gian check-in',result.registration.checked_in_at?new Date(result.registration.checked_in_at).toLocaleString(en?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):null],[en?'Phone':'Điện thoại',result.registration.phone],['Email',result.registration.email],['Chapter',result.registration.chapter]].filter(([,value])=>value).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{error&&<p role="alert">{error}</p>}{result.preview&&<><p>{en?"Check-in will only be recorded after confirmation.":"Chỉ ghi nhận check-in sau khi nhấn xác nhận."}</p><button type="button" className="booth-button" disabled={busy} aria-busy={busy} onClick={onConfirm}>{en?"Confirm check-in":"Xác nhận check-in"}</button></>}<button disabled={busy} type="button" className={result.preview ? "booth-button secondary" : "booth-button"} autoFocus onClick={()=>ref.current?.close()}>{result.preview?(en?'Cancel':'Hủy'):(en?'Done — next guest':'Xong — tiếp tục đón khách')}</button></>}
 </dialog>;
}
