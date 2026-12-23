import { z } from "zod";
import { IsoDateSchema, PeriodSchema } from "./common";
import { DataProvenanceSchema } from "./kpi-cascade";

/**
 * THỊ PHẦN TÌM KIẾM (Share of Search).
 *
 * Chỉ số này đo tỷ trọng mức độ quan tâm tìm kiếm dành cho Học viện so với nhóm
 * trường đối sánh. Lấy được hoàn toàn từ dữ liệu công khai (Google Trends), không
 * cần tài khoản quảng cáo, không cần dữ liệu nội bộ — nên nó là chỉ số đầu tiên
 * chạy được của hệ thống.
 *
 * Giá trị của nó nằm ở chỗ đi TRƯỚC kết quả tuyển sinh: thị phần tìm kiếm biến động
 * theo tuần, trong khi số nhập học mỗi năm mới công bố một lần.
 */

export const BrandSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  /**
   * Tên ngắn cho trục biểu đồ và ô bảng hẹp.
   *
   * Bắt buộc vì tên đầy đủ gây va nhãn thật: trên trục ngang, "Trường ĐH Công nghệ
   * (ĐHQGHN)" và "Trường ĐH Công nghệ Thông tin (ĐHQG-HCM)" bị cắt cụt thành hai chuỗi
   * gần như giống hệt, và người đọc không còn phân biệt được hai trường khác nhau.
   * Rút gọn bằng cách cắt chuỗi thì luôn hỏng đúng ở cặp này, nên tên ngắn phải do
   * người đặt.
   */
  shortLabel: z.string().min(1),
  /** Đúng một thương hiệu được đánh dấu — Học viện. Giao diện chỉ làm nổi đường này. */
  isUs: z.boolean(),
});
export type Brand = z.infer<typeof BrandSchema>;

export const ShareOfSearchSeriesSchema = z.object({
  brand: BrandSchema,
  /** Tỷ trọng theo %, cùng độ dài và cùng thứ tự với `weeks`. */
  values: z.array(z.number().min(0).max(100)),
});
export type ShareOfSearchSeries = z.infer<typeof ShareOfSearchSeriesSchema>;

export const BrandRankSchema = z.object({
  brand: BrandSchema,
  sharePct: z.number().min(0).max(100),
  /** Thay đổi so với tuần đầu kỳ, tính bằng ĐIỂM PHẦN TRĂM (không phải %). */
  deltaPoints: z.number().nullable(),
});
export type BrandRank = z.infer<typeof BrandRankSchema>;

/**
 * Chuỗi tỷ trọng này đang ĐO cái gì.
 *
 * Cùng một hình dạng dữ liệu nhưng hai khái niệm khác nhau theo khung IBMC (quy tắc 4,
 * "nói đúng mức nhận biết đang đo"):
 *   - `search`    — thị phần tìm kiếm (Google Trends): nhận biết tự nhiên đã thành hành vi.
 *   - `attention` — thị phần chú ý (lượt xem Wikipedia): mức độ chú ý, KHÔNG phải nhận biết.
 *
 * Google chặn Trends nên kho thật hiện chỉ có `attention`. Trước khi có trường này,
 * giao diện gọi số Wikipedia là "thị phần tìm kiếm" và so nó với mức cần đạt của chỉ
 * số tìm kiếm — vừa sai tên, vừa so lệch nguồn. Giao diện đọc nhãn và khoá chỉ số
 * tương ứng từ `SHARE_MEASURES`, không tự đoán.
 */
export const ShareMeasureSchema = z.enum(["search", "attention"]);
export type ShareMeasure = z.infer<typeof ShareMeasureSchema>;

export const SHARE_MEASURES: Record<
  ShareMeasure,
  { label: string; noun: string; kpiKey: string }
> = {
  search: {
    label: "Thị phần tìm kiếm",
    noun: "thị phần tìm kiếm",
    kpiKey: "share_of_search",
  },
  attention: {
    label: "Thị phần chú ý",
    noun: "thị phần chú ý (lượt xem Wikipedia)",
    kpiKey: "attention_share",
  },
};

/** Sai số cho phép khi cộng tỷ trọng các thương hiệu trong một tuần. */
const SHARE_SUM_TOLERANCE = 0.5;

export const ShareOfSearchResponseSchema = z
  .object({
    period: PeriodSchema,
    updatedAt: z.string(),
    /** Ngày thứ Hai của từng tuần, tăng dần. */
    weeks: z.array(IsoDateSchema).min(1),
    series: z.array(ShareOfSearchSeriesSchema).min(2),
    /** Xếp hạng tuần gần nhất, giảm dần theo tỷ trọng. */
    latest: z.array(BrandRankSchema).min(2),
    measure: ShareMeasureSchema,
    /**
     * `true` khi chuỗi do bộ giả lập sinh ra (DATA_SOURCE=demo, hoặc kho chưa đọc được).
     * Giao diện không được rút kết luận về hạng hay xu hướng từ một chuỗi như vậy.
     */
    simulated: z.boolean(),
    provenance: DataProvenanceSchema,
  })
  .superRefine((data, ctx) => {
    data.series.forEach((series, index) => {
      if (series.values.length !== data.weeks.length) {
        ctx.addIssue({
          code: "custom",
          path: ["series", index, "values"],
          message: `Chuỗi ${series.brand.key} có ${series.values.length} điểm nhưng kỳ báo cáo có ${data.weeks.length} tuần.`,
        });
      }
    });

    const us = data.series.filter((s) => s.brand.isUs);
    if (us.length !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["series"],
        message: `Phải có đúng một thương hiệu được đánh dấu isUs, đang có ${us.length}.`,
      });
    }

    // Tỷ trọng là phép chia trên tổng nhóm đối sánh nên mỗi tuần phải cộng lại thành 100.
    // Lệch nghĩa là job tính sai hoặc thiếu mất một thương hiệu.
    data.weeks.forEach((week, weekIndex) => {
      const total = data.series.reduce(
        (sum, series) => sum + (series.values[weekIndex] ?? 0),
        0,
      );
      if (Math.abs(total - 100) > SHARE_SUM_TOLERANCE) {
        ctx.addIssue({
          code: "custom",
          path: ["series"],
          message: `Tuần ${week}: tổng tỷ trọng là ${total.toFixed(2)}%, phải xấp xỉ 100%.`,
        });
      }
    });
  });
export type ShareOfSearchResponse = z.infer<typeof ShareOfSearchResponseSchema>;
