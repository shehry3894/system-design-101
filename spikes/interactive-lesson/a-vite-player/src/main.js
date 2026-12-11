// Routes: #/ lists the lessons, #/<lesson-id>/<step> opens one lesson at a step.
import './style.css';
import { mountLesson } from './player.js';

const lessons = Object.fromEntries(
  Object.values(import.meta.glob('../lessons/*.json', { eager: true, import: 'default' })).map((l) => [l.id, l]),
);
const app = document.getElementById('app');
let player = null;

function route() {
  const [, id, n] = location.hash.split('/');
  const lesson = lessons[id];
  if (!lesson) {
    player?.destroy();
    player = null;
    app.innerHTML = `<div class="index"><h1>Lessons</h1><ol>${Object.values(lessons)
      .map((l) => `<li><a href="#/${l.id}/1">${l.title}</a> · ${l.steps.length} steps</li>`)
      .join('')}</ol></div>`;
    return;
  }
  if (player?.id !== id) {
    player?.destroy();
    player = mountLesson(app, lesson, { onStep: (i) => history.replaceState(null, '', `#/${id}/${i + 1}`) });
    player.id = id;
  }
  player.go((Number(n) || 1) - 1);
}

addEventListener('hashchange', route);
route();
