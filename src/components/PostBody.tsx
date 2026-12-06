import { EMBEDS, type EmbedId } from "@/components/bai-viet/embeds";

// Thân bài viết. HTML do scripts/blog/lib/render.mjs sinh từ Markdown của chính chủ
// dự án lúc build: HTML thô trong Markdown bị chặn (báo lỗi) và mọi token html vẫn
// được thoát ký tự, nên đây không phải đầu vào người dùng.
//
// Khối nhúng ```embed <id>``` được render thành `<div data-embed="id"></div>`. Ở đây
// cắt HTML tại các chỗ đó: phần chữ vẫn là HTML tĩnh, chỗ nhúng thay bằng component
// React (client component, có tương tác). Bài không có khối nhúng → một khối HTML
// như trước.

const EMBED_RE = /<div data-embed="([a-z0-9-]+)"><\/div>\n?/;

export default function PostBody({ html }: { html: string }) {
  // split với nhóm bắt → [html, id, html, id, html…]: vị trí lẻ là id.
  const parts = html.split(EMBED_RE);

  return (
    <div className="mt-6 space-y-6">
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          const Embed = EMBEDS[part as EmbedId];
          return Embed ? <Embed key={i} /> : null;
        }
        if (!part.trim()) return null;
        return (
          <div
            key={i}
            className="post-body"
            dangerouslySetInnerHTML={{ __html: part }}
          />
        );
      })}
    </div>
  );
}
