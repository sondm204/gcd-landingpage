"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type content from "@/plus/content.json";
import { Link } from "@/i18n/navigation";
import styles from "./academy.module.css";

const links = [
  ["tu-duy", "Tư duy"], ["action-framework", "Action Framework 2.0"],
  ["cap-do", "Cấp độ & VED"], ["he-sinh-thai", "Excom & 5 Ban"],
  ["van-hanh", "Đề xuất & Họp tuần"], ["checklist", "Checklist"],
];

export function AcademyHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return <header className={styles.header} onKeyDown={event => {
    if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); }
  }}>
    <div className={`${styles.container} ${styles.headerInner}`}>
      <Link href="/" className={styles.brand} aria-label="JCI Thăng Long — về trang chủ Global Citizens Day"><Image src="/images/logo_ThangLong.png" alt="JCI Thăng Long" width={108} height={48} /><span>ED Không Cô Đơn</span></Link>
      <button type="button" className={styles.printButton} onClick={() => window.print()}>In / Lưu PDF</button>
      <button type="button" ref={toggle} className={styles.menuToggle} aria-label={open ? "Đóng menu" : "Mở menu"} aria-expanded={open} aria-controls="academy-navigation" onClick={() => setOpen(value => !value)}>{open ? "✕" : "☰"}</button>
    </div>
    <nav id="academy-navigation" aria-label="Nội dung đào tạo ED" className={`${styles.navigation} ${open ? styles.menuOpen : ""}`}>
      <div className={styles.container}>{links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}</div>
    </nav>
  </header>;
}

export function Framework({ steps }: { steps: typeof content.actionFramework.steps }) {
  const [active, setActive] = useState(2);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  return <div className={styles.framework}>
    <div role="tablist" aria-label="6 bước JCI Action Framework 2.0" className={styles.frameworkTabs}>
      {steps.map((step, i) => <button type="button" key={step.code} ref={element => { tabs.current[i] = element; }} id={`step-tab-${step.code}`} role="tab" aria-selected={active === i} aria-controls={`step-panel-${step.code}`} tabIndex={active === i ? 0 : -1} onClick={() => setActive(i)} onKeyDown={event => {
        let next = active;
        if (event.key === "ArrowRight") next = (active + 1) % steps.length;
        else if (event.key === "ArrowLeft") next = (active + steps.length - 1) % steps.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = steps.length - 1;
        else return;
        event.preventDefault(); setActive(next); tabs.current[next]?.focus();
      }}><span className={styles.stepNumber}>{step.step}</span><strong>{step.code}</strong><span>{step.viName}</span>{"parallel" in step && step.parallel && <small>Song song ↔</small>}</button>)}
    </div>
    {steps.map((step, i) => <div key={step.code} role="tabpanel" tabIndex={0} id={`step-panel-${step.code}`} aria-labelledby={`step-tab-${step.code}`} className={`${styles.stepPanel} ${active !== i ? styles.inactivePanel : ""}`}>
      <p className={styles.stepCaption}>Bước {step.step} / {steps.length}{"parallel" in step && step.parallel ? " · Design ↔ Engage" : ""}</p>
      <h3>{step.code} · {step.viName}</h3><p>{step.summary}</p>
      <div className={styles.deliverable}><strong>Kết quả cần có</strong><p>{step.deliverable}</p></div>
    </div>)}
  </div>;
}

export function Ecosystem({ data }: { data: typeof content.step3_ecosystem }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return <div>
    <div className={styles.ecoTabs} role="tablist" aria-label="Vai trò trong hệ sinh thái Chapter">
      {["5 Ban chức năng", "5 Vị trí Excom"].map((label, i) => <button type="button" ref={node => { refs.current[i] = node; }} role="tab" key={label} id={`eco-tab-${i}`} aria-controls={`eco-panel-${i}`} aria-selected={active === i} tabIndex={active === i ? 0 : -1} onClick={() => setActive(i)} onKeyDown={event => {
        if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
          event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - active;
          setActive(next); refs.current[next]?.focus();
        }
      }}>{label}</button>)}
    </div>
    <div className={styles.twoColumns}>
      <div role="tabpanel" tabIndex={0} id="eco-panel-0" aria-labelledby="eco-tab-0" className={`${styles.ecoPanel} ${active !== 0 ? styles.mobileHidden : ""}`}>
        <h3>5 Ban chức năng</h3><p className={styles.ecoLead}>Chuyên môn rõ ràng, phối hợp xuyên suốt.</p>
        {data.committees.map(team => <article key={team.id} className={styles.roleRow}><div><h4>{team.name}</h4><small>{team.enName}</small></div><p>{team.tasks}</p></article>)}
      </div>
      <div role="tabpanel" tabIndex={0} id="eco-panel-1" aria-labelledby="eco-tab-1" className={`${styles.ecoPanel} ${active !== 1 ? styles.mobileHidden : ""}`}>
        <h3>5 Vị trí Excom</h3><p className={styles.ecoLead}>Gõ đúng cửa để nhận đúng sự hỗ trợ.</p>
        {data.excomRoles.map(role => <article key={role.code} className={styles.roleRow}><div><strong className={styles.roleCode}>{role.code}</strong><h4>{role.title}</h4></div><p>{role.support}</p></article>)}
      </div>
    </div>
  </div>;
}

const storageKey = "jci_ed_checklist_v1";
function readChecklist(count: number): boolean[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "null");
    if (Array.isArray(value)) return Array.from({ length: count }, (_, i) => value[i] === true);
  } catch { /* Unavailable or malformed storage starts with an empty checklist. */ }
  return Array<boolean>(count).fill(false);
}

export function ReadinessChecklist({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  useEffect(() => {
    // Read browser-only persistence after hydration, without overwriting saved progress.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChecked(readChecklist(items.length));
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) setChecked(readChecklist(items.length));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [items.length]);
  const count = checked.filter(Boolean).length;
  const percentage = Math.round(count / items.length * 100);
  function save(next: boolean[]) {
    setChecked(next);
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setSaveError(false); }
    catch { setSaveError(true); }
  }
  return <div className={styles.checklist}>
    <div className={styles.checklistHeading}><div><strong className={styles.percentage}>{percentage}%</strong><p role="status" aria-live="polite">{count}/{items.length} việc đã hoàn thành</p></div><button type="button" className={styles.resetButton} disabled={!ready || count === 0} onClick={() => save(items.map(() => false))}>Bỏ chọn tất cả</button></div>
    <progress className={styles.progress} max={items.length} value={count} aria-label="Tiến độ sẵn sàng của ED" />
    <div className={styles.checklistItems}>{items.map((item, i) => <label key={item} className={checked[i] ? styles.checkedItem : undefined}><input type="checkbox" disabled={!ready} checked={checked[i]} onChange={() => save(checked.map((value, index) => index === i ? !value : value))} /><span>{item}</span></label>)}</div>
    <p className={styles.storageNote} role="status">{saveError ? "Trình duyệt chưa cho phép lưu tiến độ. Lựa chọn hiện tại được giữ đến khi bạn rời trang." : "Lưu riêng trên trình duyệt này, không gửi lên hệ thống."}</p>
  </div>;
}
