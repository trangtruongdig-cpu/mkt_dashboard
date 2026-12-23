import {
  buildIndicatorCatalog,
  DATA_PROVIDER_LABELS,
  DataProviderSchema,
  INDICATOR_AVAILABILITY_LABELS,
  INDICATOR_LEVEL_LABELS,
  INDICATOR_SOURCE_LABELS,
  INDICATOR_STAGE_LABELS,
  IndicatorAvailabilitySchema,
  IndicatorStageSchema,
  PILOT_CHANNELS,
  PilotChannelSchema,
  type CascadeKpi,
  type IndicatorAvailability,
  type IndicatorCatalogRow,
  type Objective,
  type PilotChannel,
} from "@ptit/shared";
import Link from "next/link";
import { z } from "zod";
import { ChannelGrid } from "@/components/catalog/ChannelGrid";
import { IndicatorChip } from "@/components/catalog/IndicatorChip";
import { IndicatorDetail } from "@/components/catalog/IndicatorDetail";
import { JourneyFunnel } from "@/components/catalog/JourneyFunnel";
import { AVAILABILITY_GLYPH } from "@/components/kpi/glyphs";
import { getKpiData } from "@/lib/api";
import { formatMetric } from "@/lib/format";
import { objectiveLabel } from "@/lib/objective-label";

export const dynamic = "force-dynamic";

/** Bộ lọc trên URL. Tham số hỏng thì bỏ qua bộ lọc chứ không làm sập trang. */
const BoLocSchema = z.object({
  tt: IndicatorAvailabilitySchema.optional().catch(undefined),
  kenh: PilotChannelSchema.optional().catch(undefined),
  /** Mã chỉ số đang mở trong khung chi tiết. Mã lạ thì coi như chưa chọn. */
  ma: z.string().regex(/^[WSBCX]\d{2}$/).optional().catch(undefined),
});

interface TrangProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const KENH = PilotChannelSchema.options;
const TRANG_THAI = IndicatorAvailabilitySchema.options;

function duongDan(
  tt?: IndicatorAvailability,
  kenh?: PilotChannel,
  ma?: string,
  neo = "#ma-tran",
) {
  const q = new URLSearchParams();
  if (tt) q.set("tt", tt);
  if (kenh) q.set("kenh", kenh);
  if (ma) q.set("ma", ma);
  const s = q.toString();
  return `/bo-chi-so${s ? `?${s}` : ""}${neo}`;
}

/**
 * BỘ CHỈ SỐ SẢN PHẨM 1 — ma trận 68 chỉ số đề xuất với Học viện và trạng thái khai thác.
 *
 * Trang trả lời ba câu hỏi theo thứ tự:
 *   1. Trong 68 chỉ số đề xuất, hệ thống đang khai thác được bao nhiêu?
 *   2. Phần còn thiếu phải lấy ở đâu, và ai cần làm?
 *   3. Từng chỉ số áp dụng cho kênh nào, đang lấy từ đâu hoặc cần lấy từ đâu?
 *
 * Số đo chỉ hiện ở chỉ số "đang khai thác". Chỉ số có số minh hoạ hoặc ước lượng trên
 * cây mục tiêu KHÔNG hiện số ở đây — trang này là bản đồ dữ liệu, đặt một con số ước
 * lượng vào đây sẽ làm người đọc tưởng nó đã đo được.
 */
export default async function TrangBoChiSo({ searchParams }: TrangProps) {
  const thamSo = await searchParams;
  const boLoc = BoLocSchema.parse({
    tt: typeof thamSo.tt === "string" ? thamSo.tt : undefined,
    kenh: typeof thamSo.kenh === "string" ? thamSo.kenh : undefined,
    ma: typeof thamSo.ma === "string" ? thamSo.ma : undefined,
  });

  const catalog = buildIndicatorCatalog();
  const { cascade, source } = await getKpiData();
  const kpiByKey = new Map(cascade.kpis.map((k) => [k.key, k]));
  const objectiveByKey = new Map(cascade.objectives.map((o) => [o.key, o]));

  const dangChon = catalog.find((r) => r.code === boLoc.ma) ?? null;
  // Bấm một mã giữ nguyên bộ lọc đang có; không nhảy trang, khung chi tiết tự cập nhật.
  const hrefFor = (code: string) =>
    duongDan(boLoc.tt, boLoc.kenh, code === dangChon?.code ? undefined : code, "");

  const dem = (tt: IndicatorAvailability) =>
    catalog.filter((r) => r.status.availability === tt).length;

  const hienThi = catalog.filter(
    (r) =>
      (!boLoc.tt || r.status.availability === boLoc.tt) &&
      (!boLoc.kenh || r.channels.includes(boLoc.kenh)),
  );

  // Gom việc cần làm theo người phải làm — đây là phần trả lời "chưa có thì lấy ở đâu".
  const theoDauMoi = DataProviderSchema.options
    .map((p) => ({
      provider: p,
      rows: catalog.filter(
        (r) => r.status.availability !== "dang_khai_thac" && r.status.provider === p,
      ),
    }))
    .filter((g) => g.rows.length > 0)
    .sort((a, b) => b.rows.length - a.rows.length);

  return (
    <main className="mx-auto w-full max-w-[92rem] flex-1 px-4 py-6 sm:px-6">
      <header className="mb-5 max-w-4xl">
        <p className="text-xs font-semibold tracking-wide text-brand-ink uppercase">
          Sản phẩm 1 · Đề xuất với Học viện
        </p>
        <h1 className="mt-1 text-xl font-semibold text-ink sm:text-2xl">
          Bộ chỉ số theo dõi marketing và thương hiệu số
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          {catalog.length} chỉ số đề xuất, xếp theo hành trình thí sinh, kèm bốn kênh
          thí điểm. Mỗi chỉ số được đối chiếu với kho dữ liệu của hệ thống: đã khai thác
          được chưa, đang lấy từ đâu, và nếu chưa có thì cần lấy ở đâu.
        </p>
      </header>

      {/* 1 · Bao nhiêu chỉ số đã khai thác được. */}
      <section
        aria-label="Tổng hợp trạng thái khai thác"
        className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {TRANG_THAI.map((tt) => {
          const g = AVAILABILITY_GLYPH[tt];
          const Icon = g.icon;
          const n = dem(tt);
          const chon = boLoc.tt === tt;
          return (
            <Link
              aria-current={chon ? "true" : undefined}
              className={`rounded-xl border bg-surface p-4 shadow-sm transition-colors ${
                chon
                  ? "border-brand-line ring-1 ring-brand-line/30"
                  : "border-hairline hover:border-baseline"
              }`}
              href={chon ? duongDan(undefined, boLoc.kenh) : duongDan(tt, boLoc.kenh)}
              key={tt}
            >
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink-secondary">
                <Icon className="h-4 w-4 shrink-0" style={{ color: g.color }} />
                {g.label}
              </span>
              <span className="mt-2 flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tracking-tight text-ink tabular-nums">
                  {n}
                </span>
                <span className="text-xs text-ink-muted">/ {catalog.length} chỉ số</span>
              </span>
              <span
                aria-hidden="true"
                className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-inset"
              >
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${(n / catalog.length) * 100}%`, background: g.color }}
                />
              </span>
            </Link>
          );
        })}
      </section>

      {/* 2 · Phễu và ma trận lưới, bấm mã nào thì khung bên phải hiện trạng thái mã đó. */}
      <section className="mb-5 space-y-4">
        <JourneyFunnel catalog={catalog} hrefFor={hrefFor} selected={dangChon?.code ?? null} />
        <ChannelGrid catalog={catalog} hrefFor={hrefFor} selected={dangChon?.code ?? null} />
      </section>

      {/* Khung chi tiết trượt ra từ cạnh phải, đè lên trang thay vì chiếm một cột: phễu
          cần cả bề ngang để đặt thông tin hai bên. Không che toàn trang, nên vẫn bấm
          được mã khác ngay khi khung đang mở. */}
      {dangChon ? (
        <aside
          aria-label={`Chi tiết chỉ số ${dangChon.code}`}
          className="fixed inset-y-0 right-0 z-50 w-full max-w-[26rem] overflow-y-auto overscroll-contain border-l border-hairline bg-surface shadow-2xl"
        >
          <IndicatorDetail
            closeHref={duongDan(boLoc.tt, boLoc.kenh, undefined, "")}
            demo={source === "demo"}
            kpi={dangChon.status.kpiKey ? kpiByKey.get(dangChon.status.kpiKey) : undefined}
            objective={objectiveByKey.get(dangChon.status.objectiveKey)}
            row={dangChon}
          />
        </aside>
      ) : null}

      <section className="mb-5 grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <MaTranGiaiDoan catalog={catalog} />
        <ViecCanLam
          hrefFor={hrefFor}
          nhom={theoDauMoi} selected={dangChon?.code ?? null} />
      </section>

      {/* 3 · Ma trận chính. */}
      <section
        aria-labelledby="ma-tran-tieu-de"
        className="rounded-xl border border-hairline bg-surface shadow-sm"
        id="ma-tran"
      >
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-hairline px-4 py-3">
          <div>
            <h2 className="text-[15px] font-semibold text-ink" id="ma-tran-tieu-de">
              Danh sách đầy đủ 68 chỉ số
            </h2>
            <p className="text-xs text-ink-muted">
              Đang hiện {hienThi.length} / {catalog.length} chỉ số
              {" · chỉ hiện số đo khi giá trị vừa được đọc từ kho dữ liệu"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-ink-muted">Kênh:</span>
            <Chip chon={!boLoc.kenh} href={duongDan(boLoc.tt, undefined)}>
              Tất cả
            </Chip>
            {KENH.map((k) => (
              <Chip
                chon={boLoc.kenh === k}
                href={duongDan(boLoc.tt, boLoc.kenh === k ? undefined : k)}
                key={k}
              >
                {PILOT_CHANNELS[k].label}
              </Chip>
            ))}
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[64rem] text-[12.5px]">
            <caption className="sr-only">
              Bộ chỉ số đề xuất theo giai đoạn hành trình, kênh thí điểm áp dụng và
              trạng thái khai thác dữ liệu
            </caption>
            <thead className="bg-surface-inset text-left text-[11px] text-ink-muted">
              <tr>
                <th className="px-3 py-2 font-semibold" scope="col">Mã</th>
                <th className="px-3 py-2 font-semibold" scope="col">Chỉ số</th>
                <th className="px-2 py-2 text-center font-semibold" scope="col">
                  <abbr title="Mức ưu tiên: A thí điểm trước, B cần thêm điều kiện, C theo đợt/mùa">
                    Mức
                  </abbr>
                </th>
                <th className="px-2 py-2 font-semibold" scope="col">Nguồn</th>
                {KENH.map((k) => (
                  <th
                    className="w-14 px-1 py-2 text-center font-semibold"
                    key={k}
                    scope="col"
                    title={`${PILOT_CHANNELS[k].label} — ${PILOT_CHANNELS[k].owner}`}
                  >
                    {PILOT_CHANNELS[k].short}
                  </th>
                ))}
                <th className="px-3 py-2 font-semibold" scope="col">Trạng thái</th>
                <th className="px-3 py-2 font-semibold" scope="col">
                  Đang lấy từ đâu / cần lấy ở đâu
                </th>
              </tr>
            </thead>
            {IndicatorStageSchema.options.map((stage) => {
              const rows = hienThi.filter((r) => r.stage === stage);
              if (rows.length === 0) return null;
              return (
                <tbody key={stage}>
                  <tr className="border-t border-hairline bg-brand-line/5">
                    <th
                      className="px-3 py-2 text-left text-[11px] font-bold tracking-wide text-brand-ink uppercase"
                      colSpan={10}
                      scope="rowgroup"
                    >
                      {INDICATOR_STAGE_LABELS[stage]}
                      <span className="ml-2 font-medium text-ink-muted normal-case">
                        {rows.length} chỉ số
                      </span>
                    </th>
                  </tr>
                  {rows.map((r) => (
                    <DongChiSo
                      key={r.code}
                      kpi={r.status.kpiKey ? kpiByKey.get(r.status.kpiKey) : undefined}
                      objective={objectiveByKey.get(r.status.objectiveKey)}
                      row={r}
                    />
                  ))}
                </tbody>
              );
            })}
          </table>
          {hienThi.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-muted">
              Không có chỉ số nào khớp bộ lọc.
            </p>
          ) : null}
        </div>

        <footer className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-hairline px-4 py-3 text-[11px] text-ink-muted">
          <span>
            Mã nguồn:{" "}
            {Object.entries(INDICATOR_SOURCE_LABELS)
              .map(([ma, ten]) => `${ma} ${ten}`)
              .join(" · ")}
          </span>
          <span>
            Mức: A {INDICATOR_LEVEL_LABELS.A.toLowerCase()}; B{" "}
            {INDICATOR_LEVEL_LABELS.B.toLowerCase()}; C {INDICATOR_LEVEL_LABELS.C.toLowerCase()}.
          </span>
        </footer>
      </section>

      <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
        Đặc tả trích nguyên văn từ báo cáo Sản phẩm 1 (mục 3 và mục 4). Trạng thái khai
        thác do nhóm dự án đối chiếu với kho dữ liệu và cây mục tiêu ngày 23/12/2026.
      </p>
    </main>
  );
}

function Chip({
  href,
  chon,
  children,
}: {
  href: string;
  chon: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      aria-current={chon ? "true" : undefined}
      className={
        chon
          ? "rounded-full border border-brand-line bg-brand-line/10 px-2.5 py-1 text-[11.5px] font-medium text-brand-ink"
          : "rounded-full border border-hairline px-2.5 py-1 text-[11.5px] text-ink-secondary hover:border-baseline hover:text-ink"
      }
      href={href}
    >
      {children}
    </Link>
  );
}

/** Bảng nhỏ: số chỉ số theo giai đoạn × trạng thái khai thác. */
function MaTranGiaiDoan({ catalog }: { catalog: IndicatorCatalogRow[] }) {
  return (
    <section className="rounded-xl border border-hairline bg-surface shadow-sm">
      <header className="border-b border-hairline px-4 py-3">
        <h2 className="text-[15px] font-semibold text-ink">
          Giai đoạn hành trình × trạng thái
        </h2>
        <p className="text-xs text-ink-muted">
          Phần thiếu nằm ở đâu trên hành trình thí sinh
        </p>
      </header>
      <div className="overflow-x-auto p-2">
        <table className="w-full text-[12.5px]">
          <caption className="sr-only">
            Số chỉ số theo giai đoạn hành trình và trạng thái khai thác
          </caption>
          <thead>
            <tr className="text-[11px] text-ink-muted">
              <th className="px-2 py-1.5 text-left font-semibold" scope="col">Giai đoạn</th>
              {TRANG_THAI.map((tt) => {
                const g = AVAILABILITY_GLYPH[tt];
                const Icon = g.icon;
                return (
                  <th className="px-2 py-1.5 text-center font-semibold" key={tt} scope="col">
                    <span className="inline-flex items-center gap-1" title={g.label}>
                      <Icon className="h-3.5 w-3.5" style={{ color: g.color }} />
                      <span className="sr-only">{g.label}</span>
                      <span aria-hidden="true" className="hidden xl:inline">
                        {g.label.split(",")[0].split(" — ")[0]}
                      </span>
                    </span>
                  </th>
                );
              })}
              <th className="px-2 py-1.5 text-right font-semibold" scope="col">Tổng</th>
            </tr>
          </thead>
          <tbody>
            {IndicatorStageSchema.options.map((stage) => {
              const rows = catalog.filter((r) => r.stage === stage);
              return (
                <tr className="border-t border-hairline" key={stage}>
                  <th className="px-2 py-2 text-left font-medium text-ink" scope="row">
                    {INDICATOR_STAGE_LABELS[stage]}
                  </th>
                  {TRANG_THAI.map((tt) => {
                    const n = rows.filter((r) => r.status.availability === tt).length;
                    return (
                      <td
                        className={`px-2 py-2 text-center tabular-nums ${
                          n === 0 ? "text-ink-muted" : "font-semibold text-ink"
                        }`}
                        key={tt}
                      >
                        {n === 0 ? "·" : n}
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-right text-ink-secondary tabular-nums">
                    {rows.length}
                  </td>
                </tr>
              );
            })}
            <tr className="border-t-2 border-hairline">
              <th className="px-2 py-2 text-left font-semibold text-ink" scope="row">Tổng</th>
              {TRANG_THAI.map((tt) => (
                <td className="px-2 py-2 text-center font-bold text-ink tabular-nums" key={tt}>
                  {catalog.filter((r) => r.status.availability === tt).length}
                </td>
              ))}
              <td className="px-2 py-2 text-right font-bold text-ink tabular-nums">
                {catalog.length}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Khối "chưa có thì lấy ở đâu": gom chỉ số chưa khai thác theo người phải làm. */
function ViecCanLam({
  nhom,
  hrefFor,
  selected,
}: {
  nhom: { provider: z.infer<typeof DataProviderSchema>; rows: IndicatorCatalogRow[] }[];
  hrefFor: (code: string) => string;
  selected: string | null;
}) {
  return (
    <section className="rounded-xl border border-hairline bg-surface shadow-sm">
      <header className="border-b border-hairline px-4 py-3">
        <h2 className="text-[15px] font-semibold text-ink">
          Chỉ số chưa khai thác: cần lấy ở đâu
        </h2>
        <p className="text-xs text-ink-muted">
          Gom theo người phải làm bước tiếp theo
        </p>
      </header>
      <ul className="divide-y divide-hairline">
        {nhom.map((g) => (
          <li className="px-4 py-2.5" key={g.provider}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[12.5px] font-medium text-ink">
                {DATA_PROVIDER_LABELS[g.provider]}
              </span>
              <span className="shrink-0 text-[12px] font-semibold text-ink tabular-nums">
                {g.rows.length}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {g.rows.map((r) => (
                <IndicatorChip
                  href={hrefFor(r.code)}
                  key={r.code}
                  row={r}
                  selected={selected === r.code}
                />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Một dòng của ma trận. Phần đặc tả đầy đủ gấp sau tên chỉ số. */
function DongChiSo({
  row,
  kpi,
  objective,
}: {
  row: IndicatorCatalogRow;
  kpi: CascadeKpi | undefined;
  objective: Objective | undefined;
}) {
  const g = AVAILABILITY_GLYPH[row.status.availability];
  const Icon = g.icon;
  const soDo =
    row.status.availability === "dang_khai_thac" && kpi?.measured && kpi.value !== null
      ? formatMetric(kpi.value, kpi.unit)
      : null;

  return (
    <tr className="border-t border-hairline align-top target:bg-brand-line/10" id={`chi-so-${row.code}`}>
      <td className="px-3 py-2.5 font-mono text-[12px] font-semibold text-ink">
        {row.code}
      </td>
      <td className="w-[19rem] px-3 py-2.5">
        <details>
          <summary className="font-medium text-ink hover:text-brand-ink">
            {row.name}
            {objective ? (
              <span className="mt-0.5 block text-[11px] font-normal text-brand-ink">
                → {objectiveLabel(objective)}
              </span>
            ) : null}
          </summary>
          <dl className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-ink-secondary">
            <div>
              <dt className="inline font-semibold text-ink">Định nghĩa: </dt>
              <dd className="inline">{row.definition}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-ink">Cách tính: </dt>
              <dd className="inline">{row.formula}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-ink">Đơn vị · kỳ đo: </dt>
              <dd className="inline">
                {row.unit} · {row.period}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-ink">Dùng để: </dt>
              <dd className="inline">{row.purpose}</dd>
            </div>
          </dl>
        </details>
      </td>
      <td className="px-2 py-2.5 text-center">
        <span
          className="inline-grid h-5 w-5 place-items-center rounded bg-surface-inset text-[11px] font-bold text-ink-secondary"
          title={INDICATOR_LEVEL_LABELS[row.level]}
        >
          {row.level}
        </span>
      </td>
      <td className="px-2 py-2.5">
        <span className="flex gap-1">
          {row.sources.map((s) => (
            <abbr
              className="rounded border border-hairline px-1 font-mono text-[11px] text-ink-secondary no-underline"
              key={s}
              title={INDICATOR_SOURCE_LABELS[s]}
            >
              {s}
            </abbr>
          ))}
        </span>
      </td>
      {KENH.map((k) => (
        <td className="px-1 py-2.5 text-center" key={k}>
          {row.channels.includes(k) ? (
            <span
              className="inline-block h-2.5 w-2.5 rounded-full bg-brand"
              title={`Áp dụng cho ${PILOT_CHANNELS[k].label}`}
            >
              <span className="sr-only">Có</span>
            </span>
          ) : (
            <span aria-hidden="true" className="text-ink-muted/50">
              ·
            </span>
          )}
        </td>
      ))}
      <td className="px-3 py-2.5">
        <span
          className="inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap"
          style={{ color: g.color }}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="text-ink">{INDICATOR_AVAILABILITY_LABELS[row.status.availability]}</span>
        </span>
        {soDo ? (
          <p className="mt-1 pl-[1.375rem] text-[12px] whitespace-nowrap text-ink-muted">
            Số đo:{" "}
            <span className="font-semibold text-ink tabular-nums">{soDo}</span>
          </p>
        ) : null}
      </td>
      <td className="min-w-[22rem] px-3 py-2.5 text-[12px] leading-snug text-ink-secondary">
        <p>{row.status.current}</p>
        {row.status.next ? (
          <p className="mt-1 text-ink">
            <span className="font-semibold text-brand-ink">Cần: </span>
            {row.status.next}
          </p>
        ) : null}
        {row.status.provider ? (
          <p className="mt-0.5 text-[11px] text-ink-muted">
            {DATA_PROVIDER_LABELS[row.status.provider]}
          </p>
        ) : null}
      </td>
    </tr>
  );
}
