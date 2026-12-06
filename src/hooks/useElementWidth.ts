"use client";

import { useEffect, useRef, useState } from "react";

// Đo bề rộng thật của một phần tử (ResizeObserver) để vẽ SVG theo pixel.
// Lần render đầu (cả trên server) trả 0 → component tự bỏ qua phần vẽ, nên HTML
// server và client khớp nhau (không lỗi hydration); vẽ xong ngay sau khi mount.
export function useElementWidth<T extends Element>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, width] as const;
}
