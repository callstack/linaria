// Marks the section being read in "On this page".
import { WIDE } from '../theme/breakpoints';

import { currentSection, readingLine } from './toc-core.js';

const toc = document.querySelector('[data-toc]');

if (toc) {
  const sections = [...toc.querySelectorAll('a')].flatMap((link) => {
    // `link.hash` would have the letters outside of ASCII escaped
    const id = link.getAttribute('href')?.slice(1) ?? '';
    const heading = document.getElementById(id);
    return heading ? [{ link, heading }] : [];
  });
  // A narrow page hides the list
  const wide = matchMedia(WIDE);
  let frame: number | undefined;

  const mark = () => {
    frame = undefined;
    const root = document.documentElement;
    const current = currentSection(
      sections.map(({ heading }) => heading.getBoundingClientRect().top),
      readingLine({
        scrolled: window.scrollY,
        windowHeight: root.clientHeight,
        pageHeight: root.scrollHeight,
      })
    );
    sections.forEach(({ link }, i) => {
      if (i === current) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  // At most once in a frame, however often the page scrolls
  const request = () => {
    if (wide.matches) {
      frame ??= requestAnimationFrame(mark);
    }
  };

  request();
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
}
