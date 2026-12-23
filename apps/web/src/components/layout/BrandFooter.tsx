import Image from "next/image";

/**
 * Chân trang chung của mọi trang: một vạch đỏ thương hiệu và tên Học viện.
 *
 * Nằm ở layout gốc cùng `TopBar`, để không trang nào thiếu nhận diện. Phần ghi chú
 * riêng của từng trang (nguồn số liệu, cách đọc) vẫn do trang đó tự viết phía trên.
 */
export function BrandFooter() {
  return (
    <footer className="mt-8 border-t-[3px] border-brand bg-surface">
      <div className="mx-auto flex w-full max-w-[92rem] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 text-[11px] text-ink-secondary sm:px-6">
        <Image
          alt=""
          className="h-7 w-7 dark:hidden"
          height={147}
          src="/brand/ptit-bieu-tuong.png"
          width={147}
        />
        <Image
          alt=""
          className="hidden h-7 w-7 rounded bg-brand dark:block"
          height={147}
          src="/brand/ptit-bieu-tuong-trang.png"
          width={147}
        />
        <span className="font-semibold text-ink">
          Học viện Công nghệ Bưu chính Viễn thông
        </span>
        <span aria-hidden="true" className="h-3.5 w-px bg-hairline" />
        <span>Bảng điều khiển Marketing số &amp; Thương hiệu</span>
        <span className="ml-auto text-ink-muted">
          Nhiệm vụ nghiên cứu khoa học của Học viện
        </span>
      </div>
    </footer>
  );
}
