const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
const header = document.querySelector('header');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
window.matchMedia('(max-width: 740px)').addEventListener('change', () => setMenu(false));

const navigation = [...document.querySelectorAll('#links a, .talk')];
const sections = navigation.map(link => document.querySelector(link.hash));
function markSection() {
  const line = header.offsetHeight + 40;
  const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
  const current = atEnd ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
  navigation.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, {passive: true});
window.addEventListener('resize', markSection);
window.addEventListener('load', markSection);

const jobs = document.querySelector('#jobs');
const controls = document.querySelector('.history-controls');
const [up, down] = controls.querySelectorAll('button');

function updateHistoryControls() {
  const limit = jobs.scrollHeight - jobs.clientHeight;
  controls.hidden = limit <= 0;
  up.disabled = jobs.scrollTop <= 1;
  down.disabled = jobs.scrollTop >= limit - 1;
}

function scrollHistory(direction) {
  // Align titles inside the fade and skip stops just a few pixels from the end.
  const inset = jobs.firstElementChild.offsetTop;
  const limit = jobs.scrollHeight - jobs.clientHeight;
  const stops = [...jobs.children].map(row => row.offsetTop - inset).filter(y => y < limit - 16);
  const target = direction > 0
    ? stops.find(y => y > jobs.scrollTop + 16) ?? limit
    : stops.findLast(y => y < jobs.scrollTop - 16) ?? 0;
  const distance = Math.min(Math.abs(target - jobs.scrollTop), jobs.clientHeight - 2 * inset);
  jobs.scrollBy({ top: direction * distance });
}

up.addEventListener('click', () => scrollHistory(-1));
down.addEventListener('click', () => scrollHistory(1));
jobs.addEventListener('scroll', updateHistoryControls, { passive: true });
new ResizeObserver(updateHistoryControls).observe(jobs);

const filters = document.querySelectorAll('[data-filter]');
const projects = document.querySelectorAll('[data-category]');
filters.forEach(filter => {
  filter.addEventListener('click', () => {
    const selection = filter.dataset.filter;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
    projects.forEach(project => {
      project.hidden = selection !== 'all' && !project.dataset.category.split(' ').includes(selection);
    });
    markSection();
  });
});

const dialog = document.querySelector('dialog');
const details = dialog.querySelector('.details');
projects.forEach(project => {
  const button = project.querySelector('button');
  button.addEventListener('click', () => {
    const title = document.createElement('h2');
    title.id = 'project-title';
    title.textContent = button.textContent;
    const body = document.createElement('div');
    body.className = 'summary';
    body.append(title, project.querySelector('template').content.cloneNode(true));
    details.replaceChildren(project.querySelector('.preview').cloneNode(true), body);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const email = document.querySelector('.email');
const feedback = email.querySelector('[role=status]');
let feedbackTimer;
email.querySelector('button').addEventListener('click', async () => {
  const address = email.querySelector('a');
  try {
    await navigator.clipboard.writeText(address.textContent);
    feedback.textContent = 'Copied!';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(address);
    feedback.textContent = 'Email selected. Copy to clipboard.';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 2800);
});
document.querySelector('#year').textContent = new Date().getFullYear();
