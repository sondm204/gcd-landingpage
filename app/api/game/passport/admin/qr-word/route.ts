import {sortPassportStations} from "@/lib/games/passport-station-order";
import { connection } from "next/server";
import { gameDb,gameError,GameError } from "@/lib/games/server";
import { passportAdmin,passportDbError,passportUrl } from "@/lib/games/passport-server";
import { passportWord } from "@/lib/games/passport-word";
import type { PassportAdmin } from "@/lib/games/passport-types";
export async function GET(request:Request){
 await connection();
 try{
  const admin=await passportAdmin();
  const {data,error}=await gameDb().rpc('event_passport_admin_state',{p_admin:admin.id});
  if(error)passportDbError(error);
  const stations=sortPassportStations((data as PassportAdmin).stations).filter(station=>station.enabled&&station.active);
  if(!stations.length)throw new GameError(409,'Chưa có gian nào đang bật nhận dấu để tải QR.');
  const buffer=await passportWord(stations.map(station=>({code:station.code,name:station.name,url:passportUrl(request,station.qr_token,'station')})));
  return new Response(new Uint8Array(buffer),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':'attachment; filename="GCD2026-QR-gian-hang.docx"','Cache-Control':'no-store, private'}});
 }catch(error){return gameError(error);}
}
