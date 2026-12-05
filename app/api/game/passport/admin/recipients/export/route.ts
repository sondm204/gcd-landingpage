import {connection} from 'next/server';
import {passportAdmin} from '@/lib/games/passport-server';
import {gameError} from '@/lib/games/server';
import {recipientQuery,matchRecipientRegistrations,type RewardRecipient} from '@/lib/games/passport-recipients';
import {exportRows} from '@/lib/admin/queries';
import {excelFile,excelResponse,exportDate} from '@/lib/admin/excel';
export async function GET(){
 await connection();
 try{
  await passportAdmin();const cutoff=new Date().toISOString();
  const raw=await exportRows((start,end)=>recipientQuery(cutoff).range(start,end));
  const rows:RewardRecipient[]=[];
  for(let i=0;i<raw.length;i+=200)rows.push(...await matchRecipientRegistrations(raw.slice(i,i+200) as unknown as Omit<RewardRecipient,'registration'>[]));
  const headers=['Mã hộ chiếu','Tên hiển thị','Số điện thoại','Quà đã xác nhận','Số dấu khi nhận','Thời gian xác nhận','Mã đăng ký','Họ và tên','Ngày sinh','Email','Facebook','Hoạt động JCI','Chapter','Thời gian check-in','ID người xác nhận'];
  const bytes=await excelFile('Da nhan qua',headers.map(header=>({header,width:28})),rows.map(row=>{const r=row.registration;return [row.player_id.slice(0,8).toUpperCase(),row.game_players.display_name,row.game_players.phone,row.reward_label,row.stamp_count,exportDate(row.redeemed_at),r?.reference||'',r?.full_name||'',exportDate(r?.birth_date,true),r?.email||'',r?.facebook_url||'',r?(r.is_jci?'Có':'Không'):'',r?.chapter||'',exportDate(r?.checked_in_at),row.redeemed_by];}),JSON.stringify({cutoff}));
  return excelResponse(bytes,'passport-recipients');
 }catch(error){return gameError(error);}
}
