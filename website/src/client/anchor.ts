import { matchAnchor } from './anchor-core.js';

// Old links have anchors in another case, as in `#Rollup`. Going to the right
// address, and not only scrolling, also moves the focus of the keyboard.
const follow = () => {
  if (document.querySelector(':target')) {
    return;
  }
  const ids = Array.from(document.querySelectorAll('[id]'), ({ id }) => id);
  const id = matchAnchor(window.location.hash, ids);
  if (id !== null) {
    window.location.replace(`#${id}`);
  }
};

follow();
window.addEventListener('hashchange', follow);
