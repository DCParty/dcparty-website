import Link from "next/link";
import { getBlogPosts } from "@/lib/notion";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, Tag } from "lucide-react";

export const metadata = pageMetadata({
  title: "品牌官網與行銷素材部落格",
  description: "DCParty 部落格：品牌官網設計、活動頁與每月行銷素材的實作分享，以及 AI 如何應用在品牌視覺與內容製作。",
  path: "/blog",
});

/** 每小時向 Notion 拉取一次文章列表 */
export const revalidate = 3600;

const placeholderCover = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect fill='%23171717' width='800' height='450'/%3E%3Ctext fill='%234a4a4a' font-family='system-ui' font-size='24' x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle'%3E封面圖%3C/text%3E%3C/svg%3E";

export default async function BlogPage() {
  const posts: { id: string; title: string; slug: string; excerpt: string; category: string; coverImage?: string }[] = await getBlogPosts();

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <SiteNav solid />
      <section className="border-b border-neutral-800/80 pt-[72px] lg:pt-[88px]">
        <div className="max-w-[1240px] mx-auto px-6 md:px-8 py-10 sm:py-12">
          <div className="flex flex-col gap-2">
            <span className="text-brand-red-text text-xs font-bold tracking-[0.2em] uppercase">Blog</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
              觀點與洞察
            </h1>
            <p className="text-neutral-400 max-w-xl text-sm sm:text-base mt-1">
              品牌官網設計、活動頁與每月行銷素材的實作分享與產業觀察。若你想先對過自己的現況，也可以直接
              <Link href="/assess" className="mx-1 text-brand-red-text underline underline-offset-4">
                預約 15 分鐘免費評估
              </Link>
              。
            </p>
          </div>
        </div>
      </section>

      <main className="max-w-[1240px] mx-auto px-6 md:px-8 py-12 md:py-16">
        {posts.length === 0 ? (
          <div className="rounded-3xl border border-neutral-800 bg-neutral-900/50 py-24 text-center">
            <p className="text-neutral-500 mb-2">尚無文章</p>
            <p className="text-sm text-neutral-600">
              在 Notion 建立「H) DCParty_Blog」資料庫並將發布狀態勾選為 true 後，文章會顯示於此。
            </p>
          </div>
        ) : (
          <ul className="grid gap-8 sm:gap-10 md:grid-cols-2">
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group block rounded-3xl border border-neutral-800 bg-neutral-950/80 overflow-hidden transition-all duration-300 hover:border-[#DA3915]/40 hover:shadow-xl hover:shadow-[#DA3915]/5"
                >
                  <div className="relative aspect-16/10 overflow-hidden bg-neutral-900">
                    <img
                      src={post.coverImage || placeholderCover}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#0A0A0A] via-[#0A0A0A]/20 to-transparent opacity-90" />
                    {post.category && (
                      <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-brand-red px-3 py-1 text-xs font-bold text-white">
                        <Tag className="w-3 h-3" />
                        {post.category}
                      </span>
                    )}
                  </div>
                  <div className="p-6 sm:p-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-white group-hover:text-brand-red-text transition-colors line-clamp-2 mb-3">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="text-neutral-400 text-sm leading-relaxed line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-brand-red-text">
                      閱讀全文
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
