"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Menu,
  Search,
  ShoppingBag,
  Home,
  Heart,
  UserRound,
  Moon,
  Sun,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { Star, Smile } from "./doodles";
import { Modal, Toast } from "./ui";
import { CartContents } from "./cart";
import { NavigationLoading } from "./navigation-loading";
import { ReviewsWidget } from "./reviews";
const links = [
  ["Shop", "/shop"],
  ["Our story", "/our-story"],
  ["Journal", "/blog"],
  ["Contact", "/contact"],
];
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Almost Formal home">
      <img src="/images/almost-formal-green-logo.webp" alt="Almost Formal" width={104} height={104} fetchPriority="high" />
    </Link>
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const s = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const saved = localStorage.getItem("almost-formal-theme");
    if (saved === "dark") {
      document.documentElement.dataset.theme = "dark";
      setTheme("dark");
    }
  }, []);
  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("almost-formal-theme", next);
  };
  if (pathname.startsWith("/admin")) {
    return <main id="main" className="admin-shell">{children}</main>;
  }
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-wrap">
        <header className="header paper">
          <button
            className="icon-button mobile-menu-button"
            onClick={() => s.setMenu(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <div className="brand-wrap">
            <Star />
            <Brand />
          </div>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map(([label, href]) => (
              <Link
                className={pathname === href ? "active" : ""}
                key={href}
                href={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-button theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              aria-pressed={theme === "dark"}
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <Link
              className="icon-button desktop-wish"
              href="/wishlist"
              aria-label="Wishlist"
            >
              <Heart size={20} />
            </Link>
            <button
              className="icon-button"
              aria-label="Search products"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={22} />
            </button>
            <button
              className="bag-button"
              onClick={() => s.setCart(true)}
              aria-label={`Open bag, ${s.items.reduce((n, i) => n + i.quantity, 0)} items`}
            >
              <ShoppingBag size={19} />
              <span>({s.items.reduce((n, i) => n + i.quantity, 0)})</span>
            </button>
          </div>
        </header>
        <main id="main">{children}</main>
        <Newsletter />
        <footer className="footer paper">
          <div>
            <Brand />
          </div>
          <div>
            <h3>The good stuff</h3>
            <Link href="/shop">Shop the drop</Link>
            <Link href="/shop/paisley">Paisley ties</Link>
            <Link href="/shop/striped">Striped ties</Link>
            <Link href="/shop/floral">Floral ties</Link>
            <Link href="/shop/geometric">Geometric ties</Link>
            <Link href="/shop/burgundy">Burgundy ties</Link>
            <Link href="/shop/navy">Navy ties</Link>
            <Link href="/shop/wedding-ties">Wedding ties</Link>
            <Link href="/shop/office-ties">Office ties</Link>
            <Link href="/our-story">Our story</Link>
            <Link href="/blog">Journal</Link>
            <Link href="/care-guide">Care guide</Link>
          </div>
          <div>
            <h3>Here to help</h3>
            <Link href="/contact">Contact</Link>
            <Link href="/faq">FAQs</Link>
            <Link href="/order-tracking">Track your order</Link>
            <Link href="/shipping-policy">Shipping & delivery</Link>
            <Link href="/returns-policy">Returns</Link>
          </div>
          <div className="footer-note">
            <Smile />
            <span>
              Good ties.
              <br />
              Happier people.
            </span>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} Almost Formal. Dress your way.
            </span>
            <div>
              <Link href="/privacy-policy">Privacy</Link>
              <Link href="/terms-and-conditions">Terms</Link>
              <Link href="/admin">Store admin</Link>
            </div>
          </div>
        </footer>
      </div>
      <a className="whatsapp-contact" href="https://wa.me/923208893136?text=Hi%20Almost%20Formal%2C%20I%20have%20a%20question%20about%20your%20products." target="_blank" rel="noopener noreferrer" aria-label="Chat with Almost Formal on WhatsApp">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.2 11.5a8.2 8.2 0 0 1-12.1 7.2L3.6 20l1.3-4.4A8.2 8.2 0 1 1 20.2 11.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M8.2 7.7c-.3 0-.6.1-.8.4-.3.4-.7 1-.7 1.7 0 .8.7 1.7.8 1.8.1.1 1.4 2.3 3.4 3.2 1.7.8 2.1.7 2.5.7.4 0 1.2-.5 1.4-1 .2-.4.2-.8.1-.9-.1-.1-.4-.2-.9-.5s-1-.5-1.2-.6c-.2 0-.3 0-.5.2l-.6.7c-.2.2-.3.2-.6.1-.4-.2-1.4-.5-2.2-1.5-.6-.7-.9-1.2-1.1-1.6-.1-.3 0-.4.2-.6l.5-.6c.1-.2.2-.3.1-.5l-.6-1.5c-.1-.3-.3-.4-.5-.4Z" fill="currentColor" />
        </svg>
        <span>Chat on WhatsApp</span>
      </a>
      <nav className="mobile-bottom" aria-label="Mobile navigation">
        <Link className={pathname === "/" ? "active" : ""} href="/">
          <Home size={21} />
          <span>Home</span>
        </Link>
        <Link
          className={pathname.startsWith("/shop") ? "active" : ""}
          href="/shop"
        >
          <ShoppingBag size={21} />
          <span>Shop</span>
        </Link>
        <button onClick={() => s.setCart(true)}>
          <ShoppingBag size={21} />
          <span>Bag {s.items.length ? `(${s.items.length})` : ""}</span>
        </button>
        <Link href="/wishlist">
          <Heart size={21} />
          <span>Saved</span>
        </Link>
        <Link href="/order-tracking">
          <UserRound size={21} />
          <span>My orders</span>
        </Link>
      </nav>
      <Modal
        open={s.menuOpen}
        onClose={() => s.setMenu(false)}
        label="navigation"
        className="menu-drawer"
      >
        <p className="menu-label">MENU</p>
        <nav aria-label="Mobile navigation">
          {[...links.slice(0, 2), ["Care guide", "/care-guide"], links[2]].map(
            ([label, href]) => (
              <Link
                className={pathname === href ? "active" : ""}
                onClick={() => s.setMenu(false)}
                key={href}
                href={href}
              >
                {label}
              </Link>
            ),
          )}
        </nav>
        <div className="menu-sticky-note sticky-note handwriting">
          Let your wardrobe have a personality.
        </div>
        <div className="menu-social">
          <a href="https://www.instagram.com/almost.formal/" target="_blank" rel="noreferrer">
            Instagram @almost.formal <ArrowRight size={18} />
          </a>
        </div>
      </Modal>
      <Modal
        open={s.cartOpen}
        onClose={() => s.setCart(false)}
        label="shopping bag"
        className="cart-drawer"
      >
        <CartContents drawer />
      </Modal>
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        label="product search"
        className="search-modal"
      >
        <h2>Find your next tie.</h2>
        <form
          className="search-input"
          onSubmit={(e) => {
            e.preventDefault();
            setSearchOpen(false);
            window.dispatchEvent(new CustomEvent("almost-formal:navigate", { detail: "/shop" }));
            router.push(`/shop?search=${encodeURIComponent(search)}`);
          }}
        >
          <Search />
          <input
            autoFocus
            aria-label="Search ties"
            placeholder="Search ties…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="icon-button" aria-label="Submit search">
            <ArrowRight />
          </button>
        </form>
        <p>Try “striped”, “paisley” or “forest”.</p>
      </Modal>
      <ReviewsWidget />
      <Toast />
      <NavigationLoading />
    </>
  );
}
function Newsletter() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const notify = useStore((s) => s.notify);
  return (
    <section className="newsletter">
      <div>
        <span className="handwriting">A little heads-up?</span>
        <h2>Good finds don’t wait around.</h2>
        <p>Get first dibs on new drops and fresh finds.</p>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setPending(true);
          try {
            const r = await api<{ message: string }>("/newsletter", {
              method: "POST",
              body: JSON.stringify({ email }),
            });
            notify(r.message);
            setSubscribed(true);
          } catch (e) {
            notify((e as Error).message);
          } finally {
            setPending(false);
          }
        }}
      >
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          placeholder="Your email address"
          onChange={(e) => setEmail(e.target.value)}
          disabled={subscribed}
        />
        <button className="button" disabled={pending || subscribed}>
          {subscribed
            ? "You’re on the list"
            : pending
              ? "Joining…"
              : "Count me in"}
          <ArrowRight size={18} />
        </button>
      </form>
    </section>
  );
}
