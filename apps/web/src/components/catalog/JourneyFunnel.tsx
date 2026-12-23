import {
  DATA_PROVIDER_LABELS,
  INDICATOR_STAGE_LABELS,
  IndicatorAvailabilitySchema,
  type DataProvider,
  type IndicatorCatalogRow,
  type IndicatorStage,
} from "@ptit/shared";
import { AVAILABILITY_GLYPH } from "@/components/kpi/glyphs";
import { IndicatorChip } from "./IndicatorChip";

/** Năm tầng phễu, đúng thứ tự hành trình thí sinh của báo cáo (mục 2.3). */
const FUNNEL_STAGES: readonly IndicatorStage[] = [
  "nhan_biet",
  "quan_tam",
  "can_nhac",
  "dang_ky",
  "sau_nhap_hoc",
];

/** Câu hỏi mỗi tầng trả lời — lấy từ cột "Giai đoạn và ý nghĩa" của báo cáo. */
const STAGE_QUESTION: Record<IndicatorStage, string> = {
  nhan_biet: "Học sinh có biết và nhận ra tên Học viện không?",
  quan_tam: "Học sinh có chủ động tìm thông tin, đặt câu hỏi không?",
  can_nhac: "Học sinh so sánh ngành, học phí, điều kiện ra sao?",
  dang_ky: "Bao nhiêu người thực sự nộp hồ sơ và nhập học?",
  sau_nhap_hoc: "Người học có ở lại, có việc làm, có nói tốt về trường không?",
  xuyen_suot: "Thuộc tính, sắc thái, cạnh tranh và nguồn lực — đọc ở mọi tầng.",
};

/**
 * Độ rộng mép trên của từng tầng, theo % bề ngang cột giữa. Tầng i nối mép dưới vào
 * mép trên của tầng i+1 nên các tầng ghép liền thành một phễu dù cao khác nhau.
 * Đây là HÌNH PHỄU QUY ƯỚC — số chỉ số mỗi tầng ghi bằng chữ, không mã hoá bằng độ rộng.
 */
const EDGE = [100, 88, 76, 65, 55, 47];

const hasData = (r: IndicatorCatalogRow) =>
  r.status.availability === "dang_khai_thac" || r.status.availability === "co_du_lieu";

interface JourneyFunnelProps {
  catalog: IndicatorCatalogRow[];
  hrefFor: (code: string) => string;
  selected: string | null;
}

/**
 * Phễu hành trình thí sinh: phễu ở giữa, thông tin xếp quanh.
 *
 *   - Trên:  tiêu đề, tổng số, chú giải trạng thái.
 *   - Giữa:  năm tầng hình thang, mỗi tầng một giai đoạn, kèm số chỉ số và câu hỏi.
 *   - Trái:  chỉ số của tầng đó đã có dữ liệu (đang khai thác hoặc đã nằm trong kho).
 *   - Phải:  chỉ số còn thiếu, kèm đơn vị phải cấp hoặc làm.
 *   - Dưới:  nhóm thương hiệu xuyên suốt — không thuộc tầng nào nên không nhét vào phễu.
 */
export function JourneyFunnel({ catalog, hrefFor, selected }: JourneyFunnelProps) {
  const crossCutting = catalog.filter((r) => r.stage === "xuyen_suot");
  const inFunnel = catalog.filter((r) => r.stage !== "xuyen_suot");

  return (
    <section className="rounded-2xl border border-hairline bg-surface p-4 shadow-sm sm:p-6">
      {/* Trên */}
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Phễu hành trình thí sinh</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            {inFunnel.length} chỉ số trên 5 tầng hành trình · {crossCutting.length} chỉ số
            thương hiệu xuyên suốt · bấm mã để xem chi tiết
          </p>
        </div>
        <Legend />
      </header>

      {/* Nhãn hai bên, thẳng hàng với hai cột của phễu. */}
      <div className="mt-5 hidden grid-cols-[minmax(0,1fr)_minmax(15rem,24rem)_minmax(0,1fr)] gap-x-4 text-[11px] font-semibold tracking-wide uppercase lg:grid">
        <p className="text-right text-status-good">◀ Đã có dữ liệu</p>
        <span />
        <p className="text-ink-muted">Còn thiếu — cần lấy ▶</p>
      </div>

      <ol className="mt-2">
        {FUNNEL_STAGES.map((stage, i) => {
          const rows = catalog.filter((r) => r.stage === stage);
          const have = rows.filter(hasData);
          const missing = rows.filter((r) => !hasData(r));
          return (
            <li
              className="grid grid-cols-1 gap-x-4 gap-y-2 py-1 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,24rem)_minmax(0,1fr)] lg:py-0"
              key={stage}
            >
              {/* Giữa — đứng trước trong DOM để trên điện thoại tầng phễu hiện đầu tiên. */}
              <FunnelLayer
                count={rows.length}
                index={i}
                question={STAGE_QUESTION[stage]}
                label={INDICATOR_STAGE_LABELS[stage]}
                stats={rows}
              />
              <Side
                align="right"
                className="lg:order-first"
                emptyText="Chưa có chỉ số nào có dữ liệu"
                hrefFor={hrefFor}
                rows={have}
                selected={selected}
              />
              <Side
                align="left"
                emptyText="Đã đủ dữ liệu cho tầng này"
                hrefFor={hrefFor}
                providers
                rows={missing}
                selected={selected}
              />
            </li>
          );
        })}
      </ol>

      {/* Dưới: nhóm xuyên suốt, chia trái phải như các tầng phễu. */}
      <div className="mt-6 rounded-xl border border-dashed border-baseline bg-surface-inset/40 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-ink">
            {INDICATOR_STAGE_LABELS.xuyen_suot}
            <span className="ml-2 text-[12px] font-normal text-ink-muted">
              {crossCutting.length} chỉ số
            </span>
          </h3>
          <p className="text-[12px] text-ink-secondary">{STAGE_QUESTION.xuyen_suot}</p>
        </div>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-status-good uppercase">
              Đã có dữ liệu
            </p>
            <ChipList hrefFor={hrefFor} rows={crossCutting.filter(hasData)} selected={selected} />
          </div>
          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
              Còn thiếu — cần lấy
            </p>
            <ChipList
              hrefFor={hrefFor}
              rows={crossCutting.filter((r) => !hasData(r))}
              selected={selected}
            />
            <Providers rows={crossCutting.filter((r) => !hasData(r))} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FunnelLayer({
  index,
  label,
  question,
  count,
  stats,
}: {
  index: number;
  label: string;
  question: string;
  count: number;
  stats: IndicatorCatalogRow[];
}) {
  const top = EDGE[index]!;
  const bottom = EDGE[index + 1]!;
  const insetTop = (100 - top) / 2;
  const insetBottom = (100 - bottom) / 2;
  // Tầng càng sâu càng đậm: pha đỏ thương hiệu sang đỏ thẫm. Chữ trắng đạt ≥ 5,7:1 ở mọi tầng.
  const shade = index * 22;

  return (
    <div className="relative min-h-[7.5rem]" title={question}>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bottom-0 lg:bottom-[-1px]"
        style={{
          clipPath: `polygon(${insetTop}% 0, ${100 - insetTop}% 0, ${100 - insetBottom}% 100%, ${insetBottom}% 100%)`,
          background: `color-mix(in srgb, var(--brand-deep) ${shade}%, var(--brand))`,
        }}
      />
      {/* Vạch ngăn mảnh giữa hai tầng. */}
      {index > 0 ? (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-surface"
        />
      ) : null}
      {/* Lề chữ bám theo mép HẸP hơn của tầng (mép dưới), nên chữ không bao giờ bị cắt. */}
      <div
        className="relative flex h-full min-h-[7.5rem] flex-col items-center justify-center py-3 text-center text-on-brand"
        style={{ paddingInline: `${insetBottom + 3}%` }}
      >
        <p className="text-[13px] leading-tight font-semibold">
          <span className="mr-1 opacity-80">N{index + 1} ·</span>
          {label}
        </p>
        <p className="mt-0.5 text-2xl leading-none font-bold tabular-nums">
          {count}
          <span className="ml-1 text-[11px] font-medium opacity-85">chỉ số</span>
        </p>
        {/* Tầng hẹp không đủ chỗ cho câu hỏi: đưa vào `title` để vẫn đọc được khi rê chuột. */}
        {index < 3 ? (
          <p className="mt-1 hidden max-w-[16rem] text-[11px] leading-snug opacity-90 sm:block">
            {question}
          </p>
        ) : (
          <span className="sr-only">{question}</span>
        )}
        <StageStats rows={stats} />
      </div>
    </div>
  );
}

/** Dòng đếm nhỏ trong tầng phễu: hình trạng thái + số, chữ trắng trên nền đỏ. */
function StageStats({ rows }: { rows: IndicatorCatalogRow[] }) {
  return (
    <p className="mt-1.5 flex flex-wrap justify-center gap-x-2 text-[11px] font-semibold">
      {IndicatorAvailabilitySchema.options.map((tt) => {
        const n = rows.filter((r) => r.status.availability === tt).length;
        if (n === 0) return null;
        const g = AVAILABILITY_GLYPH[tt];
        const Icon = g.icon;
        return (
          <span className="inline-flex items-center gap-0.5" key={tt} title={g.label}>
            <Icon className="h-3 w-3" />
            <span className="tabular-nums">{n}</span>
            <span className="sr-only">{g.label}</span>
          </span>
        );
      })}
    </p>
  );
}

function Side({
  rows,
  align,
  providers = false,
  emptyText,
  hrefFor,
  selected,
  className = "",
}: {
  rows: IndicatorCatalogRow[];
  align: "left" | "right";
  providers?: boolean;
  emptyText: string;
  hrefFor: (code: string) => string;
  selected: string | null;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col justify-center gap-1.5 border-b border-hairline pb-3 last:border-b-0 lg:border-b-0 lg:py-3 ${
        align === "right" ? "lg:items-end lg:text-right" : "lg:items-start"
      } ${className}`}
    >
      <p
        className={`text-[11px] font-semibold tracking-wide uppercase lg:hidden ${
          providers ? "text-ink-muted" : "text-status-good"
        }`}
      >
        {providers ? "Còn thiếu — cần lấy" : "Đã có dữ liệu"}
      </p>
      {rows.length === 0 ? (
        <p className="text-[12px] text-ink-muted italic">{emptyText}</p>
      ) : (
        <ChipList
          align={align}
          hrefFor={hrefFor}
          rows={rows}
          selected={selected}
        />
      )}
      {providers && rows.length > 0 ? <Providers align={align} rows={rows} /> : null}
    </div>
  );
}

function ChipList({
  rows,
  hrefFor,
  selected,
  align = "left",
}: {
  rows: IndicatorCatalogRow[];
  hrefFor: (code: string) => string;
  selected: string | null;
  align?: "left" | "right";
}) {
  return (
    <div className={`flex flex-wrap gap-1 ${align === "right" ? "lg:justify-end" : ""}`}>
      {rows.map((r) => (
        <IndicatorChip
          href={hrefFor(r.code)}
          key={r.code}
          row={r}
          selected={selected === r.code}
        />
      ))}
    </div>
  );
}

/** "Phòng Đào tạo · 8" — ai phải cấp phần còn thiếu của tầng này. */
function Providers({
  rows,
  align = "left",
}: {
  rows: IndicatorCatalogRow[];
  align?: "left" | "right";
}) {
  const count = new Map<DataProvider, number>();
  for (const r of rows) {
    if (r.status.provider) count.set(r.status.provider, (count.get(r.status.provider) ?? 0) + 1);
  }
  const list = [...count.entries()].sort((a, b) => b[1] - a[1]);
  if (list.length === 0) return null;
  return (
    <ul className={`mt-1 space-y-0.5 text-[11.5px] text-ink-secondary ${align === "right" ? "lg:text-right" : ""}`}>
      {list.map(([p, n]) => (
        <li key={p}>
          <span className="font-semibold text-ink tabular-nums">{n}</span> · {DATA_PROVIDER_LABELS[p]}
        </li>
      ))}
    </ul>
  );
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-secondary">
      {IndicatorAvailabilitySchema.options.map((tt) => {
        const g = AVAILABILITY_GLYPH[tt];
        const Icon = g.icon;
        return (
          <li className="inline-flex items-center gap-1" key={tt}>
            <Icon className="h-3.5 w-3.5" style={{ color: g.color }} />
            {g.label}
          </li>
        );
      })}
    </ul>
  );
}
