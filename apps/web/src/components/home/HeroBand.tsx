import Image from "next/image";
import type { ReactNode } from "react";

interface HeroBandProps {
  /** Kỳ báo cáo và thời điểm cập nhật. */
  period: ReactNode;
  /** Huy hiệu nguồn dữ liệu (API hay giả lập). Đặt trên nền trắng riêng của nó. */
  source: ReactNode;
}

/**
 * Dải đầu trang chủ mang nhận diện Học viện.
 *
 * Nền là đỏ thương hiệu chuyển sang đỏ thẫm; chữ trắng đạt 5,7:1 ngay cả ở đầu sáng
 * nhất của dải. Đây là chỗ DUY NHẤT trên trang dùng một mảng đỏ lớn — phần dưới là
 * số liệu, và ở đó đỏ chỉ dành cho Học viện trên biểu đồ đối sánh.
 *
 * Huy hiệu nguồn dữ liệu cố ý nằm trên nền trắng: nó phải đọc được rõ như ở mọi
 * trang khác, không được chìm vào phần trang trí.
 */
export function HeroBand({ period, source }: HeroBandProps) {
  return (
    <section
      aria-label="Bảng điều khiển Marketing số và Thương hiệu"
      data-brand-band=""
      className="relative mb-4 overflow-hidden rounded-2xl bg-[linear-gradient(115deg,var(--brand)_0%,var(--brand)_45%,var(--brand-deep)_100%)] px-5 py-5 text-on-brand shadow-sm sm:px-7 sm:py-6"
    >
      {/* Hai vòng tròn mờ gợi quỹ đạo trong biểu tượng PTIT; chỉ để trang trí. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full border-[28px] border-on-brand/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -bottom-28 h-56 w-56 rounded-full border-[18px] border-on-brand/5"
      />

      <div className="relative flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1">
          {/* Từ màn hình vừa trở lên logo bên phải đã ghi tên Học viện; không lặp lại. */}
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase md:hidden">
            Học viện Công nghệ Bưu chính Viễn thông
          </p>
          <h1 className="mt-1.5 text-xl leading-tight font-bold sm:text-2xl">
            Bảng điều khiển Marketing số &amp; Thương hiệu
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
            {period}
          </p>
        </div>

        <div className="flex w-full flex-col items-start gap-3 md:w-auto md:items-end">
          <Image
            alt="Logo Học viện Công nghệ Bưu chính Viễn thông"
            className="hidden h-12 w-auto md:block"
            height={147}
            priority
            src="/brand/ptit-logo-ngang-trang.png"
            width={590}
          />
          <div className="text-ink">{source}</div>
        </div>
      </div>
    </section>
  );
}
