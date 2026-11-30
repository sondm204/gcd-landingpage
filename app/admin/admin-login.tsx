"use client";
import { useToast, useToastFeedback } from "@/app/components/toast-provider";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Link, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { useCopy } from "@/i18n/copy";
export default function AdminLogin() { const en = useLocale() === 'en', t = useCopy(), router = useRouter(), params = useSearchParams(); const [busy, setBusy] = useState(false), [error, setError] = useState(''); const toast = useToast(); useToastFeedback(error); async function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); setError(''); const f = new FormData(e.currentTarget); try {
    const r = await fetch('/api/booths/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), password: f.get('password') }) }), d = await r.json();
    if (!r.ok)
        throw Error(t(d.error_code || d.error));
    toast(en ? 'Signed in successfully.' : t('toast.signedIn'));
    const next = params.get('next');
    const dest = ['/admin', '/admin/booths', '/admin/attendees', '/admin/passport', '/admin/games'].includes(next || '') ? next! : '/admin';
    window.dispatchEvent(new Event('booth-auth-changed'));
    router.replace((d.role === "admin" ? dest : d.home) + window.location.hash);
    router.refresh();
}
catch (e) {
    setError((e as Error).message);
}
finally {
    setBusy(false);
} } return <main className="admin-login"><div><Image src="/keyvisual/logo.png" width={72} height={72} alt=""/><p>Global Citizens Day 2026</p><h1>{en ? 'A workspace for every event detail.' : 'Một nơi điều hành mọi điểm hẹn.'}</h1><p>{en ? 'Manage booths, registrations and heritage passports.' : 'Quản lý gian hàng, người tham dự và những dấu hẹn di sản.'}</p><Link href="/">{en ? 'Back to event website' : 'Về trang sự kiện'}</Link></div><form onSubmit={submit}><h2>{en ? 'Organizer sign-in' : 'Đăng nhập ban tổ chức'}</h2><p>{en ? 'Use your assigned administrator account.' : 'Sử dụng tài khoản quản trị đã được cấp.'}</p><label>Email<input name="email" type="email" autoComplete="username" required disabled={busy} maxLength={254}/></label><label>{en ? 'Password' : 'Mật khẩu'}<input name="password" type="password" autoComplete="current-password" required disabled={busy} maxLength={256}/></label>{error && <p role="alert">{error}</p>}<button disabled={busy} aria-busy={busy}>{busy ? (en ? 'Signing in…' : 'Đang đăng nhập…') : (en ? 'Sign in' : 'Đăng nhập')}</button></form></main>; }
