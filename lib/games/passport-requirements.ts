import type { Passport } from "./passport-types";

export const passportGroups = [
  { key: "commercial", label: "Gian thương mại", maximum: 20 },
  { key: "cultural", label: "Gian văn hoá", maximum: 6 },
  { key: "sponsor", label: "Gian tài trợ", maximum: 8 },
  { key: "cultural_or_sponsor", label: "Gian văn hoá hoặc tài trợ (cộng chung)", maximum: 14 },
  { key: "minigame", label: "Minigame khác nhau đã hoàn thành", maximum: 5 },
] as const;
export type PassportGroup = typeof passportGroups[number]["key"];
export function passportRequirements(passport: Passport) {
  const counts = { commercial: 0, cultural: 0, sponsor: 0, cultural_or_sponsor: 0, minigame: passport.completed_minigames ?? 0 };
  for (const station of passport.stations) {
    if (!station.received_at) continue;
    if (station.id <= 20 || (station.id >= 34 && station.id <= 37)) counts.commercial++;
    else if ((station.id >= 26 && station.id <= 30) || station.id === 41) counts.cultural++;
    else if ((station.id >= 21 && station.id <= 25) || station.id >= 38) counts.sponsor++;
  }
  counts.cultural_or_sponsor = counts.cultural + counts.sponsor;
  const requirements = passportGroups.flatMap(group => {
    const required = passport.settings.minimum_per_group?.[group.key] || 0;
    return required > 0 ? [{ key: group.key as string, label: group.label as string, count: counts[group.key], required }] : [];
  });
  if (passport.settings.minimum_stamps) requirements.push({ key: "total", label: "Tổng số dấu", count: passport.count, required: passport.settings.minimum_stamps });
  requirements.push({key:"event_checkin",label:"Check-in sự kiện",count:passport.event_checked_in?1:0,required:1});
  return requirements;
}
export function passportEligible(passport: Passport) {
  const requirements = passportRequirements(passport);
  return requirements.some(item=>item.key!=="event_checkin") && requirements.every(item => item.count >= item.required);
}
