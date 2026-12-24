// The tabs of the demo. All panels are in the HTML, and the first one is open.
for (const demo of document.querySelectorAll('[data-tabs]')) {
  const tabs = [...demo.querySelectorAll<HTMLElement>('[role="tab"]')];
  const panels = [...demo.querySelectorAll<HTMLElement>('[role="tabpanel"]')];

  const select = (index: number) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.setAttribute('tabindex', i === index ? '0' : '-1');
    });
    panels.forEach((panel, i) => {
      panel.toggleAttribute('hidden', i !== index);
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', ({ key }) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[key];
      if (step !== undefined) {
        const next = (index + step + tabs.length) % tabs.length;
        select(next);
        tabs[next].focus();
      }
    });
  });
}
