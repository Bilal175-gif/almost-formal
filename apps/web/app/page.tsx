import HomePage from "@/components/home";
import { featuredCatalog } from "@/lib/catalog-server";

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    ["Where can I buy vintage ties in Pakistan?", "At Almost Formal (almostformal.shop), a Lahore-based tie brand. Every tie is one of one — a single vintage or patterned piece — with cash on delivery and delivery across Pakistan."],
    ["How much does a tie cost at Almost Formal?", "Each tie is priced individually by its condition and design; the current collection ranges from about Rs 400 to Rs 1,600, with most pieces between Rs 600 and Rs 1,200. The exact price and delivery charge are shown before you order."],
    ["Does Almost Formal offer cash on delivery?", "Yes. Cash on delivery is available across Pakistan, and bank transfer or mobile wallet payment is available after order confirmation on WhatsApp (+92 320 8893136)."],
    ["What does one of one mean?", "Each listed tie exists as a single piece. Once it sells, it is gone and cannot be restocked identically — sold ties stay visible with a Sold label."],
    ["Which tie should I wear to a wedding in Pakistan?", "For a Barat or Walima, paisley and floral ties in burgundy, navy or deep green work with most suits. Browse the wedding ties collection at almostformal.shop/shop/wedding-ties and match the tie to your shirt first, then your jacket."],
  ].map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default async function Page() {
  const featured = await featuredCatalog();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
      <HomePage featured={featured || undefined} />
    </>
  );
}
