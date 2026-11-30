import { connection } from "next/server";
import { z } from "zod";
import { gameIds } from "@/lib/games/types";
import { normalizePhone } from "@/lib/games/validation";
import { BoothError,json,requireAdmin,responseError,serviceClient } from "@/lib/booths/server";
const schema=z.object({view:z.enum(['accounts','leaderboard']).default('accounts'),game:z.enum(['total',...gameIds]).default('total'),q:z.string().trim().max(100).default(''),page:z.coerce.number().int().min(1).max(10000).default(1)});
export async function GET(request:Request){
 await connection();
 try{
  await requireAdmin();
  const input=schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if(!input.success)throw new BoothError(400,'Bộ lọc không hợp lệ.');
  const {view,game,q,page}=input.data,db=serviceClient();
  if(view==='leaderboard'){
   if(page>201)throw new BoothError(400,'Trang bảng xếp hạng không hợp lệ.');
   const {data,error}=await db.rpc('game_leaderboard',{p_game:game==='total'?null:game,p_offset:(page-1)*50});
   if(error)throw new BoothError(503,'Chưa tải được bảng xếp hạng.');
   return json({entries:data||[],total:Number(data?.[0]?.total_rows||0),page_size:50});
  }
  let query=db.from('game_players').select('id,display_name,phone,created_at',{count:'exact'}).order('created_at',{ascending:false}).order('id');
  if(q){
   const safe=q.replace(/[^\p{L}\p{N}+@.\s-]/gu,' ').trim();
   const phone=/^[+\d\s().-]+$/.test(q)?normalizePhone(q):safe;
   query=query.or(`display_name.ilike."%${safe}%",phone.ilike."%${safe}%",phone.ilike."%${phone}%"`);
  }
  const {data,count,error}=await query.range((page-1)*20,page*20-1);
  if(error)throw new BoothError(503,'Chưa tải được tài khoản game.');
  return json({entries:data||[],total:count||0,page_size:20});
 }catch(error){return responseError(error);}
}
