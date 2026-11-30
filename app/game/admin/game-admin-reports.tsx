"use client";
import { useEffect,useState,type FormEvent } from "react";
import { useLocale } from "next-intl";
import { gameIds,gameNames,type Leader } from "@/lib/games/types";
import LoadingSkeleton from "@/app/components/loading-skeleton";
import { useToastFeedback } from "@/app/components/toast-provider";
import "./game-admin-reports.css";
type Account={id:string;display_name:string;phone:string;created_at:string};
type Report={entries:(Account|Leader)[];total:number;page_size:number};
export default function GameAdminReports(){
 const en=useLocale()==='en';
 const [view,setView]=useState<'accounts'|'leaderboard'>('leaderboard'),[game,setGame]=useState('total'),[page,setPage]=useState(1),[draft,setDraft]=useState(''),[q,setQ]=useState(''),[revision,setRevision]=useState(0);
 const [data,setData]=useState<Report|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useToastFeedback(error);
 useEffect(()=>{
  const controller=new AbortController();
  async function load(){setLoading(true);setError('');try{
   const params=new URLSearchParams({view,game,q,page:String(page)});
   const response=await fetch(`/api/game/admin/reports?${params}`,{cache:'no-store',signal:controller.signal}),result=await response.json();
   if(!response.ok)throw Error(result.error||'Request failed');
   if(!controller.signal.aborted){const last=Math.max(1,Math.ceil(result.total/result.page_size));if(page>last){setPage(last);return;}setData(result);}
  }catch(e){if(!controller.signal.aborted){setError((e as Error).message);setData(null);}}finally{if(!controller.signal.aborted)setLoading(false);}}
  void load();return()=>controller.abort();
 },[view,game,q,page,revision]);
 const pages=Math.max(1,Math.ceil((data?.total||0)/(data?.page_size||20)));
 function search(e:FormEvent){e.preventDefault();setQ(draft.trim());setPage(1);setRevision(n=>n+1);}
 return <section className="game-admin-reports"><h2>{en?'Players & rankings':'Người chơi & bảng xếp hạng'}</h2><div className="game-report-tabs" role="group" aria-label={en?'Report type':'Loại báo cáo'}>{(['leaderboard','accounts'] as const).map(tab=><button key={tab} aria-pressed={view===tab} onClick={()=>{setView(tab);setPage(1);setData(null);}}>{tab==='leaderboard'?(en?'Leaderboard':'Bảng xếp hạng'):(en?'Registered accounts':'Tài khoản đăng ký')}</button>)}</div>
 <div className="game-report-toolbar">{view==='leaderboard'?<label>{en?'Ranking':'Xếp hạng theo'}<select value={game} onChange={e=>{setGame(e.target.value);setPage(1);}}><option value="total">{en?'Total score':'Tổng điểm'}</option>{gameIds.map(id=><option key={id} value={id}>{gameNames[id]}</option>)}</select></label>:<form onSubmit={search}><label>{en?'Find an account':'Tìm tài khoản'}<input type="search" value={draft} maxLength={100} onChange={e=>setDraft(e.target.value)} placeholder={en?'Display name or phone':'Tên hiển thị hoặc số điện thoại'}/></label><button>{en?'Search':'Tìm kiếm'}</button></form>}<button type="button" disabled={loading} onClick={()=>setRevision(n=>n+1)}>{en?'Refresh':'Tải lại'}</button></div>
 {view==='leaderboard'&&<p>{en?'Total score sums the best result from each game.':'Tổng điểm cộng kết quả cao nhất của mỗi game.'}</p>}
 {error&&<p role="alert">{error}</p>}
 <div className="game-report-table" tabIndex={0} role="region" aria-label={en?'Game report':'Báo cáo game'} aria-busy={loading}>{loading?<LoadingSkeleton variant="table"/>:<table><thead><tr>{(view==='leaderboard'?[en?'Rank':'Hạng',en?'Player':'Người chơi',en?'Score':'Điểm',...gameIds.map(id=>gameNames[id])]:[en?'Player':'Tên hiển thị',en?'Phone':'Số điện thoại',en?'Registered at':'Ngày đăng ký']).map(label=><th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{data?.entries.map(entry=>'rank' in entry?<tr key={entry.player_id}><td>{entry.rank}</td><th scope="row">{entry.display_name}</th><td><strong>{entry.score}</strong></td>{gameIds.map(id=><td key={id}>{entry.best_scores?.[id]??'—'}</td>)}</tr>:<tr key={entry.id}><th scope="row">{entry.display_name}</th><td>{entry.phone}</td><td>{new Date(entry.created_at).toLocaleString(en?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</td></tr>)}{!data?.entries.length&&<tr><td colSpan={view==='leaderboard'?8:3}>{en?'No matching data.':'Chưa có dữ liệu phù hợp.'}</td></tr>}</tbody></table>}</div>
 <nav className="game-report-pagination" aria-label={en?'Report pagination':'Phân trang báo cáo'}><span>{en?'Page':'Trang'} {page}/{pages} · {data?.total||0} {en?'records':'kết quả'}</span><div><button disabled={loading||page===1} onClick={()=>setPage(n=>n-1)}>{en?'Previous':'Trước'}</button><button disabled={loading||page>=pages} onClick={()=>setPage(n=>n+1)}>{en?'Next':'Sau'}</button></div></nav></section>;
}
