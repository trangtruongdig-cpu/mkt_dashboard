"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_CONG_CU, NAV_DOC, type NavItem } from "./TopBar";

/**
 * Thanh điều hướng dọc bên trái, cho màn hình từ 1024px trở lên.
 *
 * Dưới ngưỡng đó `TopBar` thay chỗ nó. Hai thanh dùng CHUNG một danh sách mục
 * (`NAV_DOC`, `NAV_CONG_CU` trong TopBar.tsx), nên thêm một trang chỉ sửa một chỗ.
 *
 * Thanh dọc thay cho thanh ngang vì thanh ngang đã chạm trần: mười mục buộc nhãn chữ
 * phải ẩn dưới 1400px. Thanh dọc luôn hiện đủ nhãn, và còn chỗ cho nhóm trang mới.
 */
export function AppSidebar() {
  const active = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-hairline bg-surface px-3.5 py-5 lg:flex">
      <Link className="flex items-center gap-2.5 px-1.5" href="/">
        <Image
          alt="Logo PTIT"
          className="h-10 w-10 shrink-0 dark:hidden"
          height={147}
          priority
          src="/brand/ptit-bieu-tuong.png"
          width={147}
        />
        <Image
          alt="Logo PTIT"
          className="hidden h-10 w-10 shrink-0 rounded-md bg-brand dark:block"
          height={147}
          priority
          src="/brand/ptit-bieu-tuong-trang.png"
          width={147}
        />
        <span className="min-w-0">
          <span className="block text-[14px] leading-tight font-bold text-ink">
            Bảng điều khiển
          </span>
          <span className="mt-0.5 block text-[11px] leading-tight font-semibold whitespace-nowrap text-brand-ink">
            Marketing số &amp; Thương hiệu
          </span>
        </span>
      </Link>

      <NavGroup active={active} items={NAV_DOC} title="Đọc kết quả" />
      <NavGroup active={active} items={NAV_CONG_CU} title="Công cụ & vận hành" />

      <p className="mt-auto rounded-lg border border-hairline bg-surface-inset px-3 py-2.5 text-[11px] leading-snug text-ink-secondary">
        Hệ thống nội bộ của Học viện. Số liệu đọc theo khung mục tiêu ba tầng: kinh
        doanh → marketing → truyền thông.
      </p>
    </aside>
  );
}

interface NavGroupProps {
  title: string;
  items: readonly NavItem[];
  active: string;
}

function NavGroup({ title, items, active }: NavGroupProps) {
  return (
    <nav aria-label={title}>
      <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase">
        {title}
      </p>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          // Trang con làm sáng mục cha: ở `/muc-tieu/sua` thì "Mục tiêu" vẫn sáng.
          const isActive =
            active === item.href ||
            (item.href !== "/" && active.startsWith(`${item.href}/`));
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors ${
                  isActive
                    ? "bg-brand-line/10 font-semibold text-brand-ink shadow-[inset_3px_0_0_var(--brand-line)]"
                    : "font-medium text-ink-secondary hover:bg-surface-inset hover:text-ink"
                }`}
                href={item.href}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
