import Image from "next/image";
import type { ReactNode } from "react";
import type { Headline } from "@/lib/headline";

interface HeroBandProps {
  /** Câu kết luận, tính từ số liệu bởi `buildHeadline`. */
  headline: Headline;
  /** Kỳ báo cáo và thời điểm cập nhật. */
  period: ReactNode;
  /** Huy hiệu nguồn dữ liệu (API hay giả lập). Đặt trên nền trắng riêng của nó. */
  source: ReactNode;
}

/**
 * Dải đầu trang chủ theo lối bản tin lãnh đạo: mở đầu bằng MỘT câu kết luận thay vì
 * một tiêu đề trống, rồi hàng số liệu bên dưới nổi đè lên mép dải (trang tự đặt hàng
 * đó với lề âm `-mt-14`, nhỏ hơn phần đệm dưới `pb-20` ở đây để chừa một dải đỏ
 * mảnh dưới câu kết luận).
 *
 * Nền là đỏ thương hiệu chuyển sang đỏ thẫm; chữ trắng đạt 5,7:1 ngay ở đầu sáng
 * nhất. Đây là mảng đỏ lớn DUY NHẤT trên trang — phần dưới là số liệu, và ở đó đỏ chỉ
 * dành cho Học viện trên biểu đồ đối sánh. Phần nhấn trong câu dùng gạch chân thay vì
 * thêm màu, để không lẫn với màu trạng thái.
 *
 * Huy hiệu nguồn dữ liệu cố ý nằm trên nền trắng: nó phải đọc rõ như ở mọi trang khác.
 */
export function HeroBand({ headline, period, source }: HeroBandProps) {
  return (
    <section
      aria-label="Kết luận chính của kỳ báo cáo"
      className="relative rounded-2xl bg-[linear-gradient(118deg,var(--brand)_0%,var(--brand)_42%,var(--brand-deep)_100%)] px-5 pt-5 pb-20 text-on-brand shadow-sm sm:px-8 sm:pt-6"
      data-brand-band=""
    >
      {/* Hai vòng tròn mờ gợi quỹ đạo trong biểu tượng PTIT; chỉ để trang trí. Phần
          cắt viền nằm ở lớp bọc riêng này chứ không ở cả dải: cắt cả dải thì bảng giải
          thích (i) của huy hiệu nguồn dữ liệu bị xén mất. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <span className="absolute -top-40 -right-28 h-[30rem] w-[30rem] rounded-full border-[48px] border-on-brand/10" />
        <span className="absolute right-56 -bottom-64 h-96 w-96 rounded-full border-[26px] border-on-brand/5" />
      </span>

      <div className="relative flex flex-wrap items-start gap-x-8 gap-y-4">
        <div className="min-w-0 flex-1 basis-[32rem]">
          <p className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-full border border-on-brand/25 bg-on-brand/10 px-3 py-1 text-xs font-medium">
            {period}
          </p>
          <h1 className="mt-4 max-w-4xl text-2xl leading-tight font-bold tracking-tight text-balance sm:text-[2rem]">
            {headline.lead}
            {headline.emphasis ? (
              <span className="underline decoration-on-brand/50 decoration-[3px] underline-offset-[6px]">
                {headline.emphasis}
              </span>
            ) : null}
            {headline.trail}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed sm:text-base">
            {headline.detail}
          </p>
        </div>

        <div className="ml-auto flex flex-col items-end gap-3">
          <Image
            alt="Logo Học viện Công nghệ Bưu chính Viễn thông"
            className="hidden h-12 w-auto md:block"
            height={147}
            src="/brand/ptit-logo-ngang-trang.png"
            width={590}
          />
          <div className="text-ink">{source}</div>
        </div>
      </div>
    </section>
  );
}
