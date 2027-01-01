'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { PackageCard } from '@/components/package-card';
import { StaggerGrid, StaggerItem } from '@/components/ui/motion-primitives';
import { api } from '@/lib/api';
import type { CateringPackage, Category } from '@/types';

export default function PackagesPage() {
  const [items, setItems] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get('search') || '');
    setCategory(params.get('category') || '');
    setMinPrice(params.get('minPrice') || '');
    setMaxPrice(params.get('maxPrice') || '');
    api<{ items: Category[] }>('/categories')
      .then((res) => setCategories(res.items))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileFilterOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileFilterOpen]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      const query = new URLSearchParams({ page: String(page), limit: '9', sort });
      if (search.trim()) query.set('search', search.trim());
      if (category) query.set('category', category);
      if (minPrice) query.set('minPrice', minPrice);
      if (maxPrice) query.set('maxPrice', maxPrice);
      api<{ items: CateringPackage[]; pagination: { total: number; pages: number } }>(
        `/packages?${query.toString()}`
      )
        .then((res) => {
          if (!active) return;
          setItems(res.items);
          setTotal(res.pagination.total);
          setPages(Math.max(1, res.pagination.pages));
        })
        .catch((err) => {
          if (!active) return;
          setItems([]);
          setTotal(0);
          setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, search, category, minPrice, maxPrice, sort, retryKey]);

  function clearFilters() {
    setSearch('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
  }

  const hasFilters = Boolean(search || category || minPrice || maxPrice || sort !== 'featured');

  const FilterControls = (
    <div className="space-y-5">
      <div>
        <label htmlFor="pkg-filter-search" className="label">Search menus</label>
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sage"
          />
          <input
            id="pkg-filter-search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Name or cuisine…"
            className="field !min-h-[40px] !pl-9 !text-xs"
          />
        </div>
      </div>

      <div>
        <label className="label">Occasion</label>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setCategory('');
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
              category === ''
                ? 'bg-nocturne text-white'
                : 'bg-porcelain text-mossy hover:bg-pebble'
            }`}
          >
            All occasions
            <span className={`h-1.5 w-1.5 rounded-full ${category === '' ? 'bg-apricot' : 'bg-transparent'}`} />
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setPage(1);
                setCategory(cat.id === category ? '' : cat.id);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                category === cat.id
                  ? 'bg-emeraldbrand text-white'
                  : 'bg-porcelain text-mossy hover:bg-pebble'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${category === cat.id ? 'bg-white' : 'bg-transparent'}`} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="pkg-filter-min" className="label">Rate per person (BDT)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            id="pkg-filter-min"
            aria-label="Minimum price per person"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setPage(1);
              setMinPrice(e.target.value);
            }}
            placeholder="Min ৳"
            className="field !min-h-[40px] font-mono !text-xs"
          />
          <input
            id="pkg-filter-max"
            aria-label="Maximum price per person"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setPage(1);
              setMaxPrice(e.target.value);
            }}
            placeholder="Max ৳"
            className="field !min-h-[40px] font-mono !text-xs"
          />
        </div>
      </div>

      <div>
        <label htmlFor="pkg-filter-sort" className="label">Sort order</label>
        <select
          id="pkg-filter-sort"
          aria-label="Sort packages"
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value);
          }}
          className="field !min-h-[40px] !text-xs"
        >
          <option value="featured">Featured first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="flex w-full items-center justify-center gap-1.5 rounded-full bg-danger-soft py-2.5 text-xs font-bold text-danger transition hover:bg-red-100"
        >
          <X size={13} /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-[80vh] bg-porcelain pb-16 pt-8">
      <div className="container-shell">
        {/* Page Heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">CATERING CATALOGUE</p>
            <h1 className="display-title mt-2 text-4xl text-charcoal md:text-5xl">
              Curated menus for{' '}
              <span className="editorial-italic text-terracotta">every</span> occasion.
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-wire bg-white px-4 py-2 font-mono text-xs font-bold text-charcoal">
              <span className="h-2 w-2 rounded-full bg-emeraldbrand" />
              {total} results
            </span>
            <button
              type="button"
              aria-expanded={mobileFilterOpen}
              onClick={() => setMobileFilterOpen((p) => !p)}
              className="btn-secondary !min-h-[38px] !px-4 !text-xs lg:hidden"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="panel mb-6 p-5 lg:hidden">
            <div className="mb-4 flex items-center justify-between border-b border-wire pb-3">
              <span className="font-display text-lg font-semibold">Refine catalogue</span>
              <button onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                <X size={16} />
              </button>
            </div>
            {FilterControls}
          </div>
        )}

        {/* Sidebar + Gallery Layout */}
        <div className="grid gap-7 lg:grid-cols-[276px_1fr]">
          <aside className="hidden lg:block">
            <div className="panel sticky top-24 p-5">
              <div className="mb-4 flex items-center gap-2 border-b border-wire pb-3">
                <SlidersHorizontal size={14} className="text-emeraldbrand" />
                <span className="font-display text-base font-semibold text-charcoal">
                  Filter menus
                </span>
              </div>
              {FilterControls}
            </div>
          </aside>

          <div className="min-w-0">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((x) => (
                  <div key={x} className="panel overflow-hidden">
                    <div className="aspect-[1.48] animate-pulse bg-pebble" />
                    <div className="space-y-2.5 p-5">
                      <div className="h-5 w-2/3 animate-pulse rounded bg-pebble" />
                      <div className="h-4 w-full animate-pulse rounded bg-pebble" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="panel p-14 text-center">
                <UtensilsCrossed className="mx-auto text-danger" size={26} />
                <h2 className="mt-3 font-display text-2xl font-semibold text-charcoal">
                  Could not load menus
                </h2>
                <p className="mt-1.5 text-xs text-sage">{error}</p>
                <button type="button" onClick={() => setRetryKey((k) => k + 1)} className="btn-primary mt-5">
                  Try again
                </button>
              </div>
            ) : items.length ? (
              <>
                <StaggerGrid className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((item, index) => (
                    <StaggerItem key={item.id}>
                      <PackageCard item={item} index={index} />
                    </StaggerItem>
                  ))}
                </StaggerGrid>

                <div className="panel mt-9 flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
                  <p className="text-xs text-sage">
                    Page <strong className="font-mono text-charcoal">{page}</strong> of{' '}
                    <strong className="font-mono text-charcoal">{pages}</strong>
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="btn-secondary !min-h-[38px] !px-4 !text-xs disabled:opacity-40"
                    >
                      <ArrowLeft size={13} /> Prev
                    </button>
                    <button
                      onClick={() => setPage(Math.min(pages, page + 1))}
                      disabled={page === pages}
                      className="btn-primary !min-h-[38px] !px-4 !text-xs disabled:opacity-40"
                    >
                      Next <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="panel p-14 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emeraldbrand-soft text-emeraldbrand">
                  <Search size={20} />
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold text-charcoal">
                  No matching packages
                </h2>
                <p className="mx-auto mt-1.5 max-w-[340px] text-xs leading-5 text-sage">
                  Broaden your price bounds or reset your search filters to explore everything available.
                </p>
                <button onClick={clearFilters} className="btn-primary mt-5">
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
