import {
  SHARE_MEASURES,
  type KpiCascadeResponse,
  type ShareOfSearchResponse,
} from "@ptit/shared";
import { formatPercent } from "./format";

export interface Headline {
  /** Câu chính. `emphasis` là phần được tô nổi bên trong câu (ví dụ "thứ 2/6"). */
  lead: string;
  emphasis: string | null;
  trail: string;
  /** Câu phụ: ai dẫn đầu, và bao nhiêu chỉ số đang lệch / cần chú ý. */
  detail: string;
}

const diem = (v: number) =>
  Math.abs(v).toLocaleString("vi-VN", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

/**
 * Câu kết luận của dải đầu trang chủ, TÍNH từ số liệu chứ không viết tay.
 *
 * Câu này là thứ lãnh đạo đọc đầu tiên, nên nó chỉ được nói điều mà chính các khối
 * bên dưới cũng đang nói: hạng và mức thay đổi lấy đúng từ chuỗi thị phần mà biểu đồ
 * vẽ, số chỉ số lệch / cần chú ý lấy đúng từ trạng thái của cây mục tiêu. Thiếu số
 * liệu thì câu lùi về một mô tả trung tính, không đoán.
 */
export function buildHeadline(
  share: ShareOfSearchResponse,
  cascade: KpiCascadeResponse,
): Headline {
  // Chỉ đếm chỉ số có số ĐO THẬT trong lần trả lời này. Số ước lượng, số nhập tay hay
  // số giả lập vẫn có trạng thái, nhưng một câu kết luận không được dựa vào chúng.
  const measured = cascade.kpis.filter((k) => k.measured);
  const offTrack = measured.filter((k) => k.status === "off_track").length;
  const atRisk = measured.filter((k) => k.status === "at_risk").length;
  const danhGia =
    measured.length === 0
      ? "Lần tải này chưa có chỉ số nào được đo từ kho dữ liệu."
      : offTrack + atRisk === 0
        ? `Trong ${measured.length} chỉ số đo được, chưa có chỉ số nào lệch mục tiêu.`
        : `Trong ${measured.length} chỉ số đo được: ${offTrack} đang lệch mục tiêu, ${atRisk} cần chú ý.`;

  const n = share.latest.length;
  const viTri = share.latest.findIndex((r) => r.brand.isUs);
  const us = share.series.find((s) => s.brand.isUs);
  const dau = us?.values[0] ?? null;
  const cuoi = us ? (us.values[us.values.length - 1] ?? null) : null;

  // Chuỗi giả lập không có hạng hay xu hướng nào để kết luận.
  if (share.simulated) {
    return {
      lead: "Bảng điều khiển marketing số và thương hiệu",
      emphasis: null,
      trail: "",
      detail: `Đang hiển thị số liệu giả lập, chưa có kết luận về vị trí của Học viện. ${danhGia}`,
    };
  }

  if (viTri === -1 || n === 0) {
    return {
      lead: "Bảng điều khiển marketing số và thương hiệu",
      emphasis: null,
      trail: "",
      detail: danhGia,
    };
  }

  const delta = dau !== null && cuoi !== null ? cuoi - dau : null;
  let trail = ` về ${SHARE_MEASURES[share.measure].noun} trong nhóm đối sánh`;
  if (delta !== null && Math.abs(delta) >= 0.05) {
    trail +=
      delta < 0
        ? `, nhưng đang giảm ${diem(delta)} điểm`
        : `, và đang tăng ${diem(delta)} điểm`;
  }

  const dauBang = share.latest[0];
  const dan =
    viTri === 0
      ? "Học viện đang dẫn đầu nhóm."
      : `${dauBang.brand.shortLabel} dẫn đầu với ${formatPercent(dauBang.sharePct, 1)}.`;

  return {
    lead: "Học viện đứng ",
    emphasis: `thứ ${viTri + 1}/${n}`,
    trail,
    detail: `${dan} ${danhGia}`,
  };
}
