"use client";

import { useState } from "react";
import ProductCard from "./ProductCard";

// Only one cut is in stock, so these filter by colour. When more cuts arrive,
// switch p.colors[0].name to p.cut.
export default function Rail({ products }) {
  const colors = ["All", ...new Set(products.map((p) => p.colors[0].name))];
  const [active, setActive] = useState("All");

  const shown =
    active === "All" ? products : products.filter((p) => p.colors[0].name === active);

  return (
    <div className="wrap">
      <nav className="tabs" aria-label="Filter by colour">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            className="tab"
            aria-pressed={active === color}
            onClick={() => setActive(color)}
          >
            {color}
          </button>
        ))}
      </nav>

      <div className="grid">
        {shown.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}
