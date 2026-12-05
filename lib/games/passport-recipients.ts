import 'server-only';
import {gameDb,GameError} from './server';
export type RewardRegistration={reference:string;full_name:string;birth_date:string;email:string;facebook_url:string|null;is_jci:boolean;chapter:string;checked_in_at:string|null};
export type RewardRecipient={player_id:string;stamp_count:number;reward_label:string;redeemed_at:string;redeemed_by:string;game_players:{display_name:string;phone:string};registration:RewardRegistration|null};
export function recipientQuery(cutoff:string){
 return gameDb().from('event_passport_redemptions').select('player_id,stamp_count,reward_label,redeemed_at,redeemed_by,game_players!inner(display_name,phone)',{count:'exact'}).lte('redeemed_at',cutoff).order('redeemed_at',{ascending:false}).order('player_id');
}
export async function matchRecipientRegistrations(rows:Omit<RewardRecipient,'registration'>[]):Promise<RewardRecipient[]>{
 if(!rows.length)return [];
 const phones=[...new Set(rows.map(row=>row.game_players.phone))];
 const {data,error}=await gameDb().from('event_registrations').select('reference,full_name,birth_date,phone,email,facebook_url,is_jci,chapter,checked_in_at').in('phone',phones).is('deleted_at',null);
 if(error)throw new GameError(503,'Chưa đối chiếu được thông tin đăng ký.');
 const registrations=new Map((data||[]).map(row=>[row.phone,row]));
 return rows.map(row=>({...row,registration:registrations.get(row.game_players.phone)||null}));
}
