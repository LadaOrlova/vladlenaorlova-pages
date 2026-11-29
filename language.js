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
  const nextLanguage = language === 'en' ? 'ru' : 'en';
  const link = document.createElement('a');
  link.className = 'language-switch';
  link.dataset.language = language;
  link.href = languageUrl(nextLanguage);
  link.hreflang = nextLanguage;
  link.setAttribute('aria-label', language === 'en' ? 'Switch to Russian' : 'Переключить на английский');

  for (const [locale, label] of [['ru', 'RU'], ['en', 'ENG']]) {
    const position = document.createElement('span');
    position.className = 'language-position';
    position.textContent = label;
    position.setAttribute('aria-hidden', 'true');
    if (locale === language) position.classList.add('is-current');
    link.append(position);
  }

  const pebble = document.createElement('span');
  pebble.className = 'language-pebble';
  pebble.setAttribute('aria-hidden', 'true');
  link.append(pebble);

  let moving = false;
  link.addEventListener('click', event => {
    const destination = languageUrl(nextLanguage);
    link.href = destination;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        matchMedia('(prefers-reduced-motion: reduce)').matches ||
        typeof pebble.animate !== 'function') return;

    event.preventDefault();
    if (moving) return;
    moving = true;

    const step = link.getBoundingClientRect().width / 2;
    const from = language === 'en' ? step : 0;
    const to = nextLanguage === 'en' ? step : 0;
    const duration = 240;
    const animation = pebble.animate([
      { transform: `translateX(${from}px)` },
      { transform: `translate(${step / 2}px, -7px) rotate(${to > from ? 17 : -17}deg)` },
      { transform: `translateX(${to}px)` },
    ], { duration, easing: 'ease-in-out', fill: 'forwards' });

    setTimeout(() => location.assign(destination), duration);
    addEventListener('pageshow', () => {
      animation.cancel();
      moving = false;
    }, { once: true });
  });

  container.append(link);
  return () => link.remove();
}
