export type Pricing = {
  marketMin: number | null;
  marketAvg: number | null;
  marketMax: number | null;
  /** Indicative Shebi rate. On items this is the lowest variant (“from”) price. */
  shebiPrice: number | null;
  /** Highest variant Shebi rate when the item has a range of SKUs. */
  shebiMax?: number | null;
  currency: string;
  confidence?: string;
  status?: string;
};

export type Faq = {
  q: string;
  a: string;
};

export type Trade = {
  name: string;
  slug: string;
  count: number;
  description: string;
  faqs?: Faq[];
};

export type Category = {
  trade: string;
  tradeSlug: string;
  name: string;
  slug: string;
  count: number;
  description?: string;
  faqs?: Faq[];
};

export type CatalogItem = {
  item: string;
  itemSlug: string;
  trade: string;
  tradeSlug: string;
  category: string;
  categorySlug: string;
  unit: string;
  skuCount: number;
  pricing: Pricing;
  specOptions: {
    materials: string[];
    grades: string[];
    finishes: string[];
    diameters: string[];
  };
  useCases: string[];
  faqs: Faq[];
  path: string;
};

export type Sku = {
  skuId: string;
  trade: string;
  tradeSlug: string;
  category: string;
  categorySlug: string;
  item: string;
  itemSlug: string;
  specs: Record<string, string | number | null | undefined>;
  unit: string;
  pricing: Pricing;
  brand?: string | null;
  notes?: string | null;
  imageAlt?: string;
  active?: boolean;
};

export type Meta = {
  generatedAt: string;
  source: string;
  currency: string;
  marginRule: string;
  marginFactor: number;
  skuCount: number;
  itemCount: number;
  tradeCount: number;
  disclaimer: string;
  siteBase: string;
};

export type SystemPack = {
  slug: string;
  name: string;
  description: string;
  faqs?: Faq[];
  components: {
    system: string;
    systemSlug: string;
    component: string;
    variants?: string;
    brands?: string;
    unit?: string;
    requiredSpec?: string;
    pricing: Pricing;
    notes?: string;
  }[];
};
