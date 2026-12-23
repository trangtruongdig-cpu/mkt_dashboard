import {
  INDICATOR_STAGE_LABELS,
  IndicatorAvailabilitySchema,
  type IndicatorCatalogRow,
  type IndicatorStage,
} from "@ptit/shared";
import { AVAILABILITY_GLYPH } from "@/components/kpi/glyphs";
import { IndicatorChip } from "./IndicatorChip";

/** Năm tầng phễu, đúng thứ tự hành trình thí sinh của báo cáo (mục 2.3). */
const TANG_PHEU: readonly IndicatorStage[] = [
  "nhan_biet",
  "quan_tam",
  "can_nhac",
  "dang_ky",
  "sau_nhap_hoc",
];

/** Câu hỏi mỗi tầng trả lời — lấy từ cột "Giai đoạn và ý nghĩa" của báo cáo. */
const Y_NGHIA: Record<IndicatorStage, string> = {
  nhan_biet: "Học sinh có biết và nhận ra tên Học viện không",
  quan_tam: "Học sinh có chủ động tìm thông tin, đặt câu hỏi không",
  can_nhac: "Học sinh so sánh ngành, học phí, điều kiện ra sao",
  dang_ky: "Bao nhiêu người thực sự nộp hồ sơ và nhập học",
  sau_nhap_hoc: "Người học có ở lại, có việc làm, có nói tốt về trường không",
  xuyen_suot: "Thuộc tính, sắc thái, cạnh tranh và nguồn lực — đọc ở mọi tầng",
};

interface JourneyFunnelProps {
  catalog: IndicatorCatalogRow[];
  hrefFor: (code: string) => string;
  selected: string | null;
}

/**
 * Phễu hành trình thí sinh: năm tầng hẹp dần, mỗi tầng chứa các mã chỉ số của nó.
 *
 * Độ rộng các tầng là HÌNH PHỄU QUY ƯỚC, không mã hoá số lượng — số chỉ số mỗi tầng
 * ghi bằng chữ ngay trên tầng. Nhóm "thương hiệu xuyên suốt" không thuộc tầng nào nên
 * đứng thành cột riêng bên cạnh, thay vì bị nhét vào đáy phễu như một bước cuối.
 */
export function JourneyFunnel({ catalog, hrefFor, selected }: JourneyFunnelProps) {
  const xuyenSuot = catalog.filter((r) => r.stage === "xuyen_suot");

  return (
    <section className="rounded-xl border border-hairline bg-surface shadow-sm">
      <header className="border-b border-hairline px-4 py-3">
        <h2 className="text-[15px] font-semibold text-ink">Phễu hành trình thí sinh</h2>
        <p className="text-xs text-ink-muted">
          Bấm vào một mã chỉ số để xem trạng thái khai thác
        </p>
      </header>

      <div className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1fr)_15rem]">
        <ol className="flex flex-col items-center gap-1.5">
          {TANG_PHEU.map((stage, i) => {
            const rows = catalog.filter((r) => r.stage === stage);
            // 100% → 68%: đủ hẹp để đọc ra hình phễu, đủ rộng để tầng đáy chứa được mã.
            const rong = 100 - i * 8;
            return (
              <li
                className="relative w-full rounded-lg border px-3 py-2.5"
                key={stage}
                style={{
                  maxWidth: `${rong}%`,
                  borderColor: `color-mix(in srgb, var(--brand-line) ${30 + i * 10}%, transparent)`,
                  background: `color-mix(in srgb, var(--brand-line) ${5 + i * 3}%, var(--surface))`,
                }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className="text-[13px] font-semibold text-ink">
                    <span className="mr-1.5 inline-grid h-5 w-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-on-brand">
                      {i + 1}
                    </span>
                    {INDICATOR_STAGE_LABELS[stage]}
                  </p>
                  <TomTat rows={rows} />
                </div>
                <p className="mt-0.5 mb-2 text-[11.5px] text-ink-secondary">{Y_NGHIA[stage]}</p>
                <div className="flex flex-wrap gap-1">
                  {rows.map((r) => (
                    <IndicatorChip
                      href={hrefFor(r.code)}
                      key={r.code}
                      row={r}
                      selected={selected === r.code}
                    />
                  ))}
                </div>
              </li>
            );
          })}
        </ol>

        <aside className="rounded-lg border border-dashed border-baseline px-3 py-2.5">
          <p className="text-[13px] font-semibold text-ink">
            {INDICATOR_STAGE_LABELS.xuyen_suot}
          </p>
          <TomTat rows={xuyenSuot} />
          <p className="mt-1 mb-2 text-[11.5px] text-ink-secondary">{Y_NGHIA.xuyen_suot}</p>
          <div className="flex flex-wrap gap-1">
            {xuyenSuot.map((r) => (
              <IndicatorChip
                href={hrefFor(r.code)}
                key={r.code}
                row={r}
                selected={selected === r.code}
              />
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

/** "3/12 đang khai thác" kèm các trạng thái khác có mặt trong tầng. */
function TomTat({ rows }: { rows: IndicatorCatalogRow[] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-[11px] text-ink-muted">
      <span className="font-medium text-ink-secondary">{rows.length} chỉ số</span>
      {IndicatorAvailabilitySchema.options.map((tt) => {
        const n = rows.filter((r) => r.status.availability === tt).length;
        if (n === 0) return null;
        const g = AVAILABILITY_GLYPH[tt];
        const Icon = g.icon;
        return (
          <span className="inline-flex items-center gap-0.5" key={tt} title={g.label}>
            <Icon className="h-3 w-3" style={{ color: g.color }} />
            <span className="tabular-nums">{n}</span>
            <span className="sr-only">{g.label}</span>
          </span>
        );
      })}
    </p>
  );
}
