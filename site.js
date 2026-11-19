'use strict';

const overview = document.querySelector('.overview');
const plate = overview.querySelector('.plate');
const controls = overview.querySelector('.scene-controls');
const play = overview.querySelector('[data-play]');
const chapters = Array.from(controls.querySelectorAll('[aria-controls]'));
const scenes = chapters.map((chapter) => document.getElementById(chapter.getAttribute('aria-controls')));
let current = 0;
let timer = null;

function updatePlayLabel() {
  play.dataset.playing = String(timer !== null);
  if (timer !== null) {
    play.textContent = 'Pause overview';
  } else {
    play.textContent = current === scenes.length - 1 ? 'Replay overview' : 'Play overview';
  }
}

function pauseOverview() {
  window.clearInterval(timer);
  timer = null;
  updatePlayLabel();
}

function showChapter(index) {
  current = index;
  plate.dataset.scene = String(index);
  scenes.forEach((scene, position) => {
    scene.hidden = position !== index;
    chapters[position].setAttribute('aria-pressed', String(position === index));
  });
  if (index === scenes.length - 1) pauseOverview();
}

chapters.forEach((chapter, index) => {
  chapter.addEventListener('click', () => {
    showChapter(index);
    pauseOverview();
  });
});

play.addEventListener('click', () => {
  if (timer !== null) {
    pauseOverview();
    return;
  }
  if (current === scenes.length - 1) showChapter(0);
  timer = window.setInterval(() => showChapter(current + 1), 9000);
  updatePlayLabel();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseOverview();
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pauseOverview();
  });
  observer.observe(overview);
}

controls.hidden = false;
play.hidden = false;

document.querySelectorAll('[data-copy]').forEach((button) => {
  const target = document.getElementById(button.dataset.copy);
  const status = button.closest('.citation').querySelector('[role="status"]');
  const label = button.textContent;
  let resetTimer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    window.clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(target.textContent);
      button.textContent = 'Copied';
      status.textContent = 'Citation copied.';
      resetTimer = window.setTimeout(() => {
        button.textContent = label;
        status.textContent = '';
      }, 3500);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(target);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = label;
      status.textContent = 'Citation selected. Copy with your keyboard.';
    }
  });
});

document.addEventListener('click', (event) => {
  document.querySelectorAll('.research-menu[open]').forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll('.research-menu[open]').forEach((menu) => {
    const returnFocus = menu.contains(document.activeElement);
    menu.open = false;
    if (returnFocus) menu.querySelector('summary').focus();
  });
});
