import Link from "next/link";
import type { Metadata } from "next";
import { serverApi } from "@/lib/server-api";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tie Style Guides for Men in Pakistan", description: "Which tie colour suits your suit, how to tie a knot, wedding and interview tie guides, necktie prices and care — practical guides for men in Pakistan.", alternates: { canonical: "/blog" } };
type Post = { id: string; slug: string; title: string; summary: string; coverUrl: string; createdAt: string };
export default async function Blog() {
  let posts: Post[] = [];
  try { const response = await serverApi("/blog"); if (response.ok) posts = await response.json(); } catch {}
  return <section className="content-page paper"><div className="editorial"><span className="eyebrow">NOTES FROM ALMOST FORMAL</span><h1>Tie Style Guides for Men in Pakistan</h1><p>Which tie to wear with your suit, how to tie it, and what a necktie should cost in Pakistan.</p></div><div className="journal-grid">{posts.map((post) => <article key={post.id}>{post.coverUrl && <img src={post.coverUrl} alt={post.title} loading="lazy" />}<time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString("en-PK")}</time><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.summary}</p></article>)}</div>{!posts.length && <p className="stories-empty">Fresh stories are on their way.</p>}</section>;
}
