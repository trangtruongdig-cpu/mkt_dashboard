import {
  DATA_PROVIDER_LABELS,
  INDICATOR_AVAILABILITY_LABELS,
  INDICATOR_LEVEL_LABELS,
  INDICATOR_SOURCE_LABELS,
  INDICATOR_STAGE_LABELS,
  IndicatorAvailabilitySchema,
  PILOT_CHANNELS,
  type CascadeKpi,
  type IndicatorCatalogRow,
  type Objective,
} from "@ptit/shared";
import Link from "next/link";
import { AVAILABILITY_GLYPH } from "@/components/kpi/glyphs";
import { formatMetric } from "@/lib/format";
import { objectiveLabel } from "@/lib/objective-label";

interface IndicatorDetailProps {
  row: IndicatorCatalogRow | null;
  kpi: CascadeKpi | undefined;
  /** Mục tiêu IBMC mà chỉ số phục vụ. */
  objective: Objective | undefined;
  closeHref: string;
  demo: boolean;
}

/**
 * Khung chi tiết của chỉ số đang chọn: trạng thái trước, đặc tả sau.
 *
 * Thứ tự có chủ đích — người bấm vào một mã muốn biết ngay "đã có chưa, lấy ở đâu",
 * còn định nghĩa và công thức là phần tra cứu thêm. Chưa chọn mã nào thì khung hiện
 * chú giải trạng thái, để người đọc biết màu và hình trên phễu nghĩa là gì.
 */
export function IndicatorDetail({ row, kpi, objective, closeHref, demo }: IndicatorDetailProps) {
  if (!row) {
    return (
      <section
        className="rounded-xl border border-hairline bg-surface p-4 shadow-sm"
        id="chi-tiet"
      >
        <h2 className="text-[15px] font-semibold text-ink">Chi tiết chỉ số</h2>
        <p className="mt-1 text-[12.5px] text-ink-secondary">
          Bấm vào một mã trên phễu hoặc ma trận để xem chỉ số đó đã khai thác được chưa,
          đang lấy từ đâu, và nếu chưa có thì cần lấy ở đâu.
        </p>
        <ul className="mt-4 space-y-2.5">
          {IndicatorAvailabilitySchema.options.map((tt) => {
            const g = AVAILABILITY_GLYPH[tt];
            const Icon = g.icon;
            return (
              <li className="flex items-start gap-2 text-[12.5px]" key={tt}>
                <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: g.color }} />
                <span>
                  <span className="font-semibold text-ink">{g.label}</span>
                  <span className="block text-[11.5px] text-ink-muted">{GIAI_THICH[tt]}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  const g = AVAILABILITY_GLYPH[row.status.availability];
  const Icon = g.icon;
  const soDo =
    row.status.availability === "dang_khai_thac" && kpi?.measured && kpi.value !== null
      ? formatMetric(kpi.value, kpi.unit)
      : null;

  return (
    <section
      aria-labelledby="chi-tiet-ten"
      className="min-h-full bg-surface"
      id="chi-tiet"
    >
      <header className="flex items-start justify-between gap-3 border-b border-hairline px-4 py-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wide text-brand-ink uppercase">
            {row.code} · {INDICATOR_STAGE_LABELS[row.stage]}
          </p>
          <h2 className="mt-0.5 text-[15px] leading-snug font-semibold text-ink" id="chi-tiet-ten">
            {row.name}
          </h2>
        </div>
        <Link
          aria-label="Đóng chi tiết"
          className="shrink-0 rounded-md px-2 py-1 text-[12px] text-ink-muted hover:bg-surface-inset hover:text-ink"
          href={closeHref}
          scroll={false}
        >
          Đóng ✕
        </Link>
      </header>

      {/* Trạng thái — phần người bấm cần nhất, đặt trên cùng và nổi bật. */}
      <div
        className="border-b border-hairline px-4 py-3"
        style={{ background: `color-mix(in srgb, ${g.color} 8%, var(--surface))` }}
      >
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <Icon className="h-4 w-4 shrink-0" style={{ color: g.color }} />
          {INDICATOR_AVAILABILITY_LABELS[row.status.availability]}
        </p>
        {soDo ? (
          <p className="mt-1.5 text-[12.5px] text-ink-secondary">
            Số đo gần nhất:{" "}
            <span className="text-lg font-bold text-ink tabular-nums">{soDo}</span>
          </p>
        ) : row.status.availability === "dang_khai_thac" ? (
          <p className="mt-1.5 text-[12px] text-ink-muted">
            {demo
              ? "Lần tải này không nối được API nên không hiện số đo."
              : "Lần tải này chưa có số đo từ kho: API đang chạy dữ liệu giả lập, hoặc nguồn của chỉ số này chưa trả về."}
          </p>
        ) : null}
        <dl className="mt-2 space-y-2 text-[12.5px] leading-snug">
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              {row.status.availability === "dang_khai_thac" ? "Đang lấy từ" : "Hiện có gì"}
            </dt>
            <dd className="mt-0.5 text-ink-secondary">{row.status.current}</dd>
          </div>
          {row.status.next ? (
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-brand-ink uppercase">
                Cần lấy ở đâu / làm gì
              </dt>
              <dd className="mt-0.5 text-ink">{row.status.next}</dd>
            </div>
          ) : null}
          {row.status.provider ? (
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                Ai làm
              </dt>
              <dd className="mt-0.5 font-medium text-ink">
                {DATA_PROVIDER_LABELS[row.status.provider]}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      {/* Chỉ số này phục vụ mục tiêu nào — trả lời câu "đo để làm gì". */}
      {objective ? (
        <div className="border-b border-hairline px-4 py-3">
          <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            Phục vụ mục tiêu
          </p>
          <p className="mt-0.5 text-[13px] font-semibold text-brand-ink">
            {objectiveLabel(objective)}
          </p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-ink-secondary">
            {objective.statement}
          </p>
        </div>
      ) : null}

      {/* Đặc tả theo báo cáo — phần tra cứu. */}
      <dl className="space-y-2.5 px-4 py-3 text-[12.5px] leading-snug">
        <Muc ten="Định nghĩa">{row.definition}</Muc>
        <Muc ten="Cách tính">{row.formula}</Muc>
        <Muc ten="Cách đo">{row.method}</Muc>
        <Muc ten="Đơn vị · kỳ đo">
          {row.unit} · {row.period}
        </Muc>
        <Muc ten="Dùng để">{row.purpose}</Muc>
        <Muc ten="Nguồn dữ liệu">
          {row.sources.map((s) => `${s} · ${INDICATOR_SOURCE_LABELS[s]}`).join("; ")}
        </Muc>
        <Muc ten="Mức ưu tiên">
          {row.level} · {INDICATOR_LEVEL_LABELS[row.level]}
        </Muc>
        <Muc ten="Kênh thí điểm">
          {row.channels.length === 0
            ? "Chỉ số cấp Học viện, không gắn kênh thí điểm"
            : row.channels.map((c) => PILOT_CHANNELS[c].label).join("; ")}
        </Muc>
      </dl>
    </section>
  );
}

const GIAI_THICH: Record<(typeof IndicatorAvailabilitySchema.options)[number], string> = {
  dang_khai_thac: "Đã có số trên bảng điều khiển, tính từ dữ liệu thật trong kho.",
  co_du_lieu: "Dữ liệu đã nằm trong kho; nhóm dự án cần viết thêm bước tính.",
  chua_co: "Dữ liệu nằm ngoài hệ thống; phải xin hoặc thu từ đơn vị khác.",
  bi_chan: "Có đường lấy, nhưng nguồn đang chặn truy cập tự động.",
};

function Muc({ ten, children }: { ten: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{ten}</dt>
      <dd className="mt-0.5 text-ink-secondary">{children}</dd>
    </div>
  );
}
