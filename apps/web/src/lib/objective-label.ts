import type { Objective, ObjectiveTier } from "@ptit/shared";

const TIER_SHORT: Record<ObjectiveTier, string> = {
  business: "Kinh doanh",
  marketing: "Marketing",
  communication: "Truyền thông",
};

/** "Truyền thông · Hiệu quả kênh" — tên ngắn của mục tiêu kèm tầng của nó. */
export function objectiveLabel(objective: Objective): string {
  return `${TIER_SHORT[objective.tier]} · ${objective.shortName}`;
}
