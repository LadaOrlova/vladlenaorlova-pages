const languageParam = new URLSearchParams(location.search).get('lang');

function savedLanguage() {
  try {
    if (languageParam === 'ru' || languageParam === 'en') {
      localStorage.setItem('site-language', languageParam);
    }
    return localStorage.getItem('site-language');
  } catch {
    return null;
  }
}

const preference = savedLanguage();
export const language = languageParam === 'en' || languageParam === 'ru'
  ? languageParam
  : preference === 'en' ? 'en' : 'ru';

document.documentElement.lang = language;

export function languageUrl(locale, href = location.href) {
  const url = new URL(href, location.href);
  url.searchParams.set('lang', locale);
  return url.pathname + url.search + url.hash;
}

export function addLanguageSwitch(container) {
  const group = document.createElement('span');
  group.className = 'language-switch';
  group.dataset.language = language;
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', language === 'en' ? 'Site language' : 'Язык сайта');

  const pebble = document.createElement('span');
  pebble.className = 'language-pebble';
  pebble.setAttribute('aria-hidden', 'true');
  group.append(pebble);

  for (const [locale, label, name] of [['ru', 'RU', 'Русский'], ['en', 'ENG', 'English']]) {
    const link = document.createElement('a');
    link.href = languageUrl(locale);
    link.lang = locale;
    link.hreflang = locale;
    link.textContent = label;
    link.addEventListener('click', event => {
      const destination = languageUrl(locale);
      link.href = destination;
      if (locale === language || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches ||
          typeof pebble.animate !== 'function') return;

      event.preventDefault();
      const step = group.getBoundingClientRect().width / 2;
      const from = language === 'en' ? step : 0;
      const to = locale === 'en' ? step : 0;
      if (pebble.getAnimations().length) return;

      const animation = pebble.animate([
        { transform: `translateX(${from}px)` },
        { transform: `translate(${step / 2}px, -7px) rotate(${to > from ? 17 : -17}deg)` },
        { transform: `translateX(${to}px)` },
      ], { duration: 240, easing: 'ease-in-out', fill: 'forwards' });

      animation.finished.then(() => {
        location.assign(destination);
      }, () => {});
      addEventListener('pageshow', () => animation.cancel(), { once: true });
    });
    link.setAttribute('aria-label', name);
    if (locale === language) link.setAttribute('aria-current', 'true');
    group.append(link);
  }

  container.append(group);
  return () => group.remove();
}
