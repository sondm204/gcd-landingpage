"use client";
import PassportRecipients from "./passport-recipients";
import {sortPassportStations} from "@/lib/games/passport-station-order";
import { useToastFeedback } from "@/app/components/toast-provider";
import { useAdminRole } from "@/app/admin/admin-role";
import Image from "next/image";
import { passportGroups, passportEligible } from "@/lib/games/passport-requirements";
import PassportSeal from "../components/passport-seal";
import PassportRequirementProgress from "../components/passport-requirement-progress";
import PassportScanner from "../components/passport-scanner";
import LoadingSkeleton from "@/app/components/loading-skeleton";
import { Link } from "@/i18n/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { extractPassportCode, type PassportAdmin as AdminData, type PassportLookup, type AdminStation } from "@/lib/games/passport-types";
import { GameRequestError, gameRequest } from "../components/game-account";
const endpoint = "/api/game/passport/admin";
const time = (date: string) => new Date(date).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
export default function PassportAdmin() {
  const [tab,setTab]=useState<'manage'|'recipients'>('manage');
  const fullAdmin=useAdminRole()==="admin";
  const [data, setData] = useState<AdminData | null>(null), [error, setError] = useState(""), [unauthorized, setUnauthorized] = useState(false);
  const [busy, setBusy] = useState(false), [notice, setNotice] = useState("");
  const [card, setCard] = useState(""), [lookup, setLookup] = useState<PassportLookup | null>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);
  const load = useCallback(async () => {
    const code = extractPassportCode(window.location.href, "card");
    if (code) setCard(code);
    try {
      setData(await gameRequest<AdminData>(endpoint)); setError(""); setUnauthorized(false);
      if (code) { setCard(code); setLookup(await gameRequest<PassportLookup>(endpoint, { method: "POST", body: JSON.stringify({ action: "lookup", card: code }) })); }
    } catch (e) { setError(e instanceof Error ? e.message : "Chưa tải được quản trị."); if (e instanceof GameRequestError && [401,403].includes(e.status)) setUnauthorized(true); }
  }, []);
  useEffect(() => { const timer = setTimeout(() => void load(), 0); const changed = () => { setLookup(null); setCard(""); void load(); }; window.addEventListener("hashchange", changed); return () => { clearTimeout(timer); window.removeEventListener("hashchange", changed); }; }, [load]);
  async function mutate(payload: unknown, message: string) {
    if (busy) return; setBusy(true); setError(""); setNotice("");
    try { await gameRequest(endpoint, { method: "POST", body: JSON.stringify(payload) }); setNotice(message); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Chưa lưu được thay đổi."); }
    finally { setBusy(false); }
  }
  function settings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    setLookup(null);
    void mutate({ action: "settings", collecting_open: form.has("collecting"), redeeming_open: form.has("redeeming"), minimum_stamps: String(form.get("minimum")).trim() ? Number(form.get("minimum")) : null, minimum_per_group: Object.fromEntries(passportGroups.map(group => [group.key, Number(form.get(group.key) || 0)])), reward_label: String(form.get("reward")) }, "Đã lưu cấu hình passport.");
  }
  const [lookupMode,setLookupMode] = useState<"scan"|"manual">("manual");
  useToastFeedback(error, notice);
  const inspectCode = useCallback(async (raw:string) => {
    const code=extractPassportCode(raw,"card") || (/^(?:[a-f0-9]{8}|[a-f0-9]{64}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(raw.trim())?raw.trim().toLowerCase():null);
    setLookup(null);setNotice("");
    if(!code){setError("Nhập mã hộ chiếu 8 ký tự hoặc quét QR cá nhân hợp lệ.");return;}
    setBusy(true);setCard(raw);setError("");
    window.history.replaceState(null,"",window.location.pathname+window.location.search);
    try{setLookup(await gameRequest<PassportLookup>(endpoint,{method:"POST",body:JSON.stringify({action:"lookup",card:code})}));}catch(e){setError(e instanceof Error?e.message:"Không tìm thấy hộ chiếu.");}finally{setBusy(false);}
  },[]);
  function inspect(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!busy)void inspectCode(card);}
  async function redeem() {
    const code = lookup?.passport.card_code; if (!code || busy) return;
    setBusy(true); setError("");
    try { const result = await gameRequest<{ reused: boolean }>(endpoint, { method: "POST", body: JSON.stringify({ action: "redeem", card: code }) }); setNotice(result.reused ? "Hộ chiếu này đã đổi quà trước đó. Không trao thêm quà." : "Đã xác nhận trao quà. Hộ chiếu được đánh dấu đã đổi."); setLookup(await gameRequest<PassportLookup>(endpoint, { method: "POST", body: JSON.stringify({ action: "lookup", card: code }) })); await load(); confirmRef.current?.close(); } catch (e) { setError(e instanceof Error ? e.message : "Chưa xác nhận được đổi quà."); confirmRef.current?.close(); } finally { setBusy(false); }
  }
  async function downloadWord() {
    if (busy) return;setBusy(true);setError("");setNotice("");
    try {
      const response=await fetch(endpoint+"/qr-word",{cache:"no-store"});
      if(!response.ok){const result=await response.json();throw new Error(result.error);}
      const url=URL.createObjectURL(await response.blob()),link=document.createElement("a");link.href=url;link.download="GCD2026-QR-gian-hang.docx";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("Đã tạo file Word các mã QR.");
    }catch(e){setError(e instanceof Error?e.message:"Download failed");}finally{setBusy(false);}
  }
  const canRedeem = Boolean(lookup && !lookup.passport.redemption && lookup.passport.settings.redeeming_open && passportEligible(lookup.passport));
  if (unauthorized) return <main className="passport-admin"><Link href="/game?tab=event">← Hộ chiếu tại sự kiện</Link><section><h1>Không gian ban tổ chức</h1><p>{error}</p><Link className="passport-primary" href={`/admin/login?next=/admin/passport${card ? `#card=${encodeURIComponent(card)}` : ""}`}>Đăng nhập quản trị →</Link></section></main>;
  return <main className="passport-admin"><nav><Link href="/game?tab=event">← Hộ chiếu tại sự kiện</Link>{fullAdmin && <Link href="/admin/booths">Quản trị gian hàng ↗</Link>}</nav><header><p className="game-kicker">GLOBAL CITIZENS DAY 2026 · BAN TỔ CHỨC</p><h1>Quản trị những dấu hẹn</h1><p>Mở nhận dấu, phát QR theo gian và xác nhận trao quà từ dữ liệu hộ chiếu.</p></header>{error && <p className="passport-alert" role="alert">{error}</p>}{notice && <p className="passport-notice" role="status">{notice}</p>}
    {busy && <p role="status" className="loading-action-status"><span className="loading-spinner" aria-hidden="true" /> Đang xử lý yêu cầu…</p>}
    {!data ? <section>{!error && <LoadingSkeleton variant="cards" />}<button onClick={() => void load()}>Tải lại</button></section> : <>

      <div className="passport-lookup-options" role="group" aria-label="Chọn mục quản trị hộ chiếu"><button type="button" aria-pressed={tab==='manage'} disabled={busy} onClick={()=>setTab('manage')}>Quản lý hộ chiếu</button><button type="button" aria-pressed={tab==='recipients'} disabled={busy} onClick={()=>setTab('recipients')}>Danh sách nhận quà</button></div>
      {tab==='recipients'?<>
      <div className="passport-admin-stats"><span><b>{data.total_players}</b>người đã nhận dấu</span><span><b>{data.total_stamps}</b>con dấu đã trao</span><span><b>{data.total_redemptions}</b>hộ chiếu đã đổi quà</span></div>
      <PassportRecipients revision={data.total_redemptions}/></>:<>
      <section id="doi-qua"><p className="game-kicker">QUẦY ĐỔI QUÀ</p><h2>Kiểm tra hộ chiếu</h2><p>Dùng camera điện thoại quét QR cá nhân mà người chơi xuất trình; hoặc dán liên kết/mã vào đây.</p><div className="passport-lookup-options" role="group" aria-label="Cách kiểm tra hộ chiếu"><button type="button" disabled={busy} aria-pressed={lookupMode==="scan"} onClick={()=>setLookupMode("scan")}>Quét QR người chơi</button><button type="button" disabled={busy} aria-pressed={lookupMode==="manual"} onClick={()=>setLookupMode("manual")}>Nhập mã hộ chiếu</button></div>{lookupMode==="scan"?<div className="passport-admin-scan"><PassportScanner kind="card" onScan={inspectCode} disabled={busy}/><p>Mở camera và quét QR cá nhân trên hộ chiếu của người chơi.</p></div>:<form onSubmit={inspect} className="passport-inspect"><label>Mã hộ chiếu hoặc liên kết QR<input value={card} onChange={e=>{setCard(e.target.value);setLookup(null);}} disabled={busy} maxLength={500} required placeholder="Ví dụ: A1B2C3D4" autoComplete="off" spellCheck={false}/></label><button disabled={busy} aria-busy={busy} className="passport-primary">Kiểm tra hộ chiếu</button></form>}
        {lookup && <div className="passport-lookup"><h3>{lookup.player.display_name}</h3><p>Mã {lookup.player.id.slice(0,8).toUpperCase()} · <b>{lookup.passport.count} dấu</b></p>{lookup.passport.redemption ? <p className="passport-alert">Đã đổi {lookup.passport.redemption.reward_label} lúc {time(lookup.passport.redemption.redeemed_at)}.</p> : <p>{canRedeem ? "Đủ điều kiện nhận quà." : "Chưa đủ dấu hoặc chưa mở đổi quà."}</p>}<PassportRequirementProgress passport={lookup.passport} /><ul className="passport-visited-cards">{sortPassportStations(lookup.passport.stations).filter(s => s.received_at).map(s => <li key={s.id}><PassportSeal state="visited" code={s.code} />{s.code}<small>{time(s.received_at!)}</small></li>)}</ul>{fullAdmin && <button disabled={busy || !canRedeem} className="passport-primary" onClick={() => confirmRef.current?.showModal()}>Xác nhận trao quà</button>}</div>}
      </section>

      {fullAdmin && <section><h2>Điều phối sự kiện</h2><form onSubmit={settings} key={JSON.stringify(data.settings)}><div className="passport-form-grid"><label><input type="checkbox" name="collecting" defaultChecked={data.settings.collecting_open} /> Mở nhận dấu</label><label><input type="checkbox" name="redeeming" defaultChecked={data.settings.redeeming_open} /> Mở đổi quà</label><label>Tổng số dấu tối thiểu (tùy chọn)<input type="number" name="minimum" min={1} max={1000} defaultValue={data.settings.minimum_stamps ?? ""} placeholder="Chưa chốt" /></label>{passportGroups.map(group => <label key={group.key}>{group.label} {group.key === "minigame" ? "" : "— số dấu tối thiểu"}<input type="number" name={group.key} min={0} max={group.maximum} defaultValue={data.settings.minimum_per_group?.[group.key] || 0} /></label>)}<label>Tên quà tặng<input name="reward" required maxLength={120} defaultValue={data.settings.reward_label} /></label></div><p>Người chơi phải đạt tất cả các mốc đã đặt. Nhập 0 để không yêu cầu nhóm đó. Ví dụ: 3 dấu thương mại và 3 dấu văn hoá. Mốc tổng là tùy chọn; cần ít nhất một yêu cầu trước khi mở đổi quà.</p><button disabled={busy} className="passport-primary">Lưu cấu hình</button></form></section>}
      <section><div className="passport-list-heading"><div><h2>QR theo gian hàng</h2><p>In hoặc tải QR để đặt đúng tại gian tương ứng.</p></div><div>{fullAdmin && <button disabled={busy} onClick={() => void mutate({ action: "sync" }, "Đã đồng bộ các vị trí gian hàng mới.")}>Đồng bộ gian hàng</button>}<button disabled={busy} onClick={() => void downloadWord()}>Tải tất cả mã QR</button></div></div><div className="passport-admin-stations">{sortPassportStations(data.stations).map(station => <Station key={`${station.id}:${station.qr_token}:${station.enabled}:${station.title}`} station={station} busy={busy} onSave={mutate} />)}</div></section>
      {fullAdmin && <dialog ref={confirmRef} className="passport-confirm"><h2>Xác nhận trao quà?</h2><p>{lookup?.player.display_name} · {lookup?.passport.count} dấu</p><p>Quà: {lookup?.passport.settings.reward_label}. Chỉ xác nhận khi thực sự trao quà cho người chơi.</p><button disabled={busy} className="passport-primary" onClick={() => void redeem()}>Đã trao quà, xác nhận</button><button disabled={busy} onClick={() => confirmRef.current?.close()}>Quay lại kiểm tra</button></dialog>}
      </>}
    </>}
  </main>;
}
function Station({ station, busy, onSave }: { station: AdminStation; busy: boolean; onSave: (payload: unknown, message: string) => Promise<void> }) {
  const fullAdmin=useAdminRole()==="admin";
  function save(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); void onSave({ action: "station", id: station.id, title: String(form.get("title")), enabled: form.has("enabled"), rotate: form.has("rotate") }, `Đã cập nhật gian ${station.code}.`); }
  return <article className="passport-admin-station"><div><b>{station.code}</b><h3>{station.name}</h3><small>{station.zone} · {station.visits} lượt ghé</small></div><a className="passport-qr-download" href={`/api/game/passport/admin/qr/${station.id}?format=png&download`}>Tải mã QR PNG ↓</a><details><summary>Xem và tải QR</summary><Image src={`/api/game/passport/admin/qr/${station.id}`} alt={`QR nhận dấu ${station.code}`} width={180} height={180} unoptimized /><a href={`/api/game/passport/admin/qr/${station.id}?download`}>Tải QR SVG ↓</a></details>{fullAdmin && <form onSubmit={save}><label>Tên riêng trên passport<input name="title" defaultValue={station.title || ""} maxLength={120} placeholder={station.name} /></label><label><input type="checkbox" name="enabled" defaultChecked={station.enabled} /> Bật nhận dấu</label><label><input type="checkbox" name="rotate" /> Thay mã QR</label><small>Thay mã sẽ vô hiệu QR cũ đã in, giữ nguyên dấu đã nhận.</small><button disabled={busy}>Lưu gian</button></form>}</article>;
}
