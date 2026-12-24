// A `[data-copy]` button copies its `data-copy-text`, or without one the code
// it stands next to.
const SHOWN_FOR = 2000;

for (const button of document.querySelectorAll<HTMLElement>('[data-copy]')) {
  const label = button.textContent;
  let timer: number | undefined;

  button.addEventListener('click', async () => {
    const text =
      button.dataset.copyText ??
      button.parentElement?.querySelector('code')?.textContent ??
      '';
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      // The browser did not allow it, or the page is not on HTTPS
      button.textContent = 'Failed';
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = label;
    }, SHOWN_FOR);
  });
}
