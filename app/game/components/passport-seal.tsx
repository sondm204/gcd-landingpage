"use client";
import {useId} from "react";
import {useLocale} from "next-intl";
import "./passport-seal.css";

export default function PassportSeal({state="visited",code,celebrate=false}:{state?:"visited"|"unvisited"|"pending"|"brand";code?:string;celebrate?:boolean}){
 const id=useId().replaceAll(':',''),en=useLocale()==='en';
 const label=state==='brand'?'ODYSSEY':state==='visited'?(en?'VISITED':'ĐÃ GHÉ'):state==='pending'?(en?'VERIFYING':'ĐANG NHẬN'):(en?'NOT VISITED':'CHƯA GHÉ');
 return <svg className="heritage-seal" data-state={state} data-celebrate={celebrate} viewBox="0 0 180 180" role="img" aria-label={`${en?'Heritage passport':'Hộ chiếu di sản'} · Global Citizens Day 2026 · ${label}${code?` · ${code}`:''}`}>
  <defs><path id={`${id}-top`} d="M20 90a70 70 0 0 1 140 0"/><path id={`${id}-bottom`} d="M20 90a70 70 0 0 0 140 0"/></defs>
  <circle className="heritage-seal-paper" cx="90" cy="90" r="87"/>
  <circle className="heritage-seal-border" cx="90" cy="90" r="86"/><circle className="heritage-seal-gold" cx="90" cy="90" r="80"/><circle className="heritage-seal-inner" cx="90" cy="90" r="61"/>
  <g className="heritage-seal-ticks">{Array.from({length:36},(_,i)=><path key={i} d="M90 6v3" transform={`rotate(${i*10} 90 90)`}/>)}</g>
  <text className="heritage-seal-ring"><textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">GLOBAL CITIZENS DAY 2026</textPath></text>
  <text className="heritage-seal-ring heritage-seal-slogan"><textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">VIETNAM ROOTS · GLOBAL MINDS</textPath></text>
  <g className="heritage-seal-world" fill="none"><circle cx="90" cy="68" r="24"/><ellipse cx="90" cy="68" rx="11" ry="24"/><path d="M66 68h48M71 54c12 6 26 6 38 0M71 82c12-6 26-6 38 0"/><ellipse className="heritage-seal-orbit" cx="90" cy="68" rx="34" ry="10" transform="rotate(-25 90 68)"/></g>
  <path className="heritage-seal-star" d="M90 48c3 12 5 14 17 17-12 3-14 5-17 17-3-12-5-14-17-17 12-3 14-5 17-17Z"/>
  <g className="heritage-seal-lotus" fill="none"><path d="M90 101c-9-3-17-11-16-20 9 2 15 9 16 20Zm0 0c9-3 17-11 16-20-9 2-15 9-16 20Zm0 0c-15 0-24-6-27-15 13-1 22 5 27 15Zm0 0c15 0 24-6 27-15-13-1-22 5-27 15Z"/><path d="M75 105h30"/></g>
  <text x="90" y="125" textAnchor="middle" className={`heritage-seal-status ${state==='brand'?'is-brand':''}`}>{label}</text>
  <text x="90" y="139" textAnchor="middle" className="heritage-seal-code">{code||'HERITAGE PASSPORT'}</text>
  <path className="heritage-seal-side" d="m20 94 3-3 3 3-3 3Zm134 0 3-3 3 3-3 3Z"/>
 </svg>;
}
