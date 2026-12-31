// Usage (racine du projet) : node appliquer-mt3.mjs [chemin/vers/config.scss]
// Ne remplace que des valeurs littérales existantes (#couleur -> #couleur, taille -> taille).
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';

const file = process.argv[2] ?? 'styles/config.scss';
let scss = readFileSync(file, 'utf8');

if (/\$mt3-|MT3/.test(scss)) {
	console.error('Arrêt : ce fichier contient déjà des ajouts MT3. Restaure d’abord le config.scss d’origine.');
	process.exit(1);
}

const scale = (name, keys, values) => Object.fromEntries(keys.map((k, i) => [`${name}-${k}`, values[i]]));
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const theme = {
	'primary-color': '#7ad7f0',
	'primary-color-light': '#a6e6f8',
	'base-color': '#1c1b21',
	'bright-color': '#eceaf2',
	...scale('primary', steps, ['#e8f8fc', '#c8eff9', '#9ee3f5', '#7ad7f0', '#4fc3e4', '#2da9cc', '#1b87a8', '#156984', '#135369', '#103f50', '#08232d']),
	...scale('base', steps, ['#f3eff7', '#dcd8e3', '#c2beca', '#a4a0ad', '#878390', '#6b6774', '#4e4a57', '#393642', '#282630', '#1d1b22', '#141318']),
	...scale('gray', [100, 200, 300, 400, 500, 600, 700, 800, 900], ['#111015', '#16151b', '#23212a', '#2d2b36', '#383542', '#474454', '#595568', '#7c788b', '#cac6d4']),
	'button-radius': '23px',
	'checkbox-radius': '4px',
	'dropdown-button-radius': '8px',
	'dropdown-menu-radius': '8px',
	'contextmenu-radius': '8px',
	'textentry-radius': '8px',
	'tooltip-radius': '8px',
	'popup-radius': '28px',
	'colordisplay-color-radius': '4px',
};

const isColor = (v) => /^#[0-9a-f]{3,8}$/i.test(v);
const isSize = (v) => /^\d+(\.\d+)?(px|%)?$/.test(v);
const done = [];
const skipped = [];

for (const [name, value] of Object.entries(theme)) {
	const re = new RegExp(`^(\\$${name}[ \\t]*:[ \\t]*)([^;\\r\\n]+?)([ \\t]*(?:!default)?[ \\t]*;)`, 'm');
	const m = scss.match(re);
	const sameType = m && ((isColor(value) && isColor(m[2])) || (isSize(value) && isSize(m[2])));
	if (!sameType) {
		skipped.push(`$${name} (${m ? m[2] : 'absente'})`);
		continue;
	}
	scss = scss.replace(re, (_, a, __, c) => a + value + c);
	done.push(name);
}

if (!existsSync(file + '.bak')) copyFileSync(file, file + '.bak');
writeFileSync(file, scss);
console.log(`${done.length} valeurs modifiées. Sauvegarde : ${file}.bak`);
if (skipped.length) console.log('Ignorées :\n  ' + skipped.join('\n  '));
