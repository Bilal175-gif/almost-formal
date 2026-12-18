import { notFound } from "next/navigation";
import { InfoPage, Contact, FAQ, Tracking } from "@/components/content-pages";
import { faqQuestions } from "@/lib/faq";
import type { Metadata } from "next";
const slugs = [
  "our-story",
  "care-guide",
  "shipping-policy",
  "returns-policy",
  "privacy-policy",
  "terms-and-conditions",
  "contact",
  "faq",
  "order-tracking",
];
export function generateStaticParams() {
  return slugs.map((page) => ({ page }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const meta: Record<string, { title: string; description: string }> = {
    "our-story": {
      title: "About Almost Formal — Vintage Tie Brand in Pakistan",
      description: "Almost Formal is a Lahore-based brand selling one-of-one vintage and patterned ties for men across Pakistan. Read how each tie is chosen, checked and described.",
    },
    "care-guide": {
      title: "How to Care for a Necktie — Storage & Cleaning Guide",
      description: "Learn how to untie, store and clean a necktie safely, including vintage and delicate pieces whose fabric is unverified. A practical care guide from Almost Formal.",
    },
    faq: {
      title: "Necktie FAQs — COD, Delivery & Returns in Pakistan",
      description: "Answers about buying one-of-one ties in Pakistan: cash on delivery, delivery across Pakistan, condition grades, returns, exchanges and order tracking.",
    },
    contact: {
      title: "Contact Almost Formal — Vintage Ties Pakistan",
      description: "Contact Almost Formal in Lahore about a vintage tie, your order or delivery anywhere in Pakistan. Message us on WhatsApp, Instagram or the contact form.",
    },
    "shipping-policy": {
      title: "Shipping Policy — Tie Delivery Across Pakistan",
      description: "How Almost Formal packs and delivers one-of-one ties from Lahore across Pakistan: delivery charges, cash on delivery, order confirmation and tracking.",
    },
    "returns-policy": {
      title: "Returns & Exchange Policy — Almost Formal Pakistan",
      description: "Almost Formal returns and exchange policy for one-of-one vintage ties in Pakistan: wrong or damaged items, change-of-mind exchanges and refunds.",
    },
    "privacy-policy": {
      title: "Privacy Policy",
      description: "How Almost Formal handles your contact, address and order details when you buy a tie online in Pakistan.",
    },
    "terms-and-conditions": {
      title: "Terms & Conditions",
      description: "Terms for ordering one-of-one vintage ties from Almost Formal in Pakistan: pricing in PKR, cash on delivery, delivery and returns.",
    },
    "order-tracking": {
      title: "Track Your Order",
      description: "Track your Almost Formal tie order with your order number and private access code.",
    },
  };
  const entry = meta[page];
  const title = entry?.title || page.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return {
    title,
    description: entry?.description,
    alternates: { canonical: `/${page}` },
    robots: { index: !["order-tracking", "privacy-policy", "terms-and-conditions"].includes(page), follow: true },
  } satisfies Metadata;
}
export default async function ContentRoute({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  if (page === "contact") return <Contact />;
  if (page === "faq") {
    const schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqQuestions.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    };
    return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /><FAQ /></>;
  }
  if (page === "order-tracking") return <Tracking />;
  if (!slugs.includes(page)) notFound();
  return <InfoPage slug={page} />;
}
