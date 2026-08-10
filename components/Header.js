"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

export default function Header() {
  const { count, ready } = useCart();
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="masthead" data-stuck={stuck}>
      <div className="wrap masthead__inner">
        <Link href="/" className="wordmark">
          Yahya Thobes
        </Link>

        <nav className="nav" aria-label="Main">
          <Link href="/#rail">Shop</Link>
          <Link href="/#sizing">Sizing</Link>
          <Link href="/#contact">Contact</Link>
        </nav>

        <div className="masthead__end">
          <Link href="/#rail" className="icon-btn" aria-label="Search the shop">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.6-3.6" strokeLinecap="round" />
            </svg>
          </Link>

          <Link href="/checkout" className="icon-btn" aria-label={`Basket, ${ready ? count : 0} items`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16l-1.2 13H5.2L4 7z" strokeLinejoin="round" />
              <path d="M8.5 9.5V6a3.5 3.5 0 017 0v3.5" strokeLinecap="round" />
            </svg>
            {ready && count > 0 && <span className="icon-btn__count">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
