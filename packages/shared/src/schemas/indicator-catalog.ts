import { z } from "zod";

/**
 * BỘ CHỈ SỐ ĐỀ XUẤT VỚI HỌC VIỆN — Sản phẩm 1.
 *
 * Báo cáo "Sản phẩm 1 – Bộ chỉ số theo dõi marketing và thương hiệu số của Học viện"
 * đặc tả 68 chỉ số theo hành trình thí sinh, kèm mã nguồn dữ liệu, mức ưu tiên A/B/C
 * và danh sách chỉ số cho bốn kênh thí điểm. Tệp này là hợp đồng của danh mục đó.
 *
 * Danh mục này KHÁC cây mục tiêu (`kpi-cascade.ts`): cây mục tiêu là 42 chỉ số mà bảng
 * điều khiển đang theo dõi theo khung IBMC; danh mục này là 68 chỉ số đề xuất để Học
 * viện duyệt. Hai bên nối nhau qua `kpiKey` khi một chỉ số đề xuất đã có trên bảng.
 */

/** Sáu nhóm đo của mục 3 báo cáo, xếp theo hành trình thí sinh. */
export const IndicatorStageSchema = z.enum([
  "nhan_biet",
  "quan_tam",
  "can_nhac",
  "dang_ky",
  "sau_nhap_hoc",
  "xuyen_suot",
]);
export type IndicatorStage = z.infer<typeof IndicatorStageSchema>;

export const INDICATOR_STAGE_LABELS: Record<IndicatorStage, string> = {
  nhan_biet: "Nhận biết",
  quan_tam: "Quan tâm và tìm hiểu",
  can_nhac: "Cân nhắc và lựa chọn",
  dang_ky: "Đăng ký xét tuyển và nhập học",
  sau_nhap_hoc: "Sau nhập học và lan toả",
  xuyen_suot: "Thương hiệu xuyên suốt và bối cảnh",
};

/** Bốn kênh thí điểm của mục 4 báo cáo, kèm đơn vị quản lý kênh. */
export const PilotChannelSchema = z.enum([
  "web_hoc_vien",
  "web_tuyen_sinh",
  "fanpage_hoc_vien",
  "fanpage_tuyen_sinh",
]);
export type PilotChannel = z.infer<typeof PilotChannelSchema>;

export const PILOT_CHANNELS: Record<
  PilotChannel,
  { label: string; short: string; owner: string }
> = {
  web_hoc_vien: {
    label: "Website ptit.edu.vn",
    short: "Web HV",
    owner: "Phòng Chính trị và Công tác sinh viên",
  },
  web_tuyen_sinh: {
    label: "Website tuyensinh.ptit.edu.vn",
    short: "Web TS",
    owner: "Phòng Đào tạo",
  },
  fanpage_hoc_vien: {
    label: "Fanpage Học viện",
    short: "FB HV",
    owner: "Phòng Chính trị và Công tác sinh viên",
  },
  fanpage_tuyen_sinh: {
    label: "Fanpage Tuyển sinh",
    short: "FB TS",
    owner: "Phòng Đào tạo",
  },
};

/** Mã nguồn dữ liệu, đúng bảng mã ở mục 3.8 báo cáo. */
export const IndicatorSourceSchema = z.enum([
  "E", "F", "G", "H", "K", "L", "M", "N", "P", "Q", "R", "T", "D", "U",
]);
export type IndicatorSource = z.infer<typeof IndicatorSourceSchema>;

export const INDICATOR_SOURCE_LABELS: Record<IndicatorSource, string> = {
  E: "Công bố chính thức",
  F: "Chi phí và tài chính",
  G: "Google Analytics 4",
  H: "Dữ liệu quản lý người học và việc làm",
  K: "Wikimedia Pageviews",
  L: "Thảo luận công khai",
  M: "Dữ liệu quản trị fanpage",
  N: "Kho tin báo chí",
  P: "Dữ liệu fanpage công khai",
  Q: "Khảo sát thí sinh",
  R: "Hệ thống tuyển sinh",
  T: "Google Trends",
  D: "Nhật ký tư vấn của đơn vị quản lý kênh",
  U: "Khảo sát và kiểm thử trải nghiệm số",
};

export const IndicatorLevelSchema = z.enum(["A", "B", "C"]);
export type IndicatorLevel = z.infer<typeof IndicatorLevelSchema>;

export const INDICATOR_LEVEL_LABELS: Record<IndicatorLevel, string> = {
  A: "Ưu tiên kiểm chứng để triển khai thí điểm",
  B: "Cần bổ sung điều kiện đo (quyền, độ phủ, liên kết dữ liệu)",
  C: "Thu theo đợt, năm hoặc mùa, hoặc dùng phân tích bối cảnh",
};

/** Một chỉ số đúng như báo cáo đặc tả. Không chứa nhận định nào của hệ thống. */
export const IndicatorSpecSchema = z.object({
  /** Mã nghiệp vụ, ví dụ W04. Bất biến: phiếu theo dõi theo kỳ khoá theo mã này. */
  code: z.string().regex(/^[WSBCX]\d{2}$/),
  name: z.string().min(1),
  definition: z.string().min(1),
  /** Công cụ và cách trích dữ liệu. */
  method: z.string().min(1),
  /** Công thức hoặc phương pháp tính. */
  formula: z.string().min(1),
  unit: z.string().min(1),
  /** Lĩnh vực: "Marketing số", "Thương hiệu số", "Bối cảnh/kết quả hỗ trợ"… */
  domain: z.string().min(1),
  purpose: z.string().min(1),
  sources: z.array(IndicatorSourceSchema).min(1),
  period: z.string().min(1),
  level: IndicatorLevelSchema,
  stage: IndicatorStageSchema,
  /** Kênh thí điểm có dùng chỉ số này (mục 4). Rỗng = chỉ số cấp Học viện. */
  channels: z.array(PilotChannelSchema),
});
export type IndicatorSpec = z.infer<typeof IndicatorSpecSchema>;

/**
 * Hệ thống đang khai thác được chỉ số này tới đâu.
 *
 * Bốn mức, tách theo việc CẦN LÀM tiếp, không theo độ "gần xong":
 *   - `dang_khai_thac` — đã có số trên bảng điều khiển, tính từ dữ liệu thật trong kho.
 *   - `co_du_lieu`     — dữ liệu đã nằm trong kho nhưng chưa tính thành chỉ số này;
 *                        việc tiếp theo là của nhóm dự án, không phải xin ai.
 *   - `chua_co`        — dữ liệu nằm ngoài hệ thống; phải xin hoặc thu từ `provider`.
 *   - `bi_chan`        — có đường lấy nhưng nguồn đang chặn truy cập tự động.
 */
export const IndicatorAvailabilitySchema = z.enum([
  "dang_khai_thac",
  "co_du_lieu",
  "chua_co",
  "bi_chan",
]);
export type IndicatorAvailability = z.infer<typeof IndicatorAvailabilitySchema>;

export const INDICATOR_AVAILABILITY_LABELS: Record<IndicatorAvailability, string> = {
  dang_khai_thac: "Đang khai thác",
  co_du_lieu: "Có dữ liệu, chưa thành chỉ số",
  chua_co: "Chưa có — cần lấy",
  bi_chan: "Nguồn bị chặn",
};

/** Ai phải làm gì để chỉ số chưa khai thác có số. */
export const DataProviderSchema = z.enum([
  "nhom_du_an",
  "quan_tri_fanpage",
  "quan_tri_website",
  "phong_dao_tao",
  "tai_chinh",
  "quan_ly_nguoi_hoc",
  "khao_sat",
  "nguon_cong_khai",
]);
export type DataProvider = z.infer<typeof DataProviderSchema>;

export const DATA_PROVIDER_LABELS: Record<DataProvider, string> = {
  nhom_du_an: "Nhóm dự án tự làm trên dữ liệu đã có",
  quan_tri_fanpage: "Đơn vị quản trị fanpage cấp quyền Meta Business Suite",
  quan_tri_website: "Đơn vị quản trị website gắn sự kiện đo trên GA4",
  phong_dao_tao: "Phòng Đào tạo trích từ hệ thống tuyển sinh",
  tai_chinh: "Đơn vị tài chính – kế toán cung cấp số đã đối soát",
  quan_ly_nguoi_hoc: "Đơn vị quản lý người học cung cấp hồ sơ đoàn hệ, việc làm",
  khao_sat: "Học viện duyệt và tổ chức khảo sát, kiểm thử",
  nguon_cong_khai: "Thu thập hoặc nhập tay từ nguồn công khai bên ngoài",
};

/**
 * Trạng thái khai thác của MỘT chỉ số — nhận định của nhóm dự án, đối chiếu với kho
 * dữ liệu và cây mục tiêu tại thời điểm ghi.
 */
export const IndicatorStatusSchema = z
  .object({
    code: z.string().regex(/^[WSBCX]\d{2}$/),
    availability: IndicatorAvailabilitySchema,
    /** Chỉ số tương ứng trên bảng điều khiển, nếu có. Nối sang `CascadeKpi.key`. */
    kpiKey: z.string().min(1).nullable(),
    /**
     * Mục tiêu IBMC mà chỉ số phục vụ — khoá của `Objective` trên cây mục tiêu. Bắt buộc
     * với MỌI chỉ số, kể cả chỉ số chưa có trên bảng điều khiển: không tồn tại chỉ số mồ côi.
     */
    objectiveKey: z.string().min(1),
    /** Đang lấy từ đâu, hoặc kho đã có gì. Luôn bắt buộc — kể cả "chưa có gì". */
    current: z.string().min(1),
    /** Việc tiếp theo để có số. `null` khi đang khai thác và không còn việc gì. */
    next: z.string().min(1).nullable(),
    /** Ai làm việc tiếp theo. Bắt buộc khi chưa khai thác. */
    provider: DataProviderSchema.nullable(),
  })
  .superRefine((s, ctx) => {
    if (s.availability === "dang_khai_thac" && s.kpiKey === null) {
      ctx.addIssue({
        code: "custom",
        path: ["kpiKey"],
        message: `${s.code}: "đang khai thác" phải chỉ ra chỉ số trên bảng điều khiển.`,
      });
    }
    // "Có dữ liệu" nghĩa là việc tiếp theo nằm trong tay nhóm dự án. Cần xin hay thu
    // từ ai khác thì đó là "chưa có".
    if (s.availability === "co_du_lieu" && s.provider !== "nhom_du_an") {
      ctx.addIssue({
        code: "custom",
        path: ["provider"],
        message: `${s.code}: "có dữ liệu" phải do nhóm dự án làm tiếp; cần nguồn bên ngoài thì là "chưa có".`,
      });
    }
    if (s.availability !== "dang_khai_thac" && (s.provider === null || s.next === null)) {
      ctx.addIssue({
        code: "custom",
        path: ["provider"],
        message: `${s.code}: chỉ số chưa khai thác phải nói việc tiếp theo và ai làm.`,
      });
    }
  });
export type IndicatorStatus = z.infer<typeof IndicatorStatusSchema>;

/** Một dòng của ma trận: đặc tả của báo cáo ghép với trạng thái khai thác. */
export type IndicatorCatalogRow = IndicatorSpec & { status: IndicatorStatus };
