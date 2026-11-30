"use client";
import {useEffect,useId,useRef} from "react";
import {useLocale} from "next-intl";
import {Link} from "@/i18n/navigation";
import "./event-registration-warning.css";
export default function EventRegistrationWarning({onContinue}:{onContinue:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),id=useId(),en=useLocale()==='en';
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return()=>dialog?.close();},[]);
 return <dialog ref={ref} className="game-registration-warning" aria-labelledby={id} onCancel={event=>{event.preventDefault();onContinue();}}>
 <span className="game-registration-warning-icon" aria-hidden="true">!</span><h2 id={id}>{en?'Event registration not found':'Số điện thoại chưa đăng ký tham gia sự kiện'}</h2>
 <p>{en?'This game account’s phone number is not on the event registration list. You can keep playing, but you cannot check in at the event or receive a gift until you register with the same phone number and complete event check-in.':'Số điện thoại của tài khoản game chưa có trong danh sách đăng ký tham gia sự kiện. Bạn vẫn có thể chơi, nhưng sẽ không thể check-in trong ngày sự kiện và không được nhận quà nếu chưa đăng ký bằng cùng số điện thoại và hoàn tất check-in.'}</p>
 <div><Link className="booth-button" href="/register">{en?'Go to registration form':'Đến form đăng ký'}</Link><button type="button" className="booth-button secondary" onClick={onContinue}>{en?'Continue playing':'Tiếp tục chơi'}</button></div>
 </dialog>;
}
