import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { notFound } from "next/navigation";
import { getWorkBySlug, getAllWorkSlugs } from "@/lib/notion";
import { redirectToCanonicalSlug } from "@/lib/canonical-slug";
import { absoluteUrl, pageMetadata } from "@/lib/page-metadata";
import { getGitHubRepoDetail, getDCPartyGitHubRepos } from "@/lib/github";
import { SITE_URL } from "@/lib/site-config";
import { ArrowLeft, ExternalLink, Target, Lightbulb, TrendingUp, Star, Tag } from "lucide-react";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

type WorkDetail = {
  title: string;
  slug: string;
  category?: string;
  image?: string;
  url?: string;
  description?: string;
  challenge?: string;
  solution?: string;
  result?: string;
  industry?: string;
  deliverables?: string;
  highlight?: string;
  caseType?: string;
  lastEdited?: string;
};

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

function clip(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function workSummary(work: WorkDetail): string {
  const story = [work.challenge, work.solution, work.result].filter(Boolean).join(" ");
  if (story) return clip(story);
  if (work.description) return clip(work.description);
  const bits = [work.industry, work.category, work.deliverables].filter(Boolean).join(" · ");
  return bits ? clip(`${work.title}：${bits}`) : `${work.category || "案例"} · ${work.title}`;
}

function workJsonLd(work: WorkDetail) {
  const url = absoluteUrl(`/works/${work.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: work.title,
        description: workSummary(work),
        url,
        image: work.image || undefined,
        inLanguage: "zh-Hant",
        dateModified: work.lastEdited || undefined,
        creator: { "@id": `${SITE_URL}/#organization` },
        about: work.industry || work.category || undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "整合案例", item: `${SITE_URL}/#work` },
          { "@type": "ListItem", position: 3, name: work.title, item: url },
        ],
      },
    ],
  };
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

  const work = (await getWorkBySlug(slug)) as WorkDetail | null;
  if (!work) return { title: "案例不存在" };
  return pageMetadata({
    title: `${work.title}｜${work.category ? `${work.category}案例` : "案例分析"}`,
    description: workSummary(work),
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
    const url = absoluteUrl(`/works/${slug}`);
    const githubLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareSourceCode",
          name: repo.title,
          description: repo.description || repo.title,
          url,
          codeRepository: repo.url,
          programmingLanguage: repo.language || undefined,
          creator: { "@id": `${SITE_URL}/#organization` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "首頁", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: repo.title, item: url },
          ],
        },
      ],
    };

    return (
      <div className="min-h-screen bg-[#F5F0E8] dark:bg-[#0A0A0A] text-stone-900 dark:text-white">
        <SiteNav solid />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(githubLd) }} />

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
  const work = (await getWorkBySlug(slug)) as WorkDetail | null;
  if (!work) notFound();
  redirectToCanonicalSlug("works", slug, work.slug);

  const hasStory = !!(work.challenge || work.solution || work.result);
  const facts = [
    work.industry && { label: "產業", value: work.industry },
    work.category && { label: "作品分類", value: work.category },
    work.caseType && { label: "案例性質", value: work.caseType },
    work.deliverables && { label: "交付套組", value: work.deliverables },
    work.highlight && { label: "交付亮點", value: work.highlight },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="min-h-screen bg-[#F5F0E8] dark:bg-[#0A0A0A] text-stone-900 dark:text-white">
      <SiteNav solid />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(workJsonLd(work)) }} />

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

        {work.description && (
          <p className="text-stone-600 dark:text-neutral-300 font-light leading-relaxed text-lg mb-10">
            {work.description}
          </p>
        )}

        {facts.length > 0 && (
          <dl className="mb-12 grid gap-4 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-950/60 p-5">
                <dt className="text-xs font-bold tracking-widest text-brand-red-hover dark:text-brand-red-text">{fact.label}</dt>
                <dd className="mt-2 mb-0 text-stone-700 dark:text-neutral-300 leading-relaxed">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {hasStory && (
          <div className="space-y-12 mb-12">
            {work.challenge && (
              <section>
                <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-white mb-4">
                  <Target className="w-5 h-5 text-[#DA3915]" />
                  客戶痛點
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
                  創意解法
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
                  最終成效
                </h2>
                <p className="text-stone-600 dark:text-neutral-300 font-light leading-relaxed whitespace-pre-line">
                  {work.result}
                </p>
              </section>
            )}
          </div>
        )}

        {!hasStory && !work.description && facts.length === 0 && (
          <p className="text-stone-600 dark:text-neutral-300 leading-relaxed mb-12">
            這個案例目前先公開作品畫面與基本資料。若你想了解做法是否適合自己的品牌，歡迎先預約 15 分鐘評估。
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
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
          <Link
            href="/assess"
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 dark:border-neutral-700 px-6 py-3 font-bold text-stone-800 dark:text-white transition-colors hover:border-[#DA3915]"
          >
            預約 15 分鐘免費評估
          </Link>
        </div>
      </article>
      <SiteFooter />
    </div>
  );
}
