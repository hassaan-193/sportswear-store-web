import { api, loc } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { PostFull } from "@/lib/types";
import { PageShell } from "@/components/PageShell";

export default async function PostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const locale = await loc(params);
  const { slug } = await params;
  const post = await api<PostFull>(`/posts/${slug}`, locale);
  return (
    <PageShell locale={locale} title={post.title}>
      <p className="muted">
        <time dateTime={post.date}>{post.date}</time> · {post.minutes} {t(locale, "minRead")}
      </p>
      <div className="prose">
        {post.body.map((p, i) => (
          <p key={i} className="reveal">{p}</p>
        ))}
      </div>
    </PageShell>
  );
}
