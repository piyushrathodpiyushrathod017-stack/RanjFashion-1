"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { isValidLocale, type CategoryDTO, type Locale } from "@/types";
import { pick } from "@/lib/i18n";

interface ProductFiltersProps {
  categories: CategoryDTO[];
  sizes: string[];
  colors: string[];
}

export function ProductFilters({ categories, sizes, colors }: ProductFiltersProps) {
  const t = useTranslations();
  const rawLocale = useLocale();
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const current = {
    search: searchParams.get("search") ?? "",
    category: searchParams.get("category") ?? "",
    size: searchParams.get("size") ?? "",
    color: searchParams.get("color") ?? "",
    availability: searchParams.get("availability") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    sort: searchParams.get("sort") ?? "newest",
  };

  const [search, setSearch] = React.useState(current.search);
  const [minPrice, setMinPrice] = React.useState(current.minPrice);
  const [maxPrice, setMaxPrice] = React.useState(current.maxPrice);

  const apply = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value == null || value === "") params.delete(key);
        else params.set(key, value);
      });
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const toggle = (key: "category" | "size" | "color" | "availability", value: string) => {
    apply({ [key]: current[key] === value ? null : value });
  };

  const hasFilters =
    current.search ||
    current.category ||
    current.size ||
    current.color ||
    current.availability ||
    current.minPrice ||
    current.maxPrice;

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply({ search });
        }}
      >
        <label htmlFor="filter-search" className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("filter.search")}
        </label>
        <div className="flex gap-2">
          <input
            id="filter-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("filter.search")}
            className="w-full rounded-md border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
          <button
            type="submit"
            className="rounded-md bg-black px-3 py-2 text-sm font-medium text-white hover:bg-black/90"
          >
            {t("nav.search")}
          </button>
        </div>
      </form>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("filter.sort")}
        </label>
        <select
          value={current.sort}
          onChange={(e) => apply({ sort: e.target.value })}
          className="w-full rounded-md border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
        >
          <option value="newest">{t("filter.sortNewest")}</option>
          <option value="price-asc">{t("filter.sortPriceAsc")}</option>
          <option value="price-desc">{t("filter.sortPriceDesc")}</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("filter.category")}
        </label>
        <div className="space-y-1">
          <FilterRow
            active={!current.category}
            onClick={() => apply({ category: null })}
            label="All"
          />
          {categories.map((c) => (
            <FilterRow
              key={c.slug}
              active={current.category === c.slug}
              onClick={() => toggle("category", c.slug)}
              label={pick(locale, c.name)}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("filter.size")}
        </label>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle("size", s)}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                current.size === s
                  ? "border-black bg-black text-white"
                  : "border-black/20 bg-white hover:bg-black/5"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("filter.color")}
        </label>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => toggle("color", c)}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                current.color === c
                  ? "border-black bg-black text-white"
                  : "border-black/20 bg-white hover:bg-black/5"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("filter.availability")}
        </label>
        <div className="space-y-1">
          <FilterRow
            active={!current.availability}
            onClick={() => apply({ availability: null })}
            label="All"
          />
          <FilterRow
            active={current.availability === "in-stock"}
            onClick={() => toggle("availability", "in-stock")}
            label={t("filter.inStock")}
          />
          <FilterRow
            active={current.availability === "out-of-stock"}
            onClick={() => toggle("availability", "out-of-stock")}
            label={t("filter.outOfStock")}
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
          {t("product.price")} (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            aria-label="Minimum price"
            className="rounded-md border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            aria-label="Maximum price"
            className="rounded-md border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
        <button
          type="button"
          onClick={() => apply({ minPrice, maxPrice })}
          className="mt-2 w-full rounded-md border border-black px-3 py-2 text-sm font-medium hover:bg-black/5"
        >
          Apply
        </button>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setMinPrice("");
            setMaxPrice("");
            router.push(pathname, { scroll: false });
          }}
          className="w-full rounded-md border border-black/20 px-3 py-2 text-sm text-black/70 hover:bg-black/5"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

function FilterRow({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
        active ? "bg-beige font-semibold" : "hover:bg-black/5"
      }`}
    >
      {label}
    </button>
  );
}
