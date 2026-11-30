"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { extractPassportCode } from "@/lib/games/passport-types";
export default function PassportScanner({kind="station",onScan,disabled=false}:{kind?:"station"|"card"|"registration";onScan?:(code:string)=>void;disabled?:boolean}) {
 const onScanRef=useRef(onScan);
 useEffect(()=>{onScanRef.current=onScan;},[onScan]);
 const enCard = kind === 'card';
 const [open,setOpen]=useState(false),[error,setError]=useState(""),[ready,setReady]=useState(false);const video=useRef<HTMLVideoElement>(null);const router=useRouter();
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),titleId=useId(),en=useLocale()==='en';
 useEffect(()=>{if(!open)return;const node=dialog.current,button=trigger.current;if(!node)return;node.showModal();const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{node.close();document.body.style.overflow=previous;if(button?.isConnected)button.focus();};},[open]);
 useEffect(()=>{
  if(!open)return;
  let disposed=false,found=false,controls:{stop:()=>void}|undefined;
  const node=video.current;
  async function start(){try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera cần HTTPS và trình duyệt hỗ trợ.');
   const {BrowserQRCodeReader}=await import('@zxing/browser');if(disposed||!node)return;
   controls=await new BrowserQRCodeReader().decodeFromConstraints({video:{facingMode:{ideal:'environment'}},audio:false},node,(result)=>{
    if(disposed||found||!result)return;
    const raw=result.getText().trim().toUpperCase();
    const code=kind === "registration" ? (/^GCD2026-[A-F0-9]{12}$/.test(raw)?raw:null) : extractPassportCode(result.getText(),kind);if(!code){setError(kind==='registration'?(en?'This is not a valid registration QR code.':'Đây không phải QR đăng ký sự kiện hợp lệ.'):enCard?'Đây không phải QR hộ chiếu cá nhân của người chơi.':'Đây không phải mã nhận dấu tại gian hàng.');return;}
    found=true;setOpen(false);if(onScanRef.current)onScanRef.current(code);else router.push(`/game/check-in#code=${code}`);
   });if(disposed||found)controls.stop();
  }catch{if(!disposed)setError('Chưa mở được camera. Hãy cấp quyền camera hoặc nhập liên kết QR bên dưới.');}}
  void start();return ()=>{disposed=true;controls?.stop();const stream=node?.srcObject;if(stream instanceof MediaStream)stream.getTracks().forEach(track=>track.stop());};
 },[open,router,kind,enCard,en]);
 const scanLabel=kind==='registration'?(en?'Scan registration QR':'Quét QR check-in khách'):enCard?(en?'Scan player passport':'Quét QR hộ chiếu người chơi'):(en?'Scan booth QR code':'Quét mã QR gian hàng');
 return <div className="passport-scanner"><button ref={trigger} disabled={disabled} className="passport-scanner-toggle" type="button" aria-label={scanLabel} title={scanLabel} aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setError('');setReady(false);setOpen(true);}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4"/><rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/><rect x="7" y="14" width="3" height="3"/><path d="M14 14h3v3h-3zm-2-2h.01"/></svg></button><dialog ref={dialog} className="passport-scanner-dialog" aria-labelledby={titleId} onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)setOpen(false);}}><div className="passport-scanner-surface"><header><h3 id={titleId}>{scanLabel}</h3><button type="button" className="passport-scanner-close" aria-label={en?'Close camera':'Đóng camera'} onClick={()=>setOpen(false)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><p>{kind==='registration'?(en?'Scan the registration QR from the confirmation page or email attachment.':'Quét QR trên trang xác nhận đăng ký hoặc ảnh đính kèm email của khách.'):enCard?(en?'Scan the personal QR on the player’s passport.':'Quét QR cá nhân trên hộ chiếu của người chơi.'):(en?'Point your camera at the QR code at the booth.':'Hướng camera vào mã QR đặt tại gian hàng để nhận dấu.')}</p><div className="passport-scanner-preview">{open&&<video ref={video} muted playsInline onCanPlay={()=>setReady(true)} aria-label={en?'Booth QR camera':'Camera quét QR gian hàng'}/>}<div className="passport-scanner-frame" aria-hidden="true"/>{!ready&&!error&&<p className="passport-scanner-starting" role="status"><span className="loading-spinner" aria-hidden="true"/>{en?'Opening camera…':'Đang mở camera…'}</p>}</div>{error&&<p className="passport-alert" role="alert">{error}</p>}</div></dialog></div>;
}
