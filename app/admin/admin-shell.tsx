"use client";
import { AdminRoleContext } from "./admin-role";
import {adminHome,canAccessAdminPath,type AdminRole} from "@/lib/admin/roles";

import { useToast, useToastFeedback } from "@/app/components/toast-provider";
import LoadingSkeleton from "@/app/components/loading-skeleton";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import LanguageSwitch from "@/app/components/language-switch";
const sections = [['/admin', 'Tổng quan', 'Overview', '◈'], ['/admin/booths', 'Gian hàng', 'Booths', '▦'], ['/admin/attendees', 'Người tham dự', 'Attendees', '☷'], ['/admin/passport', 'Hộ chiếu di sản', 'Heritage passport', '▣'], ['/admin/games', 'Game online', 'Online games', '◇']];
export default function AdminShell({ children }: {
    children: React.ReactNode;
}) {
    const path = usePathname(), router = useRouter(), en = useLocale() === 'en';
    const [email, setEmail] = useState(''), [error, setError] = useState(''), [menu, setMenu] = useState(false), [busy, setBusy] = useState(false);
    const [role,setRole]=useState<AdminRole|null>(null);
    const toast = useToast();
    useToastFeedback(error);
    const login = path === '/admin/login';
    useEffect(() => { if (login)
        return; const controller = new AbortController(); async function check() { try {
        const r = await fetch('/api/booths/admin/session', { cache: 'no-store', signal: controller.signal }), d = await r.json();
        if (controller.signal.aborted)
            return;
        if (!r.ok)
            throw Error(d.error || 'Không kiểm tra được phiên quản trị.');
        if (!d.admin) {
            setEmail('');
            router.replace('/admin/login?next=' + encodeURIComponent(path) + window.location.hash);
            return;
        }
        setRole(d.admin.role);
        if(!canAccessAdminPath(d.admin.role,path)){setEmail('');router.replace(adminHome(d.admin.role));return;}
        setEmail(d.admin.email);
        setError('');
    }
    catch (e) {
        if (!controller.signal.aborted) {
            setEmail('');
            setError(e instanceof Error ? e.message : 'Mất kết nối.');
        }
    } } void check(); window.addEventListener('focus', check); return () => { controller.abort(); window.removeEventListener('focus', check); }; }, [path, login, router]);
    async function logout() { setBusy(true); try {
        const r = await fetch('/api/booths/admin/logout', { method: 'POST' });
        if (!r.ok)
            throw Error('Chưa thể đăng xuất.');
        toast('toast.signedOut');
        setEmail('');
        window.dispatchEvent(new Event('booth-auth-changed'));
        router.replace('/admin/login');
        router.refresh();
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setBusy(false);
    } }
    if (login)
        return <div className="admin-login-surface">{children}</div>;
    const active = sections.find(s => s[0] === path);
    return <div className="admin-workspace" onKeyDown={event => { if (event.key === "Escape")
        setMenu(false); }}><a className="admin-skip" href="#admin-content">{en ? 'Skip to content' : 'Đến nội dung'}</a><aside className={`admin-sidebar ${menu ? 'is-open' : ''}`}><Link href={role?adminHome(role):"/admin/login"} className="admin-identity"><Image src="/keyvisual/logo.png" width={42} height={42} alt=""/><span>Global Citizens Day<small>{en ? 'Event operations' : 'Điều hành sự kiện'} · 2026</small></span></Link><nav aria-label={en ? 'Admin navigation' : 'Điều hướng quản trị'}>{sections.filter(s=>role && canAccessAdminPath(role,s[0])).map(([href, vi, english, icon]) => <Link key={href} href={href} className={path === href ? 'active' : ''} aria-current={path === href ? 'page' : undefined} onClick={() => setMenu(false)}><span aria-hidden="true">{icon}</span>{en ? english : vi}</Link>)}</nav><div className="admin-sidebar-bottom"><Link href="/">{en ? 'View event website' : 'Xem trang sự kiện'} ↗</Link><span className="admin-user-email">{email}</span><button disabled={busy} aria-busy={busy} onClick={() => void logout()}>{en ? 'Sign out' : 'Đăng xuất'}</button></div></aside>{menu && <button className="admin-backdrop" aria-label="Đóng menu" onClick={() => setMenu(false)}/>}<div className="admin-main"><header className="admin-topbar"><button className="admin-menu" aria-expanded={menu} onClick={() => setMenu(!menu)} aria-label="Menu">☰</button><span>{en ? 'Organizer workspace' : 'Không gian ban tổ chức'}<b>{active?.[en ? 2 : 1]}</b></span><LanguageSwitch /></header><div id="admin-content" className="admin-content">{error && <p role="alert" className="booth-alert error">{error}</p>}{email && role && canAccessAdminPath(role,path) ? <AdminRoleContext.Provider value={role}>{children}</AdminRoleContext.Provider> : !error && <LoadingSkeleton variant="panel" />}</div></div></div>;
}
