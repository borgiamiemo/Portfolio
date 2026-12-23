const root = document.documentElement;
const theme = document.querySelector('#theme');
const lang = document.querySelector('#lang');
const works = document.querySelector('#works');
const meta = document.querySelector('meta[name=description]');
const description = meta.content;

function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch { /* Preferences are optional in private browsing. */ }
}

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', dark);
}

function setLanguage(language) {
  root.lang = language;
  const english = language === 'en';
  meta.content = english ? 'Martinien Borgia Miemo, Health Data Science graduate. Data science, analytics and visualization projects.' : description;
  document.querySelectorAll('[data-en]').forEach(node => {
    node.dataset.fr ??= node.textContent;
    node.textContent = english ? node.dataset.en : node.dataset.fr;
  });
  document.querySelectorAll('[data-en-label]').forEach(node => {
    node.dataset.frLabel ??= node.getAttribute('aria-label');
    node.setAttribute('aria-label', english ? node.dataset.enLabel : node.dataset.frLabel);
  });
  works.replaceChildren();
  for (const project of projects) {
    const card = document.querySelector('#project').content.cloneNode(true);
    const copy = project[language];
    card.querySelector('img').src = project.image;
    card.querySelector('.tags').textContent = project.tags;
    card.querySelector('h3').textContent = copy.title;
    card.querySelector('p').textContent = copy.description;
    card.querySelector('a').href = project.url;
    card.querySelector('span').textContent = copy.action;
    works.append(card);
  }
}

setTheme(preference('theme') === 'dark');
setLanguage(preference('lang') === 'en' ? 'en' : 'fr');
theme.onclick = () => {
  setTheme(root.dataset.theme !== 'dark');
  preference('theme', root.dataset.theme);
};
lang.onclick = () => {
  setLanguage(root.lang === 'fr' ? 'en' : 'fr');
  preference('lang', root.lang);
};
