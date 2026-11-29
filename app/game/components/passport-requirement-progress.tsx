import type { Passport } from "@/lib/games/passport-types";
import { passportRequirements } from "@/lib/games/passport-requirements";

export default function PassportRequirementProgress({ passport }: { passport: Passport }) {
  return <div className="passport-requirement-progress">{passportRequirements(passport).map(item => <div key={item.key}>
    <p>{item.label} <strong>{item.count}/{item.required}</strong> {item.count >= item.required ? "✓" : ""}</p>
    <progress value={Math.min(item.count, item.required)} max={item.required} aria-label={item.label} />
  </div>)}</div>;
}
