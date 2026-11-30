import { createHmac,timingSafeEqual } from "node:crypto";
import { serviceClient } from "@/lib/booths/server";
export async function POST(request:Request){
 const secret=process.env.RESEND_WEBHOOK_SECRET;
 if(!secret)return new Response(null,{status:503});
 const id=request.headers.get('svix-id')||'',timestamp=request.headers.get('svix-timestamp')||'',signature=request.headers.get('svix-signature')||'';
 if(!id||!/^\d+$/.test(timestamp)||Math.abs(Date.now()/1000-Number(timestamp))>300)return new Response(null,{status:401});
 const body=await request.text();if(body.length>100000)return new Response(null,{status:413});
 const expected=createHmac('sha256',Buffer.from(secret.replace(/^whsec_/,''),'base64')).update(`${id}.${timestamp}.${body}`).digest();
 if(!signature.split(' ').some(part=>{const [version,value]=part.split(',');if(version!=='v1'||!value)return false;const received=Buffer.from(value,'base64');return received.length===expected.length&&timingSafeEqual(received,expected);}))return new Response(null,{status:401});
 try{
  const event=JSON.parse(body);if(!['email.delivered','email.bounced'].includes(event.type))return new Response(null,{status:204});
  if(typeof event.data?.email_id!=='string')return new Response(null,{status:400});
  const delivered=event.type==='email.delivered';
  const {error}=await serviceClient().from('event_registrations').update({email_status:delivered?'delivered':'bounced',email_delivered_at:delivered?new Date().toISOString():null}).eq('email_provider_id',event.data.email_id).is('deleted_at',null);
  return new Response(null,{status:error?503:204});
 }catch{return new Response(null,{status:400});}
}
