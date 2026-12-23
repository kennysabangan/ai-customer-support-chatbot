import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleBody } from "@/components/help/ArticleBody";
import { Feedback } from "@/components/help/Feedback";
import { Footer } from "@/components/shell/Footer";
import { articles, collectionOf, findArticle } from "@/data/articles";

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/help/[slug]">): Promise<Metadata> {
  const article = findArticle((await params).slug);
  return article ? { title: article.title, description: article.answer } : { title: "Help Center" };
}

export default function Page({ params }: PageProps<"/help/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ArticlePage params={params} />
    </Suspense>
  );
}

async function ArticlePage({ params }: Pick<PageProps<"/help/[slug]">, "params">) {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) notFound();
  const collection = collectionOf(slug);
  const related = collection.articles.filter((a) => a.slug !== slug);

  return (
    <div className="view">
      <main className="mx-auto min-h-[calc(100dvh-var(--bar)-120px)] max-w-[720px] px-5 pt-8 pb-16 md:pt-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted max-md:-my-3">
          <Link href="/help" className="flex items-center hover:text-ink max-md:min-h-11">Help Center</Link>
          <ChevronRight size={16} aria-hidden />
          <Link href={`/help#${collection.id}`} className="flex items-center hover:text-ink max-md:min-h-11">{collection.title}</Link>
        </nav>
        <h1 className="mt-5 text-[28px] leading-tight font-semibold tracking-[-0.02em] md:text-[32px]">{article.title}</h1>
        <p className="mt-2 text-sm text-muted">Updated last week</p>
        <ArticleBody blocks={article.body} className="mt-7 text-base" />
        <Feedback key={slug} />
        <h2 className="mt-12 text-base font-semibold">Related articles</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {related.map((a) => (
            <li key={a.slug}>
              <Link href={`/help/${a.slug}`} className="flex items-center justify-between gap-3 py-3.5 text-[15px] hover:text-blue">
                {a.title}
                <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
}
