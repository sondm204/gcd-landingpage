"use client";
import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
export default function LegacyAdminRedirect({ to }: {
    to: string;
}) { const router = useRouter(); useEffect(() => { router.replace(to + window.location.hash); }, [router, to]); return <p role="status">Đang mở khu quản trị…</p>; }
