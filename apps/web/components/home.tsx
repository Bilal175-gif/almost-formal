import Link from "next/link";
import {
  ArrowRight,
  Heart,
  BadgeCheck,
  Shirt,
  Instagram,
} from "lucide-react";
import { Star, Smile, ArrowDoodle } from "./doodles";
import { Featured, MobileDiscovery } from "./products";
import { SocialFollow } from "./social-follow";
import type { Product } from "../../../packages/shared";
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-art" />
      <div className="hero-content">
        <Star className="hero-star-a" />
        <h1 id="hero-title" className="cutout-title">
          <span className="word-bold">BOLD</span>
          <span className="word-ties">TIES.</span>
          <span className="word-big">BIG</span>
          <span className="word-moments">MOMENTS.</span>
        </h1>
        <div className="hero-note handwriting">
          Sharp details
          <br />
          for every
          <br />
          moment.
        </div>
        <Link className="button hero-cta" href="/shop">
          Shop the drop <ArrowRight size={22} />
        </Link>
        <Smile className="hero-smile" />
        <Star className="hero-star-b" />
        <span className="hero-lines">〃</span>
        <span className="hero-scribble">⌁</span>
      </div>
      <div className="hero-label paper-note">
        <span>
          ONE
          <br />
          OF
          <br />
          ONE
        </span>
        <ArrowDoodle />
      </div>
      <div className="hero-side-note handwriting">
        Not
        <br />
        perfect.
        <br />
        Just.
        <br />
        Right.
      </div>
      <Star className="hero-star-c" />
      <div className="hero-tape" />
    </section>
  );
}
export function Benefits() {
  return (
    <div className="benefits paper">
      <div>
        <BadgeCheck />
        <span>
          <strong>HANDPICKED PIECES</strong>
          <small>No mass production</small>
        </span>
      </div>
      <div>
        <Shirt />
        <span>
          <strong>CURATED WITH CARE</strong>
          <small>Details worth dressing for</small>
        </span>
      </div>
      <div>
        <Heart />
        <span>
          <strong>HONEST CONDITION</strong>
          <small>What you see is what you get</small>
        </span>
      </div>
    </div>
  );
}
export function StoryBlock() {
  return (
    <section className="story-block">
      <div className="story-collage">
        <div className="photo-frame">
          <img
            src="/images/story-cup.webp"
            alt="Almost Formal stamped kraft paper cup"
          />
        </div>
        <div className="paper-note story-note handwriting">
          Just
          <br />
          ties.
          <br />
          But
          <br />
          different.
        </div>
        <Smile />
        <Star />
      </div>
      <div className="story-copy">
        <span className="eyebrow">MAKE THE FIRST IMPRESSION YOURS.</span>
        <h2>Our story</h2>
        <p>
          Almost Formal is about the finishing touch. We choose ties with
          personality, polish and just enough unexpected detail to make a
          look your own.
        </p>
        <Link className="button mustard" href="/our-story">
          Read our story <ArrowRight size={19} />
        </Link>
        <div className="paper-note story-bottom handwriting">
          GOOD TIES.
          <br />
          GREAT
          <br />
          STORIES.
        </div>
      </div>
      <div className="style-poster">
        <Star />
        <span>
          DRESS
          <br />
          YOUR
          <br />
          WAY.
        </span>
        <Shirt className="poster-icon" strokeWidth={1.2} />
        <Star />
      </div>
    </section>
  );
}
export function SocialGallery() {
  return (
    <section className="social-gallery paper">
      <div className="social-heading">
        <Instagram size={25} />
        <SocialFollow />
        <ArrowDoodle />
      </div>
      <div>
        {[4, 6, 2, 3, 7].map((n, i) => (
          <a
            key={n}
            href="https://www.instagram.com/almost.formal/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View Almost Formal on Instagram: tie ${i + 1}`}
          >
            <img
              src={`/images/tie-${n}.webp`}
              alt={
                [
                  "Classic stripes",
                  "Statement bow tie",
                  "Paisley details",
                  "Heritage pattern",
                  "Navy geometric tie",
                ][i]
              }
              loading="lazy"
            />
          </a>
        ))}
      </div>
    </section>
  );
}
export default function HomePage({ featured }: { featured?: { products: Product[]; total: number; pages: number; page: number } }) {
  return (
    <>
      <section className="home-intro" aria-labelledby="home-title">
        <div className="home-intro-inner">
          <span className="eyebrow">ONE OF ONE · HANDPICKED. NEVER ORDINARY.</span>
          <h1 id="home-title">Curated Vintage &amp; Patterned Neckties in Pakistan</h1>
          <p>One tie. One story. Make it yours.</p>
          <Link className="button" href="/shop">Shop the drop <ArrowRight size={18} /></Link>
        </div>
      </section>
      <div className="home-trust" aria-label="Shopping information">
        <span>Cash on Delivery</span><span>Delivery across Pakistan</span><span>One of One — when it’s gone, it’s gone</span><span>Easy exchange within 3 days</span>
      </div>
      <div className="home-marquee" aria-label="One of One, Handpicked, Never Ordinary, COD available"><div aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <span key={i}>ONE OF ONE ✦ HANDPICKED ✦ NEVER ORDINARY ✦ COD AVAILABLE ✦ </span>)}</div></div>
      <MobileDiscovery />
      <Featured initial={featured} />
      <section className="home-seo paper" aria-labelledby="home-seo-title">
        <span className="eyebrow">SHOP BY STYLE</span>
        <h2 id="home-seo-title">Vintage ties for men, delivered across Pakistan</h2>
        <p>
          Almost Formal is a Lahore-based tie brand built around one idea: no two men should
          have to wear the same tie. Every necktie in the collection is one of one — a vintage
          or patterned piece chosen by hand, photographed as it is, and described with an honest
          condition grade. When a tie sells, it is gone; there is no warehouse copy waiting behind it.
        </p>
        <p>
          Looking for a <Link href="/shop/wedding-ties">wedding tie</Link> for a Barat or Walima,
          a <Link href="/shop/black-ties">black tie</Link> for a formal dress code, or a{" "}
          <Link href="/shop/paisley">paisley tie</Link> that carries a plain suit? Start with the
          style, then read the condition notes and measurements on the exact piece. Cash on
          delivery is available, and orders are delivered across Pakistan.
        </p>
        <nav aria-label="Tie collections">
          <Link href="/shop/paisley">Paisley Ties</Link>
          <Link href="/shop/black-ties">Black Ties</Link>
          <Link href="/shop/striped">Striped Ties</Link>
          <Link href="/shop/wedding-ties">Wedding Ties</Link>
          <Link href="/shop/office-ties">Office Ties</Link>
          <Link href="/shop/burgundy">Burgundy &amp; Maroon Ties</Link>
          <Link href="/shop/navy">Navy Ties</Link>
          <Link href="/shop/floral">Floral Ties</Link>
          <Link href="/shop/geometric">Geometric Ties</Link>
          <Link href="/shop/novelty-ties">Novelty Ties</Link>
          <Link href="/shop">All Men&apos;s Ties in Pakistan</Link>
        </nav>
      </section>
      <section className="home-seo paper" aria-labelledby="home-faq-title">
        <span className="eyebrow">COMMON QUESTIONS</span>
        <h2 id="home-faq-title">Buying vintage ties in Pakistan — quick answers</h2>
        <h3>Where can I buy vintage ties in Pakistan?</h3>
        <p>At Almost Formal (almostformal.shop), a Lahore-based tie brand. Every tie is one of one — a single vintage or patterned piece — with cash on delivery and delivery across Pakistan.</p>
        <h3>How much does a tie cost at Almost Formal?</h3>
        <p>Each tie is priced individually by its condition and design; the current collection ranges from about Rs 400 to Rs 1,600, with most pieces between Rs 600 and Rs 1,200. The exact price and delivery charge are shown before you order.</p>
        <h3>Does Almost Formal offer cash on delivery?</h3>
        <p>Yes. Cash on delivery is available across Pakistan, and bank transfer or mobile wallet payment is available after order confirmation on WhatsApp (+92 320 8893136).</p>
        <h3>What does one of one mean?</h3>
        <p>Each listed tie exists as a single piece. Once it sells, it is gone and cannot be restocked identically — sold ties stay visible with a Sold label.</p>
        <h3>Which tie should I wear to a wedding in Pakistan?</h3>
        <p>For a Barat or Walima, paisley and floral ties in burgundy, navy or deep green work with most suits. Browse the <Link href="/shop/wedding-ties">wedding ties collection</Link> and match the tie to your shirt first, then your jacket.</p>
      </section>
      <StoryBlock />
      <div className="bottom-collage">
        <div className="not-overdressed sticky-note">
          <span>
            NOT
            <br />
            OVERDRESSED.
            <br />
            JUST RIGHT.
          </span>
          <Smile />
        </div>
        <SocialGallery />
      </div>
    </>
  );
}
