import type {Metadata} from "next";
import AdminShell from "@/app/admin/admin-shell";
import "@/app/booths/booths.css";
import "@/app/booths/booths-keyvisual.css";
import "@/app/registration-admin.css";
import "@/app/game/passport.css";
import "@/app/admin/admin.css";
export const metadata:Metadata={title:"Quản trị | Global Citizens Day 2026",robots:{index:false,follow:false},referrer:"no-referrer"};
export default function Layout({children}:{children:React.ReactNode}){return <AdminShell>{children}</AdminShell>;}
