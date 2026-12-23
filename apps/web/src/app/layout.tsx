import type { Metadata } from "next";
import localFont from "next/font/local";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { BrandFooter } from "@/components/layout/BrandFooter";
import { TopBar } from "@/components/layout/TopBar";
import "./globals.css";

/**
 * Be Vietnam Pro — phông thiết kế riêng cho tiếng Việt, giấy phép SIL OFL 1.1
 * (fonts/OFL.txt). Tệp nằm sẵn trong repo, đã lược còn Latin + tiếng Việt, nên dựng
 * ảnh không cần gọi ra Google Fonts: máy chủ Học viện không ra được Internet vẫn dựng
 * được, đúng ràng buộc tự chủ hạ tầng ở CLAUDE.md.
 */
const beVietnamPro = localFont({
  src: [
    { path: "./fonts/BeVietnamPro-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/BeVietnamPro-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/BeVietnamPro-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/BeVietnamPro-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dashboard Marketing số & Thương hiệu — PTIT",
  description:
    "Hệ thống theo dõi hoạt động marketing số và sức khoẻ thương hiệu của Học viện Công nghệ Bưu chính Viễn thông.",
  robots: { index: false, follow: false },
};

/**
 * Thanh điều hướng dựng ở ĐÂY, không dựng trong từng trang.
 *
 * Trước đây chỉ `/` và `/du-lieu` gọi `<TopBar>`; chín trang còn lại không có thanh
 * điều hướng nào, mỗi trang tự làm một liên kết "← Về bảng điều khiển" riêng. Hệ quả:
 * từ `/kenh` không có đường nào sang `/muc-tieu`, và `/utm` với `/quan-tri` không vào
 * được từ bất kỳ đâu. Đặt ở layout gốc thì không trang nào bỏ sót được nữa.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`h-full scroll-pt-16 antialiased lg:scroll-pt-0 ${beVietnamPro.variable}`}>
      <body className="flex min-h-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          {children}
          <BrandFooter />
        </div>
      </body>
    </html>
  );
}
