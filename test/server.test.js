import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, test } from 'node:test';
import { compare, newest, pick } from '../lib/release.js';
import { notice } from '../lib/notice.js';

const names = (v) => [`PharmaSpot-${v}.Setup.exe`, 'PharmaSpot.msi', `PharmaSpot-${v}-arm64.dmg`, `pharmaspot_${v}_amd64.deb`, `PharmaSpot-${v}-1.x86_64.rpm`, `PharmaSpot-win32-x64-${v}.zip`, 'RELEASES'];
const release = (v, more = {}) => ({ tag_name: `v${v}`, draft: false, prerelease: false, assets: names(v).map((name) => ({ name })), ...more });
const json = (body, status = 200) => async () => new Response(JSON.stringify(body), { status });

test('the newest finished 1.x is chosen, whatever the order', () => {
	const list = [release('2.0.0'), release('2.0.0-alpha.2', { prerelease: true }), release('1.6.9'), release('1.6.10'), release('1.7.0', { draft: true }), release('1.6.11', { prerelease: true })];
	assert.equal(pick(list).version, '1.6.10');
	assert.equal(pick(list).files.dmg, 'https://github.com/drkNsubuga/PharmaSpot/releases/download/v1.6.10/PharmaSpot-1.6.10-arm64.dmg');
});

test('a release whose installers are missing, or an old one, is never offered', () => {
	assert.equal(pick([release('1.6.1', { assets: [] }), release('1.6.0')]).version, '1.6.0');
	assert.equal(pick([release('1.5.3')]).version, '1.6.0');
	assert.equal(pick([]).version, '1.6.0');
});

test('when GitHub refuses, answers nonsense or is silent, the last known release stays, and is asked for again', async () => {
	let now = Date.now() + 1e9;
	const later = () => (now += 61_000);
	assert.equal((await newest(json({ message: 'Bad credentials' }, 401), now)).version, '1.6.0');
	assert.equal((await newest(json({ message: 'rate limit' }, 403), later())).version, '1.6.0');
	assert.equal((await newest(json({ not: 'a list' }), later())).version, '1.6.0');
	const silent = (url, { signal }) => new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason)));
	const start = Date.now();
	const alive = setTimeout(() => {}, 9000);
	assert.equal((await newest(silent, later())).version, '1.6.0');
	clearTimeout(alive);
	assert.ok(Date.now() - start < 5000);
	assert.equal((await newest(json([release('1.6.1')]), later())).version, '1.6.1');
	assert.equal((await newest(json({}, 403), (now += 16 * 60_000))).version, '1.6.1');
	assert.equal((await newest(json([release('1.6.0')]), later())).version, '1.6.0');
});

test('the notice is a valid version, lower than the one installed', () => {
	// The rule of semver.org for a version.
	const rule = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*)$/;
	for (const installed of ['1.4.0', '1.4.4', '1.5.3']) {
		const shown = notice(installed, '1.6.0').match(/^version: '(.+)'$/m)[1];
		assert.match(shown, rule);
		assert.ok(shown.length < 85, 'Windows would cut the address');
		assert.ok(shown.startsWith(`${installed}-`));
		assert.ok(shown.includes('Get-1.6.0-') && shown.endsWith('download.pharmaspot.patternsdigital.com'));
	}
	assert.ok(notice('1.5.10', '1.6.10').match(/'(.+)'/)[1].length < 85);
	assert.match(notice('1.6.0', '1.6.0'), /^version: '1\.6\.0'$/m);
	assert.match(notice('1.7.0', '1.6.0'), /^version: '1\.7\.0'$/m);
	assert.match(notice("1.5.3'x", '1.6.0'), /^version: '0\.0\.0-/);
	assert.ok(compare('1.10.0', '1.9.9') > 0);
});

let server, home;
before(async () => {
	const { answer } = await import('../lib/server.js');
	server = http.createServer(answer).listen(0, '127.0.0.1');
	await new Promise((ok) => server.once('listening', ok));
	home = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
const get = (path, options) => fetch(home + path, { redirect: 'manual', ...options });

test('every address an old version asks for is answered', async () => {
	for (const path of ['/update/win32/1.5.3/latest.yml?noCache=1abc', '/update/darwin/1.5.0/latest-mac.yml', '/update/linux/1.4.4/latest-linux.yml', '/update/linux/1.4.4/latest-linux-arm64.yml']) {
		const response = await get(path);
		assert.equal(response.status, 200, path);
		assert.match(await response.text(), /OLD-and-UNSAFE/);
	}
});

test('downloads go to the right file', async () => {
	const to = async (path, agent = 'x') => (await get(path, { headers: { 'User-Agent': agent } })).headers.get('location');
	assert.match(await to('/download', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), /\.Setup\.exe$/);
	assert.equal(await to('/download', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), '/');
	assert.match(await to('/download/win32'), /\.Setup\.exe$/);
	assert.match(await to('/download/mac'), /\.dmg$/);
	assert.match(await to('/download/deb'), /\.deb$/);
	assert.match(await to('/download/rpm'), /\.rpm$/);
	for (const path of ['/download/constructor', '/download/__proto__', '/nothing', '/update/win32/1.5.3/RELEASES', '/update/win32/1.5.3', '//example.com']) assert.equal((await get(path)).status, 404, path);
	assert.equal((await get('/', { method: 'POST' })).status, 405);
});

test('the page offers every installer', async () => {
	const response = await get('/');
	const text = await response.text();
	assert.equal(response.status, 200);
	for (const end of ['.Setup.exe', '-arm64.dmg', '_amd64.deb', '.x86_64.rpm']) assert.ok(text.includes(`${end}"`), end);
	assert.doesNotMatch(text, /undefined|NaN/);
	for (const help of ['%APPDATA%\\POS', '%APPDATA%\\PharmaSpot', 'Windows 7, 8 or 8.1', 'id="install"', 'id="from-1-3-2"', 'id="requirements"']) assert.ok(text.includes(help), help);
});
