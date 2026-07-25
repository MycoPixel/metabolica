import type { CofactorBadge } from "../lib/cofactors";

const HEX: Record<CofactorBadge["colorKey"], { light: string; dark: string }> = {
  atp: { light: "#B4552E", dark: "#E08A5B" },
  nadh: { light: "#5B4B8A", dark: "#B7A6F0" },
  fadh2: { light: "#B45309", dark: "#F0B84B" },
  nadph: { light: "#9C3D6E", dark: "#E296BC" },
};

export default function CofactorBadgeChip({ badge, isDark }: { badge: CofactorBadge; isDark: boolean }) {
  const color = isDark ? HEX[badge.colorKey].dark : HEX[badge.colorKey].light;

  return (
    <div
      className="flex items-center justify-center rounded-xl border px-3 py-3 font-mono font-bold text-sm whitespace-nowrap"
      style={{ borderColor: `${color}44`, background: `${color}0d`, color }}
      title={badge.multiplier > 1 ? `${badge.multiplier}× ${badge.label}` : badge.label}
    >
      {badge.multiplier > 1 ? `${badge.multiplier}× ` : ""}
      {badge.label}
    </div>
  );
}
