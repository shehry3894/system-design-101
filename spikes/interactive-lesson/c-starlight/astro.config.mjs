// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';

export default defineConfig({
	integrations: [
		mermaid(), // must come before starlight (astro-mermaid README)
		starlight({
			title: 'System Design 101',
			sidebar: [
				{ label: 'Foundations', items: [{ autogenerate: { directory: '00-foundations' } }] },
				{ label: 'Communication', items: [{ autogenerate: { directory: 'concepts/communication' } }] },
				{ label: 'Step-through lessons', items: [{ autogenerate: { directory: 'lessons' } }] },
			],
		}),
	],
});
