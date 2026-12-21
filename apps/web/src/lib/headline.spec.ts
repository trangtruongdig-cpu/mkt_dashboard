import {
  buildDemoCascade,
  buildDemoShareOfSearch,
  type ShareOfSearchResponse,
} from "@ptit/shared";
import { describe, expect, it } from "vitest";
import { buildHeadline } from "./headline";

/**
 * Câu kết luận của dải đầu trang chủ phải nói đúng điều mà biểu đồ và bảng xếp hạng
 * bên dưới đang nói — kiểm bằng chính bộ số giả lập, không dựng số riêng.
 */
describe("Câu kết luận đầu trang chủ", () => {
  const share = buildDemoShareOfSearch();
  const cascade = buildDemoCascade();

  it("lấy hạng của Học viện đúng từ bảng xếp hạng tuần gần nhất", () => {
    const h = buildHeadline(share, cascade);
    const hang = share.latest.findIndex((r) => r.brand.isUs) + 1;
    expect(h.emphasis).toBe(`thứ ${hang}/${share.latest.length}`);
  });

  it("đếm chỉ số lệch và cần chú ý đúng theo trạng thái của cây mục tiêu", () => {
    const lech = cascade.kpis.filter((k) => k.status === "off_track").length;
    const chuY = cascade.kpis.filter((k) => k.status === "at_risk").length;
    expect(buildHeadline(share, cascade).detail).toContain(
      `${lech} chỉ số đang lệch mục tiêu, ${chuY} chỉ số cần chú ý`,
    );
  });

  it("nói 'giảm' khi điểm cuối thấp hơn điểm đầu, viết số theo vi-VN", () => {
    const sua: ShareOfSearchResponse = {
      ...share,
      series: share.series.map((s) =>
        s.brand.isUs ? { ...s, values: [21, ...s.values.slice(1, -1), 19.8] } : s,
      ),
    };
    expect(buildHeadline(sua, cascade).trail).toContain("đang giảm 1,2 điểm");
  });

  it("không đoán khi không tìm thấy Học viện trong bảng xếp hạng", () => {
    const sua: ShareOfSearchResponse = {
      ...share,
      latest: share.latest.filter((r) => !r.brand.isUs),
    };
    const h = buildHeadline(sua, cascade);
    expect(h.emphasis).toBeNull();
    expect(h.lead).not.toContain("đứng");
  });
});

describe("Câu kết luận gọi đúng tên khái niệm đang đo", () => {
  it("số Wikipedia được gọi là thị phần chú ý, không phải thị phần tìm kiếm", () => {
    const share = { ...buildDemoShareOfSearch(), measure: "attention" as const };
    const h = buildHeadline(share, buildDemoCascade());
    expect(h.trail).toContain("thị phần chú ý");
    expect(h.trail).not.toContain("tìm kiếm");
  });
});
