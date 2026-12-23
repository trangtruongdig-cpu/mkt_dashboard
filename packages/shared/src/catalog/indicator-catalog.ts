import {
  IndicatorSpecSchema,
  IndicatorStatusSchema,
  type IndicatorCatalogRow,
} from "../schemas/indicator-catalog";
import { INDICATOR_SPECS_RAW } from "./indicator-specs.generated";
import { INDICATOR_STATUSES } from "./indicator-status";

/**
 * Ghép 68 đặc tả của báo cáo với trạng thái khai thác của từng chỉ số.
 *
 * Kiểm bằng schema NGAY khi ghép: một mã có đặc tả mà thiếu trạng thái (hoặc ngược
 * lại) là ma trận đang nói thiếu, nên thà ném lỗi lúc dựng còn hơn hiện một dòng trống.
 */
export function buildIndicatorCatalog(): IndicatorCatalogRow[] {
  const statusByCode = new Map<string, ReturnType<typeof IndicatorStatusSchema.parse>>();
  for (const s of INDICATOR_STATUSES) {
    // Ghi trùng mã thì Map giữ dòng sau và lặng lẽ bỏ dòng trước — chặn ngay ở đây.
    if (statusByCode.has(s.code)) {
      throw new Error(`Trạng thái của ${s.code} được ghi hai lần.`);
    }
    statusByCode.set(s.code, IndicatorStatusSchema.parse(s));
  }

  const rows = INDICATOR_SPECS_RAW.map((raw) => {
    const spec = IndicatorSpecSchema.parse(raw);
    const status = statusByCode.get(spec.code);
    if (!status) {
      throw new Error(`Chỉ số ${spec.code} có đặc tả nhưng chưa ghi trạng thái khai thác.`);
    }
    return { ...spec, status };
  });

  const codes = new Set(rows.map((r) => r.code));
  const thua = [...statusByCode.keys()].filter((c) => !codes.has(c));
  if (thua.length > 0) {
    throw new Error(`Trạng thái ghi cho mã không có trong báo cáo: ${thua.join(", ")}.`);
  }
  return rows;
}
