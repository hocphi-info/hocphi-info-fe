"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { setOne, writeParams } from "@/lib/url";
import { trackDebounced } from "@/lib/track";

// Client Component — the "Tìm nhanh" box, used on both screens. On /nganh it
// matches school + major names; on /truong it matches school name (+ short
// name) only — each screen's own parser/filter decides (parseMajorFilters /
// filterMajorRows vs parseSchoolFilters / filterSchoolRows). It is NOT a search-as-you-type
// dropdown anymore: whatever the user types goes straight into `?q=`
// (replaceState — no history spam, no server round-trip), and MajorResultsView
// re-derives the visible rows from it on the spot. The full row list is already
// in the browser, so filtering ~150 rows by name is instant — there is nothing
// to debounce and nothing to fetch. `?q=` is parsed in lib/filters.ts
// (parseMajorFilters) and matched against "tên trường + tên viết tắt + tên
// ngành", bỏ dấu — same rule as the backend `?search=` param. Wording differs
// per screen, so the placeholder / aria-label are optional props.
//
// Why this box keeps a local `draft` (unlike FilterPanel's URL-only inputs):
// replaceState updates useSearchParams() *in a transition*, i.e. one render
// LATER than the keystroke. If `value` came straight from the URL, React would
// put the old string back into the <input> right after onChange — and a
// Vietnamese IME (Telex/VNI) that is mid-way rewriting "hoc" → "học" then sees
// text it didn't expect and duplicates letters: "học viện" → "hoọc vieệện".
// So the input shows `draft` (updated synchronously), and the URL is only the
// source of truth when it changes from OUTSIDE this box (mobile chip ✕,
// "Xoá lọc", Back/Forward).
export default function QuickSearch({
  placeholder = "Tìm trường / ngành…",
  ariaLabel = "Tìm nhanh trường hoặc ngành",
}: {
  placeholder?: string;
  ariaLabel?: string;
}) {
  const sp = useSearchParams();
  const urlValue = sp.get("q") ?? "";
  const [draft, setDraft] = useState(urlValue);
  const [seenUrl, setSeenUrl] = useState(urlValue);

  // Adjust state during render (no useEffect) when the URL's `q` changes.
  // Our own keystrokes reach useSearchParams() late, so a stale value can show
  // up here while the real address bar already holds a newer one — ignore those.
  // An outside change (chip ✕, Back/Forward) is already in window.location by
  // the time it renders, so it matches and gets copied into the box.
  if (urlValue !== seenUrl) {
    setSeenUrl(urlValue);
    const liveQ = new URLSearchParams(window.location.search).get("q") ?? "";
    if (urlValue === liveQ && urlValue !== draft) setDraft(urlValue);
  }

  function update(next: string) {
    setDraft(next);
    writeParams(
      setOne(new URLSearchParams(sp.toString()), "q", next || null),
      "replace",
    );
    // Đo lường: gửi từ khoá sau khi ngừng gõ (cắt 40 ký tự) — để biết người ta tìm trường/ngành
    // nào. Xoá trắng ô thì không gửi.
    const q = next.trim().toLowerCase().slice(0, 40);
    if (q)
      trackDebounced("quick-search", { path: window.location.pathname, q });
  }

  return (
    <input
      type="search"
      value={draft}
      onChange={(e) => update(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape") update("");
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="w-full rounded-full border border-border bg-surface px-4 py-1.5 text-sm text-ink shadow-sm placeholder:text-ink-3"
    />
  );
}
