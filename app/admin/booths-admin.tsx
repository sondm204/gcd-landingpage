"use client";
import LoadingSkeleton from "@/app/components/loading-skeleton";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import type { BoothPosition } from "@/lib/booths/types";
import BoothMap from "@/app/booths/components/booth-map";
import BoothAdminPanel from "@/app/booths/components/booth-admin-panel";
import BoothVouchers from "@/app/booths/components/booth-vouchers";
import AdminExportButton from "@/app/components/admin-export-button";
export default function BoothsAdmin() { const en = useLocale() === 'en', router = useRouter(); const [positions, setPositions] = useState<BoothPosition[]>([]), [selected, setSelected] = useState(1), [error, setError] = useState(''); const [loading,setLoading]=useState(true); const [refreshing,setRefreshing]=useState(false); const load = useCallback(async () => { setRefreshing(true); try {
    const r = await fetch('/api/booths', { cache: 'no-store' }), d = await r.json();
    if (!r.ok)
        throw Error(d.error);
    setPositions(d.positions);
    setError('');
}
catch (e) {
    setError((e as Error).message);
} finally { setLoading(false); setRefreshing(false); } }, []); useEffect(() => { const timer = setTimeout(() => void load(), 0); const interval = setInterval(() => { if (!document.hidden) void load(); }, 30000); return () => { clearTimeout(timer); clearInterval(interval); }; }, [load]); const unauthorized = useCallback(() => router.replace('/admin/login?next=/admin/booths'), [router]); const position = positions.find(p => p.id === selected); return <main><div className="admin-page-heading"><div><h1>{en ? 'Booth operations' : 'Điều phối gian hàng'}</h1><p>{en ? 'Select a position to review proposals, edit confirmed booths or pause bookings.' : 'Chọn vị trí để duyệt hồ sơ, sửa gian đã chốt hoặc tạm khóa đăng ký.'}</p></div><div className="admin-actions"><button type="button" className="booth-button secondary compact" disabled={refreshing} aria-busy={refreshing} onClick={()=>void load()}>{en?"Refresh":"T\u1ea3i l\u1ea1i"}</button><AdminExportButton href="/api/booths/admin/proposals/export" label={en ? 'Export Excel' : 'Xuất Excel'}/><BoothVouchers /></div></div><div className="admin-stat-strip"><span>{en ? 'Positions' : 'Vị trí'}<b>{positions.length}</b></span><span>{en ? 'Pending proposals' : 'Hồ sơ chờ'}<b>{positions.reduce((s, p) => s + p.pending_count, 0)}</b></span><span>{en ? 'Confirmed booths' : 'Gian đã chốt'}<b>{positions.filter(p => p.is_booked).length}</b></span><span>{en ? 'Locked positions' : 'Vị trí tạm khóa'}<b>{positions.filter(p => p.is_locked).length}</b></span></div>{error && <p role="alert">{error}<button onClick={() => void load()}>Tải lại</button></p>}{loading ? <LoadingSkeleton variant="map" /> : <div className="admin-booths-grid"><section className="admin-map-panel"><h2>{en ? 'Event floor plan' : 'Sơ đồ sự kiện'}</h2><BoothMap positions={positions} selected={selected} onSelect={setSelected}/><div className="admin-position-list">{positions.map(p => <button key={p.id} className={selected === p.id ? 'selected' : ''} onClick={() => setSelected(p.id)} aria-pressed={selected === p.id}><b>{p.code}</b><span>{p.is_booked ? (en ? 'Confirmed' : 'Đã chốt') : p.is_locked ? (en ? 'Locked' : 'Tạm khóa') : `${p.pending_count} ${en ? 'pending' : 'chờ'}`}</span></button>)}</div></section>{position && <BoothAdminPanel key={selected} position={position} positions={positions} onSelect={setSelected} onChanged={load} onUnauthorized={unauthorized}/>}</div>}</main>; }
