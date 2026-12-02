"use client";
import Image from "next/image";
import {useLocale} from "next-intl";
import {registrationLinks} from "@/lib/registrations/links";
export default function RegistrationCommunity(){
 const en=useLocale()==='en';
 return <div className="registration-community"><Image src="/keyvisual/logo.png" width={64} height={64} alt="Global Citizens Day 2026"/><h3>{en?'Stay connected on Zalo':'Tham gia nhóm Zalo sự kiện'}</h3><p>{en?'Join the group to receive the latest event updates. This QR is for the Zalo group, not the personal check-in QR sent by email.':'Nhận thông tin mới nhất và hướng dẫn tham dự từ ban tổ chức. Đây là QR nhóm Zalo, khác với QR check-in cá nhân được gửi qua email.'}</p><Image className="registration-zalo-qr" src="/images/zalo-group-qr.png" width={240} height={240} alt={en?'QR to join the event Zalo group':'QR tham gia nhóm Zalo sự kiện'}/><a href={registrationLinks.zalo} target="_blank" rel="noopener noreferrer">{en?'Join the Zalo group':'Vào nhóm Zalo'}</a></div>;
}
