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
      <section className="home-editorial paper">
        <h2>One of One, chosen in Lahore</h2>
        <p>Almost Formal is a Lahore-based collection of individual neckties, chosen for people who want a detail that feels like their own. Each listing shows the actual tie you can buy. When a one-of-one piece sells, it stays visible as sold, so you can still see its pattern and look for something with a similar feel. We do not promise another copy of a piece we cannot replace.</p>
        <p>The current drop includes patterned ties with stripes, paisley, geometric shapes, florals and other distinctive designs. Colours and patterns vary from one find to the next. Browse the product photographs and read the condition notes before choosing; the details matter, especially when a tie has already lived a story. Measurements appear on individual listings where recorded. We state fabric or era only when we can verify it, and we describe visible wear rather than hiding it behind a polished photograph.</p>
        <p>Looking for a wedding tie, an office detail, or a gift with personality? Start with the colours you already wear, then pick a pattern that adds character without competing with the rest of your outfit. A deeper colour can settle a brighter shirt, while a smaller pattern can bring interest to a simple suit. There is no single right way to wear a tie; the best choice is one you will actually enjoy wearing.</p>
        <p>We pack orders in Lahore and deliver across Pakistan. Cash on delivery is available, and delivery charges are shown at checkout before you place an order. Add two ties to your bag and delivery is free. If your order arrives with a problem, our returns policy explains how to request an exchange within three days. Have a question about a particular piece? Use the product page or contact us before ordering. Every good outfit starts with a detail worth noticing.</p>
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
