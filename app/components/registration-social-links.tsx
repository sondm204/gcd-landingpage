"use client";
import {useLocale} from "next-intl";
import {registrationLinks} from "@/lib/registrations/links";
export default function RegistrationSocialLinks(){
 const en=useLocale()==='en';
 const links=[
  {href:registrationLinks.landing,label:en?'Event website':'Website chương trình'},
  {href:registrationLinks.directing,label:en?'Directing organization · JCI Vietnam':'Đơn vị chỉ đạo · JCI Việt Nam'},
  {href:registrationLinks.organizer,label:en?'Organizer · JCI Thang Long':'Đơn vị thực hiện · JCI Thăng Long'},
  {href:registrationLinks.event,label:en?'Global Citizens Day fanpage':'Fanpage Global Citizens Day'},
 ];
 return <nav className="registration-social-links" aria-label={en?'Official event channels':'Các kênh thông tin chính thức'}><h2>{en?'Follow our official channels':'Theo dõi các kênh chính thức'}</h2><div>{links.map(link=><a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer"><span>{link.label}</span><span aria-hidden="true">↗</span></a>)}</div></nav>;
}
