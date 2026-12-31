import { newest } from './release.js';
import { notice } from './notice.js';
import { page } from './page.js';

const NAMES = {
	exe: 'exe', win32: 'exe', windows: 'exe', win: 'exe',
	msi: 'msi',
	dmg: 'dmg', darwin: 'dmg', mac: 'dmg', macos: 'dmg', osx: 'dmg', mac_arm64: 'dmg', darwin_arm64: 'dmg', dmg_arm64: 'dmg',
	deb: 'deb', debian: 'deb', ubuntu: 'deb',
	rpm: 'rpm', fedora: 'rpm'
};

const SAFE = {
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'no-referrer',
	'Content-Security-Policy':
		"default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};

function send(req, res, status, type, body, headers = {}) {
	res.writeHead(status, { ...SAFE, 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store', ...headers });
	res.end(req.method === 'HEAD' ? undefined : body);
}

export async function answer(req, res) {
	if (req.method !== 'GET' && req.method !== 'HEAD') return send(req, res, 405, 'text/plain', 'Not allowed', { Allow: 'GET, HEAD' });
	const path = req.url.split('?')[0].replace(/\/+$/, '') || '/';

	const asked = path.match(/^\/update\/[\w-]+\/([\w.+-]+)\/latest(-[\w-]+)?\.yml$/);
	if (asked) return send(req, res, 200, 'text/yaml', notice(asked[1], (await newest()).version));

	const wanted = path.match(/^\/download\/(\w+)$/);
	const kind = path === '/download' ? (/Windows/.test(req.headers['user-agent']) ? 'exe' : 'page') : wanted && Object.hasOwn(NAMES, wanted[1]) && NAMES[wanted[1]];
	if (kind) {
		const file = (await newest()).files[kind];
		return send(req, res, 302, 'text/plain', '', { Location: file ?? '/' });
	}

	if (path === '/') return send(req, res, 200, 'text/html', page(await newest()), { 'Cache-Control': 'public, max-age=0, s-maxage=300' });
	return send(req, res, 404, 'text/plain', 'Not found');
}
