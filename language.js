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
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', language === 'en' ? 'Site language' : 'Язык сайта');

  for (const [locale, label, name] of [['ru', 'RU', 'Русский'], ['en', 'ENG', 'English']]) {
    const link = document.createElement('a');
    link.href = languageUrl(locale);
    link.lang = locale;
    link.hreflang = locale;
    link.textContent = label;
    link.addEventListener('click', () => {
      link.href = languageUrl(locale);
    });
    link.setAttribute('aria-label', name);
    if (locale === language) link.setAttribute('aria-current', 'true');
    group.append(link);
  }

  container.append(group);
  return () => group.remove();
}
