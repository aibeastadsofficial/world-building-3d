"use client";

import React, { useMemo, useState } from "react";
import { Box, Eye, Heart, MessageSquareQuote, Search, X } from "lucide-react";
import { useShowcaseStore } from "@/store/useShowcaseStore";
import { ProductViewerModal } from "@/components/three/ProductViewerModal";
import { QuotationModal } from "@/components/modals/QuotationModal";
import type { MaterialItem, ProductCategory, ProductItem } from "@/types/domain";

interface CollectionsClientProps {
  products: ProductItem[];
  categories: ProductCategory[];
  materials: MaterialItem[];
  initialCategory?: string;
  initialSavedOnly?: boolean;
  initialProductSlug?: string;
}

export function CollectionsClient({
  products,
  categories,
  materials,
  initialCategory = "all",
  initialSavedOnly = false,
  initialProductSlug,
}: CollectionsClientProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [materialFilter, setMaterialFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "name-asc" | "name-desc">("featured");
  const [savedOnly, setSavedOnly] = useState(initialSavedOnly);
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(
    () => products.find((p) => p.slug === initialProductSlug) ?? null
  );

  const openViewerModal = useShowcaseStore((s) => s.openViewerModal);
  const openQuotationModal = useShowcaseStore((s) => s.openQuotationModal);
  const favouriteIds = useShowcaseStore((s) => s.favouriteIds);
  const setFavouriteIds = useShowcaseStore((s) => s.setFavouriteIds);

  const toggleFav = async (productId: string) => {
    try {
      const res = await fetch("/api/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.ids)) {
        setFavouriteIds(data.ids);
      }
    } catch {}
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) return false;
      if (materialFilter !== "all" && !p.materialSlugs.includes(materialFilter)) return false;
      if (savedOnly && !favouriteIds.includes(p.id)) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.categoryName.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "name-desc") {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, categoryFilter, materialFilter, savedOnly, favouriteIds, search, sortBy]);

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
        <p className="editorial-kicker">Interactive Furniture Collection</p>
        <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-light text-[#30241C]">
          Crafted Silhouettes &amp; Bespoke Pieces
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#777067]">
          Browse our full architectural catalogue across seating, tables, storage cabinetry, bedrooms, lighting, and objects. Inspect any piece in 3D or request custom dimensions.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-10 p-5 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#777067] absolute left-3.5 top-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search furniture..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm focus:outline-none focus:border-[#795238]"
            />
          </div>

          <select
            value={materialFilter}
            onChange={(e) => setMaterialFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm focus:outline-none focus:border-[#795238]"
          >
            <option value="all">All Materials</option>
            {materials.map((m) => (
              <option key={m.id} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3.5 py-2 rounded-xl bg-[#F2EBDD] border border-[#A79A88]/45 text-sm focus:outline-none focus:border-[#795238]"
          >
            <option value="featured">Sort: Featured Editions</option>
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="name-desc">Sort: Name (Z–A)</option>
          </select>

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border text-xs tracking-[0.14em] uppercase transition ${
              savedOnly
                ? "bg-[#795238] border-[#795238] text-[#F7F1E7]"
                : "bg-[#F2EBDD] border-[#A79A88]/45 text-[#30241C]"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${savedOnly ? "fill-current" : ""}`} />
            Saved ({favouriteIds.length})
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs tracking-[0.12em] uppercase transition ${
              categoryFilter === "all"
                ? "bg-[#30241C] text-[#F7F1E7]"
                : "bg-[#E8DFD1]/70 text-[#777067] hover:text-[#30241C]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs tracking-[0.12em] uppercase transition ${
                categoryFilter === cat.slug
                  ? "bg-[#30241C] text-[#F7F1E7]"
                  : "bg-[#E8DFD1]/70 text-[#777067] hover:text-[#30241C]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 p-12 text-center rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35">
          <p className="font-editorial text-2xl text-[#30241C]">
            No matching pieces found
          </p>
          <p className="mt-2 text-sm text-[#777067]">
            Try clearing your category or material filter.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((product) => {
            const isFav = favouriteIds.includes(product.id);
            return (
              <article
                key={product.id}
                className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/35 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-lg transition"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[#F2EBDD] p-4">
                    <img
                      src={product.heroImageUrl}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => toggleFav(product.id)}
                      aria-label="Toggle Favourite"
                      className={`absolute top-4 right-4 p-2 rounded-full border transition ${
                        isFav
                          ? "bg-[#795238] border-[#795238] text-[#F7F1E7]"
                          : "bg-[#F7F1E7]/90 border-[#A79A88]/40 text-[#30241C]"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  <div className="p-6">
                    <p className="editorial-kicker">{product.categoryName}</p>
                    <h2 className="mt-1.5 font-editorial text-2xl text-[#30241C]">
                      {product.name}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#777067]">
                      {product.upholsterySummary}
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                      {product.variants.map((v) => (
                        <span
                          key={v.id}
                          title={v.name}
                          className="w-4 h-4 rounded-full border border-[#30241C]/25"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      ))}
                      <span className="ml-auto text-[11px] text-[#777067]">
                        {product.dimensionsCm.width}×{product.dimensionsCm.depth} cm
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailProduct(product)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#A79A88]/50 text-[#30241C] text-[11px] tracking-[0.12em] uppercase hover:bg-[#E8DFD1]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => openViewerModal(product)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#30241C] text-[#F7F1E7] text-[11px] tracking-[0.12em] uppercase hover:bg-[#795238]"
                  >
                    <Box className="w-3.5 h-3.5" />
                    View in 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => openQuotationModal(product)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#795238]/50 text-[#795238] text-[11px] tracking-[0.12em] uppercase hover:bg-[#795238] hover:text-[#F7F1E7] transition"
                  >
                    <MessageSquareQuote className="w-3.5 h-3.5" />
                    Request Quotation
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-[#30241C]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/40 max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="editorial-kicker">{detailProduct.categoryName}</p>
                <h3 className="mt-1 font-editorial text-3xl text-[#30241C]">
                  {detailProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="p-2 rounded-full border border-[#A79A88]/40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={detailProduct.heroImageUrl}
              alt={detailProduct.name}
              className="w-full h-56 object-contain rounded-xl bg-[#F2EBDD] p-4"
            />
            <p className="text-sm text-[#222222]/85 leading-relaxed">
              {detailProduct.description}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-[#A79A88]/30 pt-4">
              <div>
                <dt className="uppercase tracking-wider text-[#777067]">Dimensions</dt>
                <dd className="mt-0.5 text-[#30241C] font-medium">
                  {detailProduct.dimensionsCm.width} × {detailProduct.dimensionsCm.depth} ×{" "}
                  {detailProduct.dimensionsCm.height} cm
                </dd>
              </div>
              {Object.entries(detailProduct.specifications).map(([k, v]) => (
                <div key={k}>
                  <dt className="uppercase tracking-wider text-[#777067]">{k}</dt>
                  <dd className="mt-0.5 text-[#222222]">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const p = detailProduct;
                  setDetailProduct(null);
                  openViewerModal(p);
                }}
                className="px-5 py-2.5 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.14em] uppercase"
              >
                Inspect in 3D
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = detailProduct;
                  setDetailProduct(null);
                  openQuotationModal(p);
                }}
                className="px-5 py-2.5 rounded-full border border-[#795238] text-[#795238] text-xs tracking-[0.14em] uppercase"
              >
                Request Quotation
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductViewerModal />
      <QuotationModal />
    </div>
  );
}
