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
  showProject(current);
}

const album = works.querySelector('.album');
let current = 0;
const covers = projects.map((project, index) => {
  const cover = document.createElement('a');
  cover.href = project.url;
  cover.target = '_blank';
  cover.rel = 'noopener';
  cover.draggable = false;
  cover.className = 'cover ' + project.cover;
  if (project.image) {
    const img = new Image();
    img.src = project.image;
    img.alt = '';
    cover.append(img);
  } else if (project.cover === 'fitness') {
    cover.innerHTML = '<strong>60 000+</strong><span>r/Fitness</span><small>shoulder pain &nbsp; / &nbsp; rotator cuff injury</small>';
  } else {
    cover.innerHTML = '<i></i><strong>Excipedia</strong>';
  }
  cover.onclick = event => {
    if (index === current || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    showProject(index);
  };
  album.append(cover);
  return cover;
});

function showProject(index) {
  current = (index + projects.length) % projects.length;
  const project = projects[current];
  const copy = project[root.lang];
  covers.forEach((cover,i) => {
    const angle = (i-current)*2*Math.PI/projects.length;
    const depth = (1-Math.cos(angle))/2;
    cover.style.setProperty('--x', Math.sin(angle)*49+'%');
    cover.style.setProperty('--y', -depth*21+'%');
    cover.style.setProperty('--scale', 1-depth*.42);
    cover.style.setProperty('--tilt', Math.sin(angle)*15+'deg');
    cover.style.zIndex = Math.round(100-depth*90);
    const label = projects[i][root.lang].title;
    cover.setAttribute('aria-label', i===current ? label+' — '+copy.action : label);
    cover.setAttribute('aria-current', i===current);
  });
  const number = n => String(n).padStart(2,'0');
  works.querySelector('#counter').textContent = number(current+1)+' / '+number(projects.length);
  works.querySelector('.tags').textContent = project.tags;
  works.querySelector('h3').textContent = copy.title;
  works.querySelector('p').textContent = copy.description;
  const link = works.querySelector('.textlink');
  link.href = project.url;
  link.querySelector('span').textContent = copy.action;
}

works.querySelector('#prev').onclick = () => showProject(current-1);
works.querySelector('#next').onclick = () => showProject(current+1);
album.onkeydown = event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  showProject(current + (event.key==='ArrowRight' ? 1 : -1));
  covers[current].focus();
};
let startX;
album.ontouchstart = event => {startX=event.touches[0].clientX};
album.ontouchend = event => {
  const dx = event.changedTouches[0].clientX-startX;
  if (Math.abs(dx)>40) {
    event.preventDefault();
    showProject(current + (dx<0 ? 1 : -1));
  }
};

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
