import {connection} from 'next/server';
import {z} from 'zod';
import {passportAdmin} from '@/lib/games/passport-server';
import {gameError,gameJson,GameError} from '@/lib/games/server';
import {recipientQuery,matchRecipientRegistrations,type RewardRecipient} from '@/lib/games/passport-recipients';
export async function GET(request:Request){
 await connection();
 try{
  await passportAdmin();
  const parsed=z.coerce.number().int().min(1).max(10000).safeParse(new URL(request.url).searchParams.get('page')||1);
  if(!parsed.success)throw new GameError(400,'Trang không hợp lệ.');
  const page=parsed.data,size=20;
  const {data,error,count}=await recipientQuery(new Date().toISOString()).range((page-1)*size,page*size-1);
  if(error)throw new GameError(503,'Chưa tải được danh sách nhận quà.');
  const rows=await matchRecipientRegistrations(data as unknown as Omit<RewardRecipient,'registration'>[]||[]);
  return gameJson({rows,total:count||0,page,page_size:size});
 }catch(error){return gameError(error);}
}
