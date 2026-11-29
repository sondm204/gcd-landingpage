"use client";
import {useLocale} from "next-intl";
export default function LoadingSkeleton({variant="panel",label}:{variant?:"panel"|"table"|"cards"|"map";label?:string}){
 const en=useLocale()==="en";
 return <div className={`loading-skeleton loading-skeleton-${variant}`} role="status" aria-label={label||(en?"Loading data…":"Đang tải dữ liệu…")}><span className="loading-skeleton-label">{label||(en?"Loading data…":"Đang tải dữ liệu…")}</span><div aria-hidden="true" className="loading-skeleton-content">{variant==="map"?<><span className="loading-skeleton-block loading-skeleton-map"/><span className="loading-skeleton-block loading-skeleton-line"/></>:Array.from({length:variant==="table"?6:variant==="cards"?4:3},(_,i)=><div key={i} className="loading-skeleton-row"><span className="loading-skeleton-block"/><span className="loading-skeleton-block"/><span className="loading-skeleton-block"/></div>)}</div></div>;
}
