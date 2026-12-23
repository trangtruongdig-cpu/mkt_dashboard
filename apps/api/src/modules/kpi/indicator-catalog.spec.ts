import {
  buildDemoCascade,
  buildIndicatorCatalog,
  IndicatorStageSchema,
  type IndicatorStage,
} from "@ptit/shared";
import { describe, expect, it } from "vitest";

/**
 * KHOÁ BỘ CHỈ SỐ SẢN PHẨM 1 VÀO TEST.
 *
 * Danh mục 68 chỉ số được trích từ báo cáo Sản phẩm 1; trạng thái khai thác thì ghi
 * tay. Hai nửa đó dễ trôi khỏi nhau, nên test kiểm đúng những con số mà chính báo cáo
 * công bố (bảng ở mục 3.1 và danh sách kênh ở mục 4), cộng với mối nối sang cây mục tiêu.
 */
describe("Bộ chỉ số Sản phẩm 1", () => {
  const catalog = buildIndicatorCatalog();

  it("có đủ 68 chỉ số, mỗi mã một dòng", () => {
    expect(catalog).toHaveLength(68);
    expect(new Set(catalog.map((r) => r.code)).size).toBe(68);
  });

  it("số chỉ số mỗi nhóm đo khớp bảng mục 3.1 của báo cáo", () => {
    const BANG_3_1: Record<IndicatorStage, number> = {
      nhan_biet: 12,
      quan_tam: 15,
      can_nhac: 10,
      dang_ky: 11,
      sau_nhap_hoc: 4,
      xuyen_suot: 16,
    };
    for (const stage of IndicatorStageSchema.options) {
      expect(catalog.filter((r) => r.stage === stage).length).toBe(BANG_3_1[stage]);
    }
  });

  it("số chỉ số mỗi kênh thí điểm khớp mục 4 của báo cáo", () => {
    const dem = (ch: string) =>
      catalog.filter((r) => r.channels.some((c) => c === ch)).length;
    expect(dem("web_hoc_vien")).toBe(9);
    expect(dem("web_tuyen_sinh")).toBe(15);
    expect(dem("fanpage_hoc_vien")).toBe(13);
    expect(dem("fanpage_tuyen_sinh")).toBe(12);
  });

  it("mọi kpiKey trỏ đúng một chỉ số có thật trên cây mục tiêu", () => {
    const keys = new Set(buildDemoCascade().kpis.map((k) => k.key));
    const sai = catalog
      .filter((r) => r.status.kpiKey !== null && !keys.has(r.status.kpiKey))
      .map((r) => r.code);
    expect(sai).toEqual([]);
  });

  it("mỗi chỉ số trên cây mục tiêu có mặt trong bộ chỉ số đề xuất", () => {
    const daNoi = new Set(catalog.map((r) => r.status.kpiKey));
    const mo_coi = buildDemoCascade()
      .kpis.filter((k) => !daNoi.has(k.key))
      .map((k) => k.key);
    expect(mo_coi).toEqual([]);
  });

  it("không chỉ số nào nối hai lần vào cùng một chỉ số trên cây mục tiêu", () => {
    const keys = catalog
      .map((r) => r.status.kpiKey)
      .filter((k): k is string => k !== null);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("chỉ số đang khai thác phải nối với nguồn đã chạy trên cây mục tiêu", () => {
    const readiness = new Map(
      buildDemoCascade().kpis.map((k) => [k.key, k.requirement.readiness]),
    );
    const sai = catalog
      .filter((r) => r.status.availability === "dang_khai_thac")
      .filter((r) => {
        const m = r.status.kpiKey ? readiness.get(r.status.kpiKey) : undefined;
        return m !== "connected" && m !== "public_ready";
      })
      .map((r) => r.code);
    expect(sai).toEqual([]);
  });

  it("mọi chỉ số trỏ về một mục tiêu có thật trên cây mục tiêu — không chỉ số mồ côi", () => {
    const objectives = new Set(buildDemoCascade().objectives.map((o) => o.key));
    const sai = catalog
      .filter((r) => !objectives.has(r.status.objectiveKey))
      .map((r) => `${r.code}→${r.status.objectiveKey}`);
    expect(sai).toEqual([]);
  });

  it("chỉ số đã có trên cây mục tiêu được gắn đúng mục tiêu của chính nó trên cây", () => {
    const objOfKpi = new Map(buildDemoCascade().kpis.map((k) => [k.key, k.objectiveKey]));
    const lech = catalog
      .filter(
        (r) =>
          r.status.kpiKey !== null &&
          objOfKpi.get(r.status.kpiKey) !== r.status.objectiveKey,
      )
      .map((r) => r.code);
    expect(lech).toEqual([]);
  });

  it("chỉ số đo lưu lượng theo kênh (W07, W08) thuộc Hiệu quả kênh, không thuộc Nhận biết", () => {
    for (const code of ["W07", "W08"]) {
      expect(catalog.find((r) => r.code === code)?.status.objectiveKey).toBe(
        "com_effectiveness",
      );
    }
  });

  it("không chỉ số ước lượng nào bị ghi là đang khai thác", () => {
    const uocLuong = new Set(
      buildDemoCascade()
        .kpis.filter((k) => k.requirement.readiness === "estimated")
        .map((k) => k.key),
    );
    const sai = catalog
      .filter(
        (r) =>
          r.status.availability === "dang_khai_thac" &&
          r.status.kpiKey !== null &&
          uocLuong.has(r.status.kpiKey),
      )
      .map((r) => r.code);
    expect(sai).toEqual([]);
  });
});
