import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Product = {
  id: string; slug: string; name: string; title: string; cat: string;
  price: number; oldPrice: number | null; discount: number; stock: number;
  ean: string; size: string; imageUrl: string; images: string[]; cut: string | null; desc: string;
};
export type Category = { slug: string; name: string; aisle: string; tag: string; promo: string | null; showcase: string[]; count: number };
type Raw = { generatedAt: string; categories: Category[]; products: Product[]; collections: Record<string, string[]> };

type Ctx = {
  ready: boolean;
  generatedAt: string;
  products: Product[];
  categories: Category[];
  byId: Map<string, Product>;
  bySlug: Map<string, Product>;
  catBySlug: Map<string, Category>;
  collection: (name: string) => Product[];
};

const CatalogCtx = createContext<Ctx | null>(null);
let cache: Promise<Raw> | null = null;
const load = () => (cache ??= fetch("/data/catalog.json").then((r) => r.json()));

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Raw | null>(null);
  useEffect(() => { load().then(setRaw).catch(() => setRaw({ generatedAt: "", categories: [], products: [], collections: {} })); }, []);
  const value = useMemo<Ctx>(() => {
    const products = raw?.products ?? [];
    const byId = new Map(products.map((p) => [p.id, p]));
    return {
      ready: !!raw,
      generatedAt: raw?.generatedAt ?? "",
      products,
      categories: raw?.categories ?? [],
      byId,
      bySlug: new Map(products.map((p) => [p.slug, p])),
      catBySlug: new Map((raw?.categories ?? []).map((c) => [c.slug, c])),
      collection: (name) => (raw?.collections[name] ?? []).map((id) => byId.get(id)).filter(Boolean) as Product[],
    };
  }, [raw]);
  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>;
}

export const useCatalog = () => {
  const c = useContext(CatalogCtx);
  if (!c) throw new Error("CatalogProvider missing");
  return c;
};

const eur = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (n: number) => `${eur.format(n)} €`;
export const productUrl = (p: Product) => `/produktet/kategoria/${p.cat}/${p.slug}`;
export const categoryUrl = (slug: string) => `/produktet/kategoria/${slug}`;
export const mainImage = (p: Product) => p.images[0] ?? p.cut ?? "/media/brand/og-default.jpg";
/** The catalogue stores names in caps; titles are the readable form. */
export const displayName = (p: Product) => p.title || p.name;
export const stockLabel = (p: Product) => (p.stock <= 0 ? "Jashtë stokut" : p.stock <= 5 ? `Vetëm ${p.stock} në stok` : "Në stok");
