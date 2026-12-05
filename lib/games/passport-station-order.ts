// Keep booth groups together, independent of their database insertion IDs.
const groups = ['TM', 'TT', 'VH'];
export function sortPassportStations<T extends {code:string}>(stations:readonly T[]):T[]{
 return [...stations].sort((a,b)=>{
  const prefix=(code:string)=>code.trim().toUpperCase().match(/^[^\d]+/)?.[0]||'';
  const rank=(code:string)=>{const index=groups.indexOf(prefix(code));return index<0?groups.length:index;};
  return rank(a.code)-rank(b.code)||a.code.localeCompare(b.code,'vi',{numeric:true,sensitivity:'base'});
 });
}
