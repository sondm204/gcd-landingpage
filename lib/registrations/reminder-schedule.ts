export const REMINDER_DUE_AT='2026-12-05T02:00:00.000Z'; // 09:00 Asia/Ho_Chi_Minh
export const REMINDER_PREPARE_AT='2026-12-01T00:00:00.000Z';
export function reminderIsDue(now=new Date()){
 return now.getTime()>=Date.parse(REMINDER_PREPARE_AT)&&now.getTime()<Date.parse(REMINDER_DUE_AT);
}
