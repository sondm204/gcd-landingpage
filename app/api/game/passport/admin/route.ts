import { requireAdmin } from "@/lib/booths/server";
import { connection } from "next/server";
import { z } from "zod";
import { gameBody, gameDb, gameError, gameJson, gameOrigin, GameError } from "@/lib/games/server";
import { passportAdmin, passportDbError } from "@/lib/games/passport-server";
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("settings"), collecting_open: z.boolean(), redeeming_open: z.boolean(), minimum_stamps: z.number().int().min(1).max(1000).nullable(), minimum_per_group: z.object({ commercial: z.number().int().min(0).max(24).optional(), cultural: z.number().int().min(0).max(5).optional(), sponsor: z.number().int().min(0).max(8).optional(), cultural_or_sponsor: z.number().int().min(0).max(13).optional(), minigame: z.number().int().min(0).max(5).optional() }).strict().default({}), reward_label: z.string().trim().min(1).max(120) }).strict(),
  z.object({ action: z.literal("station"), id: z.number().int().positive().max(32767), enabled: z.boolean(), title: z.string().trim().max(120), rotate: z.boolean() }).strict(),
  z.object({ action: z.literal("sync") }).strict(),
  z.object({ action: z.literal("lookup"), card: z.string().trim().toLowerCase().regex(/^(?:[a-f0-9]{8}|[a-f0-9]{64}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/) }).strict(),
  z.object({ action: z.literal("redeem"), card: z.string().regex(/^[a-f0-9]{64}$/) }).strict(),
]);
export async function GET(request: Request) {
  await connection();
  try { const admin = await passportAdmin(); const { data, error } = await gameDb().rpc("event_passport_admin_state", { p_admin: admin.id }); if (error) passportDbError(error); return gameJson({ ...data, qr_origin: new URL(process.env.SITE_URL || request.url).origin }); } catch (error) { return gameError(error); }
}
export async function POST(request: Request) {
  try {
    gameOrigin(request); const admin = await passportAdmin(); const input = schema.safeParse(await gameBody(request));
    if (!input.success) throw new GameError(400, "Kiểm tra lại thông tin quản trị passport.");
    const value = input.data; if(value.action!=="lookup") {try{await requireAdmin();}catch{throw new GameError(403,"Forbidden");}} const db = gameDb();
    if (value.action === "lookup" && value.card.length !== 64) {
      let query = db.from("game_players").select("passport_code");
      query = value.card.length === 8 ? query.gte("id",`${value.card}-0000-0000-0000-000000000000`).lte("id",`${value.card}-ffff-ffff-ffff-ffffffffffff`) : query.eq("id",value.card);
      const {data: matches,error} = await query.limit(2);
      if(error)throw new GameError(503,"Chưa tra cứu được hộ chiếu. Vui lòng thử lại.");
      if(!matches?.length)throw new GameError(404,"Không tìm thấy hộ chiếu với mã này.");
      if(matches.length>1)throw new GameError(409,"Mã ngắn trùng nhiều hộ chiếu. Hãy quét QR cá nhân để xác định đúng người chơi.");
      value.card = matches[0].passport_code;
    }
    if (value.action === "settings" && value.redeeming_open && value.minimum_stamps === null && !Object.values(value.minimum_per_group).some(count => count > 0)) throw new GameError(400, "Cần đặt số dấu tối thiểu trước khi mở đổi quà.");
    const response = value.action === "settings" ? await db.rpc("event_passport_configure_groups", { p_admin: admin.id, p_collecting: value.collecting_open, p_redeeming: value.redeeming_open, p_minimum: value.minimum_stamps, p_reward: value.reward_label, p_groups: Object.fromEntries(Object.entries(value.minimum_per_group).filter(([,count]) => count > 0)) })
      : value.action === "station" ? await db.rpc("event_passport_station_update", { p_admin: admin.id, p_id: value.id, p_enabled: value.enabled, p_title: value.title, p_rotate: value.rotate })
      : value.action === "sync" ? await db.rpc("event_passport_sync", { p_admin: admin.id })
      : await db.rpc(value.action === "lookup" ? "event_passport_lookup" : "event_passport_redeem", { p_admin: admin.id, p_card: value.card });
    if (response.error) passportDbError(response.error);
    return gameJson(response.data ?? { ok: true });
  } catch (error) { return gameError(error); }
}
