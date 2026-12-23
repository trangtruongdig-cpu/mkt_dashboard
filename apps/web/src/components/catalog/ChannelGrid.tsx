import {
  INDICATOR_STAGE_LABELS,
  IndicatorStageSchema,
  PILOT_CHANNELS,
  PilotChannelSchema,
  type IndicatorCatalogRow,
  type PilotChannel,
} from "@ptit/shared";
import { IndicatorChip } from "./IndicatorChip";

interface ChannelGridProps {
  catalog: IndicatorCatalogRow[];
  hrefFor: (code: string) => string;
  selected: string | null;
}

type Cot = PilotChannel | "hoc_vien";

const COT: readonly Cot[] = [...PilotChannelSchema.options, "hoc_vien"];

/**
 * Ma trận giai đoạn × kênh: mỗi ô là các chỉ số của giai đoạn đó dùng cho kênh đó.
 *
 * Một chỉ số có thể nằm ở nhiều kênh (W07 ở cả hai website) — đúng như mục 4 báo cáo
 * phân. Chỉ số không thuộc kênh thí điểm nào đi vào cột "Cấp Học viện", nên tổng số ô
 * mã nhiều hơn 68 nhưng không chỉ số nào bị bỏ sót.
 */
export function ChannelGrid({ catalog, hrefFor, selected }: ChannelGridProps) {
  const cuaO = (stage: string, cot: Cot) =>
    catalog.filter(
      (r) =>
        r.stage === stage &&
        (cot === "hoc_vien" ? r.channels.length === 0 : r.channels.includes(cot)),
    );

  return (
    <section className="rounded-xl border border-hairline bg-surface shadow-sm">
      <header className="border-b border-hairline px-4 py-3">
        <h2 className="text-[15px] font-semibold text-ink">
          Ma trận giai đoạn × kênh thí điểm
        </h2>
        <p className="text-xs text-ink-muted">
          Mỗi ô là các chỉ số của giai đoạn đó trên kênh đó. Bấm mã để xem trạng thái.
        </p>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] table-fixed text-[12px]">
          <caption className="sr-only">
            Chỉ số theo giai đoạn hành trình và kênh thí điểm
          </caption>
          <thead className="bg-surface-inset text-[11px] text-ink-muted">
            <tr>
              <th className="w-28 px-3 py-2 text-left font-semibold" scope="col">
                Giai đoạn
              </th>
              {COT.map((c) => (
                <th className="px-1.5 py-2 text-left font-semibold" key={c} scope="col">
                  {c === "hoc_vien" ? (
                    <>
                      <span className="block text-ink">Cấp Học viện</span>
                      <span className="hidden font-normal 2xl:block">Không gắn kênh thí điểm</span>
                    </>
                  ) : (
                    <>
                      <span className="block text-ink">{PILOT_CHANNELS[c].label}</span>
                      <span className="hidden font-normal 2xl:block">{PILOT_CHANNELS[c].owner}</span>
                    </>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {IndicatorStageSchema.options.map((stage) => (
              <tr className="border-t border-hairline align-top" key={stage}>
                <th className="px-3 py-2.5 text-left text-[11.5px] font-semibold text-ink" scope="row">
                  {INDICATOR_STAGE_LABELS[stage]}
                </th>
                {COT.map((c) => {
                  const rows = cuaO(stage, c);
                  return (
                    <td
                      className={`px-1.5 py-2.5 ${c === "hoc_vien" ? "bg-surface-inset/50" : ""}`}
                      key={c}
                    >
                      {rows.length === 0 ? (
                        <span aria-hidden="true" className="text-ink-muted">
                          ·
                        </span>
                      ) : (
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
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
