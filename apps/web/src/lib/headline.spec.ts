import {
  buildDemoCascade,
  buildDemoShareOfSearch,
  type KpiCascadeResponse,
  type ShareOfSearchResponse,
} from "@ptit/shared";
import { describe, expect, it } from "vitest";
import { buildHeadline } from "./headline";

/**
 * Câu kết luận của dải đầu trang chủ phải nói đúng điều mà biểu đồ và bảng xếp hạng
 * bên dưới đang nói — và KHÔNG được nói gì khi số liệu là giả lập.
 */
describe("Câu kết luận đầu trang chủ", () => {
  // Bộ giả lập tự đánh dấu simulated; giả như kho đã trả chuỗi thật để kiểm phần câu.
  const share: ShareOfSearchResponse = { ...buildDemoShareOfSearch(), simulated: false };
  const cascade = buildDemoCascade();
  // Giả như mọi chỉ số có giá trị đều vừa đọc từ kho.
  const measuredCascade: KpiCascadeResponse = {
    ...cascade,
    kpis: cascade.kpis.map((k) => ({ ...k, measured: k.value !== null })),
  };

  it("không kết luận hạng hay xu hướng từ chuỗi giả lập", () => {
    const h = buildHeadline(buildDemoShareOfSearch(), measuredCascade);
    expect(h.emphasis).toBeNull();
    expect(h.lead).not.toContain("đứng");
    expect(h.detail).toContain("giả lập");
  });

  it("lấy hạng của Học viện đúng từ bảng xếp hạng tuần gần nhất", () => {
    const h = buildHeadline(share, measuredCascade);
    const hang = share.latest.findIndex((r) => r.brand.isUs) + 1;
    expect(h.emphasis).toBe(`thứ ${hang}/${share.latest.length}`);
  });

  it("chỉ đếm chỉ số có số đo thật khi nói bao nhiêu chỉ số lệch mục tiêu", () => {
    const measured = measuredCascade.kpis.filter((k) => k.measured);
    const lech = measured.filter((k) => k.status === "off_track").length;
    const chuY = measured.filter((k) => k.status === "at_risk").length;
    expect(buildHeadline(share, measuredCascade).detail).toContain(
      `${lech} đang lệch mục tiêu, ${chuY} cần chú ý`,
    );
  });

  it("nói rõ khi chưa có chỉ số nào được đo, thay vì đếm số giả lập", () => {
    // Cascade gốc của bộ giả lập: không chỉ số nào measured.
    expect(buildHeadline(share, cascade).detail).toContain(
      "chưa có chỉ số nào được đo",
    );
  });

  it("nói 'giảm' khi điểm cuối thấp hơn điểm đầu, viết số theo vi-VN", () => {
    const sua: ShareOfSearchResponse = {
      ...share,
      series: share.series.map((s) =>
        s.brand.isUs ? { ...s, values: [21, ...s.values.slice(1, -1), 19.8] } : s,
      ),
    };
    expect(buildHeadline(sua, measuredCascade).trail).toContain("đang giảm 1,2 điểm");
  });

  it("không đoán khi không tìm thấy Học viện trong bảng xếp hạng", () => {
    const sua: ShareOfSearchResponse = {
      ...share,
      latest: share.latest.filter((r) => !r.brand.isUs),
    };
    const h = buildHeadline(sua, measuredCascade);
    expect(h.emphasis).toBeNull();
    expect(h.lead).not.toContain("đứng");
  });

  it("số Wikipedia được gọi là thị phần chú ý, không phải thị phần tìm kiếm", () => {
    const h = buildHeadline({ ...share, measure: "attention" }, measuredCascade);
    expect(h.trail).toContain("thị phần chú ý");
    expect(h.trail).not.toContain("tìm kiếm");
  });
});
