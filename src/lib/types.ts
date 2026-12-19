export type Card = {
  id: number;
  code: number;
  slug: string;
  name: string;
  intro: string;
  category: string;
  category_slug: string;
  images: string[];
};

export type Sub = { id: number; slug: string; name: string; count: number };

export type Cat = {
  id: number;
  slug: string;
  name: string;
  blurb: string | null;
  image: string | null;
  count: number;
  children: Sub[];
};

export type ProductFull = Card & {
  details: string | null;
  quality: string[];
  tags: string[];
  parent_slug: string | null;
  parent_name: string | null;
  related: Card[];
};

export type Contact = { email: string; whatsapp: string; phones: string[]; address: string };

export type Home = {
  brand: string;
  contact: Contact;
  usps: { key: string; value: number; suffix: string; label: string }[];
  resources: { key: string; href: string; label: string }[];
  process: { key: string; label: string }[];
  featured: Card[];
};

export type Sel = {
  id: number;
  name: string;
  intro: string;
  category: string;
  url: string;
  photo: string;
  images: string[];
};

export type Page = {
  title: string;
  body: string[];
  tables?: { name: string; head: string[]; rows: string[][] }[];
  fonts?: string[];
  numbers?: string[];
};

export type Post = { slug: string; title: string; excerpt: string; cover: string | null; date: string };
export type PostFull = Post & { body: string[]; minutes: number };
export type Colour = { name: string; hex: string };
export type Country = { name: string; locales: string[] };
export type CatalogueFile = { key: string; label: string; file: string };
