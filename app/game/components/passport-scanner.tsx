"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { extractPassportCode } from "@/lib/games/passport-types";
export default function PassportScanner() {
 const [open,setOpen]=useState(false),[error,setError]=useState("");const video=useRef<HTMLVideoElement>(null);const router=useRouter();
 useEffect(()=>{
  if(!open)return;
  let disposed=false,found=false,controls:{stop:()=>void}|undefined;
  const node=video.current;
  async function start(){try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera cần HTTPS và trình duyệt hỗ trợ.');
   const {BrowserQRCodeReader}=await import('@zxing/browser');if(disposed||!node)return;
   controls=await new BrowserQRCodeReader().decodeFromConstraints({video:{facingMode:{ideal:'environment'}},audio:false},node,(result)=>{
    if(disposed||found||!result)return;
    const code=extractPassportCode(result.getText(),'station');if(!code){setError('Đây không phải mã nhận dấu tại gian hàng.');return;}
    found=true;setOpen(false);router.push(`/game/check-in#code=${code}`);
   });if(disposed||found)controls.stop();
  }catch{if(!disposed)setError('Chưa mở được camera. Hãy cấp quyền camera hoặc nhập liên kết QR bên dưới.');}}
  void start();return ()=>{disposed=true;controls?.stop();const stream=node?.srcObject;if(stream instanceof MediaStream)stream.getTracks().forEach(track=>track.stop());};
 },[open,router]);
 return <div className="passport-scanner"><button type="button" onClick={()=>{setError('');setOpen(!open);}}>{open?'Tắt camera':'Quét QR bằng camera'}</button>{open&&<video ref={video} muted playsInline style={{width:'100%',maxWidth:480,borderRadius:12,display:'block',marginTop:16}} aria-label="Camera quét QR gian hàng" />}{error&&<p role="alert">{error}</p>}</div>;
}
