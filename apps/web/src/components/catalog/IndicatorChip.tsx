import type { IndicatorCatalogRow } from "@ptit/shared";
import Link from "next/link";
import { AVAILABILITY_GLYPH } from "@/components/kpi/glyphs";

interface IndicatorChipProps {
  row: IndicatorCatalogRow;
  href: string;
  selected: boolean;
}

/**
 * Một ô mã chỉ số, bấm vào để mở khung chi tiết.
 *
 * Trạng thái mang cả HÌNH lẫn màu: hình nhỏ đầu ô đổi theo trạng thái, nên phễu và
 * ma trận vẫn đọc được khi in đen trắng hoặc với người mù màu. Màu nền chỉ là lớp tô
 * nhạt pha từ màu trạng thái, không có mã màu riêng nào ở đây.
 */
export function IndicatorChip({ row, href, selected }: IndicatorChipProps) {
  const g = AVAILABILITY_GLYPH[row.status.availability];
  const Icon = g.icon;
  return (
    <Link
      aria-current={selected ? "true" : undefined}
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-ink transition-shadow hover:shadow-sm ${
        selected ? "ring-2 ring-brand-line ring-offset-1 ring-offset-surface" : ""
      }`}
      href={href}
      // Có neo (#chi-tiet) thì cuộn tới khung chi tiết; không có neo thì giữ nguyên chỗ.
      scroll={href.includes("#")}
      style={{
        borderColor: `color-mix(in srgb, ${g.color} 45%, transparent)`,
        background: `color-mix(in srgb, ${g.color} 12%, var(--surface))`,
      }}
      title={`${row.code} · ${row.name} — ${g.label}`}
    >
      <Icon className="h-3 w-3 shrink-0" style={{ color: g.color }} />
      {row.code}
    </Link>
  );
}
