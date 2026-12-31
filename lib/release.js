// Finds the newest PharmaSpot 1.x on GitHub.

const REPOSITORY = 'drkNsubuga/PharmaSpot';
const LIST = `https://api.github.com/repos/${REPOSITORY}/releases?per_page=30`;
const KEEP = 15 * 60 * 1000;
const RETRY = 60 * 1000;
const PATIENCE = 3000;

export const RELEASES = `https://github.com/${REPOSITORY}/releases`;

const FILES = {
	exe: /\.Setup\.exe$/,
	msi: /\.msi$/,
	dmg: /-arm64\.dmg$/,
	deb: /_amd64\.deb$/,
	rpm: /x86_64\.rpm$/
};

const at = (version, name) => `${RELEASES}/download/v${version}/${name}`;

// Used until GitHub answers, and whenever it does not.
const KNOWN = {
	version: '1.6.0',
	files: {
		exe: at('1.6.0', 'PharmaSpot-1.6.0.Setup.exe'),
		msi: at('1.6.0', 'PharmaSpot.msi'),
		dmg: at('1.6.0', 'PharmaSpot-1.6.0-arm64.dmg'),
		deb: at('1.6.0', 'pharmaspot_1.6.0_amd64.deb'),
		rpm: at('1.6.0', 'PharmaSpot-1.6.0-1.x86_64.rpm')
	}
};

/** Compares two versions made of three numbers. */
export const compare = (a, b) => {
	const [x, y] = [a, b].map((v) => v.split('.').map(Number));
	return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/** Picks the newest finished 1.x release. Version 2 is another program, and is never offered here. */
export function pick(list) {
	const found = list
		.filter((r) => !r.draft && !r.prerelease && /^v1\.\d+\.\d+$/.test(r.tag_name))
		.map((r) => {
			const version = r.tag_name.slice(1);
			const files = {};
			for (const [kind, name] of Object.entries(FILES)) {
				const asset = r.assets.find((a) => name.test(a.name));
				if (asset) files[kind] = at(version, encodeURIComponent(asset.name));
			}
			return { version, files };
		})
		// A release is offered only when its installers are there.
		.filter((r) => r.files.exe)
		.sort((a, b) => compare(b.version, a.version));
	return found[0] && compare(found[0].version, KNOWN.version) >= 0 ? found[0] : KNOWN;
}

let latest = KNOWN;
let next = 0;

/** The newest release. Never fails and never waits long: GitHub may refuse or be slow. */
export async function newest(ask = fetch, now = Date.now()) {
	if (now < next) return latest;
	try {
		const response = await ask(LIST, {
			headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'pharmaspot-update-server' },
			signal: AbortSignal.timeout(PATIENCE)
		});
		if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
		latest = pick(await response.json());
		next = now + KEEP;
	} catch (error) {
		console.error('Kept the last known release:', error.message);
		next = now + RETRY;
	}
	return latest;
}
