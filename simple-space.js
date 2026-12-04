/* Presentation only: retained records continue through the existing save/export pipeline. */
document.addEventListener('DOMContentLoaded', () => {
  const get = id => document.getElementById(id);
  document.body.classList.add('simple-space');
  const home = get('home');
  const composer = document.querySelector('.journal-compose');
  const welcome = document.createElement('h1');
  welcome.textContent = 'Hello, Moncy';
  const overview = document.createElement('section');
  overview.className = 'simple-week panel';
  home.prepend(welcome, composer, overview);
  get('saveJournal').textContent = 'Save to Journal';
  get('journalBody').placeholder = 'Write your thoughts…';
  get('journalBody').rows = 5;
  get('journalPrompt').closest('label').hidden = true;
  const mood = get('journalMood').closest('label');
  mood.classList.add('simple-mood');
  composer.append(mood, get('saveJournal'));
  const newEntry = document.createElement('button');
  newEntry.className = 'btn primary';
  newEntry.textContent = '+ New entry';
  newEntry.onclick = () => { window.switchView('home'); get('journalBody').focus(); };
  get('journal').querySelector('.page-title').append(newEntry);
  get('journal').querySelector('h1').textContent = 'Your journal';
  get('nav').querySelector('[data-view="garden"]')?.remove();
  const more = get('atelierMore');
  more.querySelector('h2').textContent = 'Your space';
  more.querySelector('.more-filter').hidden = true;
  more.querySelector('.more-groups').hidden = true;
  for (const [label, tab] of [['Appearance', 'Appearance'], ['Notifications', 'Reminders'], ['Download my data', 'Downloads']]) {
    const button = document.createElement('button');
    button.className = 'simple-option';
    button.textContent = label + ' ›';
    button.onclick = () => { more.close(); get('atelierSettings').showModal(); get('tab' + tab).click(); };
    more.append(button);
  }
  const refresh = () => {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 6);
    const entries = (state.journal || []).filter(entry => new Date(entry.createdAt || entry.date) >= start);
    overview.replaceChildren();
    const title = document.createElement('h2'); title.textContent = 'Your week';
    const days = document.createElement('div'); days.className = 'simple-days';
    for (let offset = 0; offset < 7; offset++) {
      const date = new Date(start); date.setDate(start.getDate() + offset);
      const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
      const day = document.createElement('span');
      day.textContent = (entries.some(entry => entry.date === key) ? '●' : '○') + '\n' + date.toLocaleDateString(undefined, { weekday: 'short' });
      days.append(day);
    }
    const count = document.createElement('p'); count.textContent = entries.length + ' journal entries this week';
    overview.append(title, days, count);
  };
  const render = window.renderAll;
  window.renderAll = function () { render.apply(this, arguments); refresh(); };
  window.addEventListener('moncy-cloud-ready', refresh);
  refresh();
});

