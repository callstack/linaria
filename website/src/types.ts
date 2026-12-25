export type Heading = { depth: 2 | 3 | 4 | 5 | 6; id: string; text: string };
export type Section = { id: string | null; heading: string; text: string };
export type Rendered = {
  title: string;
  titleId: string;
  html: string;
  headings: Heading[];
  sections: Section[];
};
export type DocLink = { path: string; label: string };
export type Doc = Rendered & {
  file: string;
  path: string;
  group: string;
  label: string;
  description: string;
  prev: DocLink | null;
  next: DocLink | null;
};
export type MenuGroup = {
  title: string;
  items: (DocLink & { current: boolean })[];
};
export type Sample = {
  id: 'styled' | 'css' | 'atomic';
  sourceFile: string;
  cssFile: string;
  css: string;
  markup: string;
  classes: string[];
  sourceHtml: string;
  cssHtml: string;
  markupHtml: string;
};
export type SearchEntry = {
  url: string;
  page: string;
  heading: string;
  text: string;
};
export type SearchHit = {
  url: string;
  page: string;
  heading: string;
  excerpt: string;
};
export type View =
  | { kind: 'landing'; version: string; samples: Sample[] }
  | {
      kind: 'doc';
      version: string;
      doc: Doc;
      groups: MenuGroup[];
      editUrl: string;
    }
  | { kind: 'not-found'; version: string };
export type Page = {
  path: string;
  file: string;
  title: string;
  description: string;
  view: View;
};
