import Link from "next/link";

import { breadcrumbLd, type BreadcrumbItem } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

// Breadcrumb = đường dẫn phân cấp "Trang chủ › Học phí theo trường › HUTECH".
// Một mảng `items` sinh ra CẢ HAI dạng, nên chúng không thể lệch nhau:
//   - dòng link người đọc thấy (<nav aria-label="Breadcrumb">),
//   - JSON-LD `BreadcrumbList` cho Google / bot AI (vô hình).
// Mục cuối là trang hiện tại: chữ thường, không link, có aria-current="page".
//
// Màn hẹp (< sm) chỉ hiện "‹ <trang cha>" — cả chuỗi 3–4 mục sẽ xuống 2–3 dòng.
// Trang nào đã có sẵn link về trang cha ngay dưới (vd. hàng logo trường ở trang
// ngành–trường) thì truyền `mobileBackLink={false}` để khỏi lặp.
// Cùng kiểu với breadcrumb ở /bai-viet/[slug] (mockup BlogPost.dc.html).
export default function Breadcrumb({
  items,
  mobileBackLink = true,
}: {
  items: BreadcrumbItem[];
  mobileBackLink?: boolean;
}) {
  const parent = items.at(-2);

  return (
    <>
      <JsonLd data={breadcrumbLd(items)} />
      <nav
        aria-label="Breadcrumb"
        className="mb-3 hidden text-xs text-ink-3 sm:block"
      >
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((it, i) => {
            const isCurrent = i === items.length - 1;
            return (
              <li key={it.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>›</span>}
                {isCurrent ? (
                  <span aria-current="page" className="text-ink-2">
                    {it.name}
                  </span>
                ) : (
                  <Link href={it.path} className="hover:text-ink">
                    {it.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {mobileBackLink && parent && (
        <Link
          href={parent.path}
          className="mb-3 inline-flex items-center gap-1 text-sm text-accent-ink sm:hidden"
        >
          <span aria-hidden>‹</span> {parent.name}
        </Link>
      )}
    </>
  );
}
