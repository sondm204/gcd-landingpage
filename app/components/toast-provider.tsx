"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { useCopy } from "@/i18n/copy";
import "../toast.css";

type Toast = { id: number; message: string; tone: "success" | "error" };
type Notify = (message: string, tone?: Toast["tone"]) => void;
const ToastContext = createContext<Notify>(() => {});

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const sequence = useRef(0);
  const notify = useCallback<Notify>((message, tone = "success") => {
    if (!message.trim()) return;
    const item = { id: ++sequence.current, message, tone };
    setItems(current => [...current.filter(existing => existing.message !== message), item].slice(-4));
  }, []);
  const dismiss = useCallback((id: number) => setItems(current => current.filter(item => item.id !== id)), []);
  return <ToastContext.Provider value={notify}>{children}<div className="site-toasts" aria-label={useLocale() === "en" ? "Notifications" : "Thông báo"}>{items.map(item => <ToastItem key={item.id} item={item} dismiss={dismiss} />)}</div></ToastContext.Provider>;
}

function ToastItem({ item, dismiss }: { item: Toast; dismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  const en = useLocale() === "en", t = useCopy();
  useEffect(() => { if (paused) return; const timer = setTimeout(() => dismiss(item.id), item.tone === "error" ? 9000 : 6000); return () => clearTimeout(timer); }, [item.id, item.tone, paused, dismiss]);
  return <div className="site-toast" data-tone={item.tone} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
    <span className="site-toast-icon" aria-hidden="true">{item.tone === "success" ? "✓" : "!"}</span>
    <div role={item.tone === "error" ? "alert" : "status"} aria-atomic="true"><strong>{item.tone === "success" ? (en ? "Completed" : "Thành công") : (en ? "Please check" : "Cần kiểm tra")}</strong><p>{t(item.message)}</p></div>
    <button type="button" onClick={() => dismiss(item.id)} aria-label={en ? "Dismiss notification" : "Đóng thông báo"}>×</button>
  </div>;
}

export const useToast = () => useContext(ToastContext);

/** Keep inline form feedback while also making asynchronous results visible. */
export function useToastFeedback(error?: string, success?: string) {
  const notify = useToast();
  useEffect(() => { if (error) notify(error, "error"); }, [error, notify]);
  useEffect(() => { if (success) notify(success, "success"); }, [success, notify]);
}
