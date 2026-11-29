import { addLanguageSwitch, language, languageUrl } from './language.js?v=pebble-toggle';

const localizedPaths = new Set(['/', '/projects/', '/resume/', '/blog/ableton/', '/zhivoy-pesok/']);

export function localizePage(copy, switchContainer = document.querySelector('nav')) {
  if (language === 'en') {
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.parentElement.closest('script, style')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
    });

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const original = node.data.trim();
      if (Object.hasOwn(copy, original)) node.data = node.data.replace(original, () => copy[original]);
    }

    for (const element of document.querySelectorAll('[aria-label], [alt], [title]')) {
      for (const name of ['aria-label', 'alt', 'title']) {
        const original = element.getAttribute(name);
        if (Object.hasOwn(copy, original)) element.setAttribute(name, copy[original]);
      }
    }
  }

  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    const url = new URL(href, location.href);
    if (href.startsWith('#') || url.origin !== location.origin) continue;
    if (localizedPaths.has(url.pathname.replace(/index\.html$/, ''))) {
      link.href = languageUrl(language, url.href);
    }
  }

  addLanguageSwitch(switchContainer);
}
