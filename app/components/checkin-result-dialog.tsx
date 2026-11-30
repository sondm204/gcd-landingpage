"use client";
import { useEffect,useId,useRef } from "react";
import { useLocale } from "next-intl";
export type CheckinResult={reused?:boolean;registration:{full_name:string;reference:string;checked_in_at:string;phone?:string;email?:string;chapter?:string}};
export default function CheckinResultDialog({result,onClose}:{result:CheckinResult|null;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId(),en=useLocale()==='en';
 useEffect(()=>{if(result&&!ref.current?.open)ref.current?.showModal();},[result]);
 return <dialog ref={ref} className="attendee-checkin-result" aria-labelledby={id} onClose={onClose}>
 {result&&<><span className="checkin-result-icon" aria-hidden="true">✓</span><h2 id={id}>{result.reused?(en?'Already checked in':'Khách đã check-in trước đó'):(en?'Check-in successful':'Check-in thành công')}</h2><h3>{result.registration.full_name}</h3><dl>{[[en?'Registration code':'Mã đăng ký',result.registration.reference],[en?'Check-in time':'Thời gian check-in',new Date(result.registration.checked_in_at).toLocaleString(en?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})],[en?'Phone':'Điện thoại',result.registration.phone],['Email',result.registration.email],['Chapter',result.registration.chapter]].filter(([,value])=>value).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><button type="button" className="booth-button" autoFocus onClick={()=>ref.current?.close()}>{en?'Done — next guest':'Xong — tiếp tục đón khách'}</button></>}
 </dialog>;
}
