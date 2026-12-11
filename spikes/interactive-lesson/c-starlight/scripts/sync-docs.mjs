// Copies the repo's .md pages into Starlight's content folder, unchanged except the first "# Title"
// line (Starlight already shows the front-matter title). Also copies spike B's lesson file to public/.
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const repo = new URL('../../../../', import.meta.url).pathname;
const out = new URL('../src/content/docs/', import.meta.url).pathname;

for (const dir of ['docs/00-foundations', 'docs/concepts/communication']) {
	for (const name of readdirSync(join(repo, dir)).filter((n) => n.endsWith('.md'))) {
		const target = join(out, dir.replace(/^docs\//, ''), name);
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, readFileSync(join(repo, dir, name), 'utf8').replace(/^# .*\n/m, ''));
	}
}
mkdirSync(new URL('../public/lessons/', import.meta.url), { recursive: true });
cpSync(new URL('../../b-single-html/how-a-request-travels.html', import.meta.url), new URL('../public/lessons/how-a-request-travels.html', import.meta.url));
