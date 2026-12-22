import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { notFound } from "next/navigation";
import { getWorkBySlug, getAllWorkSlugs } from "@/lib/notion";
import { redirectToCanonicalSlug } from "@/lib/canonical-slug";
import { pageMetadata } from "@/lib/page-metadata";
import { getGitHubRepoDetail, getDCPartyGitHubRepos } from "@/lib/github";
import { ArrowLeft, ExternalLink, Target, Lightbulb, TrendingUp, Star, Tag } from "lucide-react";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const [notionSlugs, githubRepos] = await Promise.all([
    getAllWorkSlugs(),
    getDCPartyGitHubRepos(),
  ]);
  return [
    ...notionSlugs.map((slug: string) => ({ slug })),
    ...githubRepos.map((r) => ({ slug: r.slug })),
  ];
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;

  if (slug.startsWith("github-")) {
    const repoName = slug.replace("github-", "");
    const repo = await getGitHubRepoDetail(repoName);
    if (!repo) return { title: "專案不存在" };
    return pageMetadata({
      title: `${repo.title}｜開源專案`,
      description: repo.description || `${repo.language} · ${repo.title}`,
      path: `/works/${slug}`,
      image: repo.image,
    });
  }

  const work = await getWorkBySlug(slug);
  if (!work) return { title: "案例不存在" };
  const desc =
    work.challenge || work.solution || work.result
      ? [work.challenge, work.solution, work.result].filter(Boolean).join(" ").slice(0, 160) + "…"
      : work.description || `${work.category} · ${work.title}`;
  return pageMetadata({
    title: `${work.title}｜${work.category ? `${work.category}案例` : "案例分析"}`,
    description: desc,
    path: `/works/${work.slug}`,
    image: work.image || undefined,
  });
}

export default async function WorkCasePage({ params }: Props) {
  const { slug } = await params;

  // ── GitHub 路徑 ──────────────────────────────────────────────────
  if (slug.startsWith("github-")) {
    const repoName = slug.replace("github-", "");
    const repo = await getGitHubRepoDetail(repoName);
    if (!repo) notFound();

    return (
      <div className="min-h-screen bg-[#F5F0E8] dark:bg-[#0A0A0A] text-stone-900 dark:text-white">
        <SiteNav solid />

        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-[104px] sm:pb-16 sm:pt-[112px]">
          <Link
            href="/#work"
            className="mb-8 inline-flex min-h-11 items-center gap-2 text-stone-500 dark:text-neutral-400 hover:text-brand-red-hover dark:hover:text-brand-red-text transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            返回精選案例
          </Link>
          <div className="mb-8">
            <span className="text-xs font-bold text-brand-red-hover dark:text-brand-red-text uppercase tracking-widest">
              {repo.language || "開源"}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-white tracking-tight mt-2">
              {repo.title}
            </h1>
          </div>

          {/* OG Image */}
          <div className="relative aspect-video rounded-3xl overflow-hidden bg-stone-200 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 mb-12">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${repo.image})` }}
            />
          </div>

          {/* Description */}
          {repo.description && (
            <section className="mb-10">
              <p className="text-stone-600 dark:text-neutral-300 font-light leading-relaxed text-lg">
                {repo.description}
              </p>
            </section>
          )}

          {/* Stars + Topics */}
          <div className="flex flex-wrap items-center gap-4 mb-10">
            <span className="inline-flex items-center gap-1.5 text-stone-500 dark:text-neutral-400 text-sm font-medium">
              <Star className="w-4 h-4 text-amber-400" />
              {repo.stars.toLocaleString()} stars
            </span>
            {repo.topics.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 bg-stone-100 dark:bg-neutral-800 text-stone-600 dark:text-neutral-300 text-xs font-medium px-3 py-1 rounded-full"
              >
                <Tag className="w-3 h-3" />
                {t}
              </span>
            ))}
          </div>

          {/* README excerpt */}
          {repo.readmeExcerpt && (
            <section className="mb-12">
              <h2 className="text-lg font-bold text-stone-900 dark:text-white mb-4">README</h2>
              <pre className="bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-2xl p-6 text-sm text-stone-600 dark:text-neutral-300 font-mono whitespace-pre-wrap leading-relaxed overflow-auto">
                {repo.readmeExcerpt}
              </pre>
            </section>
          )}

          {/* CTA */}
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#DA3915] hover:bg-[#c93623] text-white font-bold px-6 py-3 rounded-full transition-colors shadow-lg shadow-[#DA3915]/25"
          >
            在 GitHub 上查看
            <ExternalLink className="w-4 h-4" />
          </a>
        </article>
        <SiteFooter />
      </div>
    );
  }

  // ── Notion 路徑 ──────────────────────────────────────────────────
  const work = await getWorkBySlug(slug);
  if (!work) notFound();
  redirectToCanonicalSlug("works", slug, work.slug);

  const hasStory = !!(work.challenge || work.solution || work.result);

  return (
    <div className="min-h-screen bg-[#F5F0E8] dark:bg-[#0A0A0A] text-stone-900 dark:text-white">
      <SiteNav solid />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-[104px] sm:pb-16 sm:pt-[112px]">
        <Link
          href="/#work"
          className="mb-8 inline-flex min-h-11 items-center gap-2 text-stone-500 dark:text-neutral-400 hover:text-brand-red-hover dark:hover:text-brand-red-text transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          返回精選案例
        </Link>
        <div className="mb-8">
          <span className="text-xs font-bold text-brand-red-hover dark:text-brand-red-text uppercase tracking-widest">
            {work.category || "案例"}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-white tracking-tight mt-2">
            {work.title}
          </h1>
        </div>

        {work.image && (
          <div className="relative aspect-video rounded-3xl overflow-hidden bg-stone-200 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 mb-12">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${work.image})` }}
            />
          </div>
        )}

        {hasStory && (
          <div className="space-y-12 mb-12">
            {work.challenge && (
              <section>
                <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-white mb-4">
                  <Target className="w-5 h-5 text-[#DA3915]" />
                  客戶痛點 (Challenge)
                </h2>
                <p className="text-stone-600 dark:text-neutral-300 font-light leading-relaxed whitespace-pre-line">
                  {work.challenge}
                </p>
              </section>
            )}
            {work.solution && (
              <section>
                <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-white mb-4">
                  <Lightbulb className="w-5 h-5 text-[#DA3915]" />
                  創意解法 (Solution)
                </h2>
                <p className="text-stone-600 dark:text-neutral-300 font-light leading-relaxed whitespace-pre-line">
                  {work.solution}
                </p>
              </section>
            )}
            {work.result && (
              <section>
                <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-white mb-4">
                  <TrendingUp className="w-5 h-5 text-[#DA3915]" />
                  最終成效 (Result)
                </h2>
                <p className="text-stone-600 dark:text-neutral-300 font-light leading-relaxed whitespace-pre-line">
                  {work.result}
                </p>
              </section>
            )}
          </div>
        )}

        {!hasStory && (
          <p className="text-stone-600 dark:text-neutral-300 leading-relaxed mb-12">
            {work.description || "此案例的詳細過程說明將於日後補上，歡迎與我們聯繫了解更多。"}
          </p>
        )}

        {work.url && (
          <a
            href={work.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#DA3915] hover:bg-[#c93623] text-white font-bold px-6 py-3 rounded-full transition-colors shadow-lg shadow-[#DA3915]/25"
          >
            前往觀看完整作品
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </article>
      <SiteFooter />
    </div>
  );
}
