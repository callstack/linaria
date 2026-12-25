// The menu of the docs on a narrow page. In the HTML the button is a link to
// the menu at the foot of the page; here the menu becomes a drawer.
import { WIDE } from '../theme/breakpoints';

const button = document.querySelector<HTMLElement>('[data-drawer-open]');
const drawer = document.querySelector<HTMLDialogElement>('[data-drawer]');

if (button && drawer) {
  drawer.open = false;
  button.setAttribute('role', 'button');
  button.setAttribute('aria-haspopup', 'dialog');

  button.addEventListener('click', (event) => {
    event.preventDefault();
    drawer.showModal();
  });
  button.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      button.click();
    }
  });

  drawer.addEventListener('click', (event) => {
    const target = event.target as Element;
    // A click on the backdrop has the dialog itself as its target, and so has
    // one on the padding of the dialog.
    const { right } = drawer.getBoundingClientRect();
    if (
      target.closest('[data-drawer-close]') ||
      (target === drawer && event.clientX > right)
    ) {
      drawer.close();
    }
  });
  // Safari does not focus a link on a click, so the browser would not return
  // the focus there. After Back the page keeps its place.
  drawer.addEventListener('close', () => {
    button.focus({ preventScroll: true });
  });
  // An open drawer would be open again after Back
  window.addEventListener('pagehide', () => drawer.close());

  // A wide page hides the drawer, and an open one would still block the page
  matchMedia(WIDE).addEventListener('change', () => {
    drawer.close();
  });
}
