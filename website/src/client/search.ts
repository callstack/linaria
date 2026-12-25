// The search over the documentation. The focus stays in the field, and the
// list below it is a listbox (the combobox pattern of ARIA): the selected hit
// is `aria-activedescendant` of the field. Every hit is a link.
import type { SearchEntry, SearchHit } from '../types';

import { isSearchKey, keyHint, search } from './search-core.js';

const dialog = document.querySelector<HTMLDialogElement>('[data-search]');
const field = dialog?.querySelector('input');
const list = dialog?.querySelector<HTMLElement>('[role="listbox"]');
const status = dialog?.querySelector<HTMLElement>('[role="status"]');

const fetchIndex = async (): Promise<SearchEntry[]> => {
  const response = await fetch('/search-index.json');
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
};

const createOption = (
  { url, page, heading, excerpt }: SearchHit,
  i: number
) => {
  const option = document.createElement('a');
  option.href = url;
  option.id = `search-hit-${i}`;
  option.tabIndex = -1;
  option.setAttribute('role', 'option');
  for (const [tag, text] of [
    ['small', page],
    ['b', heading],
    ['span', excerpt],
  ]) {
    const part = document.createElement(tag);
    part.textContent = text;
    option.append(part);
  }
  return option;
};

if (dialog && field && list && status) {
  let index: SearchEntry[] | undefined;
  let request: Promise<SearchEntry[]> | undefined;
  let failed = false;
  let options: HTMLAnchorElement[] = [];
  let selected = 0;

  const select = (next: number) => {
    selected = next;
    options.forEach((option, i) => {
      option.setAttribute('aria-selected', String(i === selected));
    });
    const option = options[selected];
    if (option) {
      field.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView({ block: 'nearest' });
    } else {
      field.removeAttribute('aria-activedescendant');
    }
  };

  const update = () => {
    options = search(index ?? [], field.value).map(createOption);
    list.replaceChildren(...options);
    list.hidden = options.length === 0;
    field.setAttribute('aria-expanded', String(options.length > 0));
    select(0);

    if (failed) {
      status.textContent = 'Search did not load. Close it and try again.';
    } else if (field.value.trim() === '' || options.length > 0) {
      status.textContent = '';
    } else {
      status.textContent = index ? 'No results' : 'Loading…';
    }
  };

  const load = async () => {
    if (index) {
      return;
    }
    failed = false;
    request ??= fetchIndex();
    try {
      index = await request;
    } catch {
      failed = true;
      request = undefined; // the next opening asks again
    }
    update();
  };

  const open = () => {
    if (dialog.open) {
      return;
    }
    // A hit on the same page would leave the menu open over it
    document.querySelector<HTMLDialogElement>('[data-drawer]')?.close();
    field.value = '';
    load();
    update();
    dialog.showModal();
  };

  for (const button of document.querySelectorAll<HTMLElement>(
    '[data-search-open]'
  )) {
    const hint = button.querySelector('kbd');
    if (hint) {
      hint.textContent = keyHint(navigator.platform);
    }
    button.addEventListener('click', () => {
      // Safari does not focus a button on a click, and the dialog gives the
      // focus back to where it was
      button.focus();
      open();
    });
  }

  document.addEventListener('keydown', (event) => {
    const { key, metaKey, ctrlKey, altKey } = event;
    const inField = (event.target as Element).closest(
      'input, textarea, select, [contenteditable]'
    );
    if (
      isSearchKey(event) ||
      (key === '/' && !(metaKey || ctrlKey || altKey || inField))
    ) {
      event.preventDefault();
      open();
    }
  });

  field.addEventListener('input', update);
  field.addEventListener('keydown', (event) => {
    if (event.isComposing || options.length === 0) {
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step !== undefined) {
      event.preventDefault();
      select((selected + step + options.length) % options.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      options[selected].click();
    }
  });

  // A press on a hit would take the focus, and with it the arrow keys and the
  // typing, out of the field. After a click with a key the dialog stays open.
  list.addEventListener('mousedown', (event) => event.preventDefault());

  // A hit on this page loads nothing: the dialog has to go, and the browser
  // scrolls to the heading after that. A click with a key opens another tab.
  list.addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a');
    if (
      link?.pathname === window.location.pathname &&
      !(event.metaKey || event.ctrlKey || event.shiftKey)
    ) {
      dialog.close();
    }
  });

  // The dialog has no padding, so only the backdrop has the dialog itself as
  // its target. Text selected with the mouse may end there: that is no click.
  let pressed: EventTarget | null = null;
  dialog.addEventListener('pointerdown', ({ target }) => {
    pressed = target;
  });
  dialog.addEventListener('click', ({ target }) => {
    if (
      (target === dialog && pressed === dialog) ||
      (target as Element).closest('[data-search-close]')
    ) {
      dialog.close();
    }
  });

  // An open dialog would be open again after Back
  window.addEventListener('pagehide', () => dialog.close());
}
