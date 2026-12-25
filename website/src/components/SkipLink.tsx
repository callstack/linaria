import { skip } from './SkipLink.styles';

/** The element with the content of a page has this id. */
export const CONTENT_ID = 'page-content';

/** The first link of every page, for the keyboard: past the header and menu. */
export const SkipLink = () => (
  <a className={skip} href={`#${CONTENT_ID}`}>
    Skip to content
  </a>
);
