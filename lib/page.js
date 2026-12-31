import { RELEASES } from './release.js';
import { DARK, ICON, LIGHT } from './logo.js';

const ROWS = [
	['exe', 'Windows', 'Windows 10 or 11'],
	['dmg', 'Mac', 'Apple chip, M1 or newer'],
	['deb', 'Ubuntu, Debian, Mint', 'deb file'],
	['rpm', 'Fedora, openSUSE', 'rpm file']
];

/** The download page. Everything on it comes from the server, so it works without scripts. */
export const page = ({ version, files }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Download PharmaSpot ${version}</title>
<meta name="description" content="Download PharmaSpot ${version}, the point of sale for pharmacies. Version 1.5.3 and older have security holes and should be updated.">
<link rel="icon" href="${ICON}">
<style>
:root{--bg:#f1f4f8;--surface:#fff;--line:#dce3eb;--ink:#14202e;--muted:#4b5a6d;--brand:#1450e0;--fill:#1450e0;--warn:#7a4800;--warn-bg:#fdf0da}
@media (prefers-color-scheme:dark){:root{--bg:#0c121a;--surface:#141c27;--line:#2a3747;--ink:#e8eef5;--muted:#a9b8c9;--brand:#8fb0ff;--fill:#2c63ee;--warn:#f2bd6b;--warn-bg:#352812}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:1.0625rem/1.55 system-ui,"Segoe UI",Roboto,sans-serif}
main{max-width:42rem;margin:0 auto;padding:2.5rem 1.25rem 3rem}
img{display:block;height:2rem;width:auto}
h1{font-size:clamp(1.6rem,5vw,2.1rem);line-height:1.2;margin:2rem 0 .75rem;text-wrap:balance}
h2{font-size:1.2rem;margin:2.25rem 0 .75rem}
p{margin:.75rem 0}
a{color:var(--brand)}
.warn{background:var(--warn-bg);color:var(--warn);border-radius:.75rem;padding:.9rem 1.1rem}
.files{list-style:none;margin:0;padding:0;background:var(--surface);border:1px solid var(--line);border-radius:.75rem}
.files li{display:flex;gap:1rem;align-items:center;justify-content:space-between;padding:.8rem 1.1rem}
.files li+li{border-top:1px solid var(--line)}
.files span{flex:1;min-width:0}
.files small{display:block;color:var(--muted);font-size:.95rem}
.get{background:var(--fill);color:#fff;text-decoration:none;font-weight:600;border-radius:.6rem;padding:.65rem 1.1rem;min-height:2.75rem}
.get:focus-visible,a:focus-visible{outline:3px solid var(--brand);outline-offset:3px}
li{margin:.4rem 0}.files li{margin:0}
ol{padding-left:1.4rem}
footer{color:var(--muted);margin-top:2.5rem;font-size:.95rem}
</style>
</head>
<body>
<main>
<picture><source srcset="${DARK}" media="(prefers-color-scheme:dark)"><img src="${LIGHT}" alt="PharmaSpot" width="206" height="32"></picture>
<h1>Download PharmaSpot ${version}</h1>
<p class="warn"><strong>Do you use 1.5.3 or older? Please update.</strong> Those versions have security holes, and their stock counts can be wrong.</p>
<h2>1. Save your data first</h2>
<p>In PharmaSpot, choose <strong>File</strong>, then <strong>Backup</strong>. In versions before 1.5, that menu does nothing. There, close PharmaSpot and copy its data folder to a USB stick. On Windows, press <strong>Windows + R</strong> and type <strong>%APPDATA%</strong> to find the folder <strong>PharmaSpot</strong>.</p>
<h2>2. Install the new version</h2>
<ul class="files">
${ROWS.filter(([kind]) => files[kind])
	.map(
		([kind, name, help]) =>
			`<li><span><strong>${name}</strong><small>${help}</small></span><a class="get" href="${files[kind]}" aria-label="Download for ${name}">Download</a></li>`
	)
	.join('\n')}
</ul>
<p>Windows or your Mac may warn you, because the app is not signed with a paid certificate. Download it only from this page or from <a href="${RELEASES}">GitHub</a>.</p>
<p>If you use several computers, update all of them at the same time.</p>
<h2>3. After the update</h2>
<ol>
<li>Log in again. If your password is still “admin” or is empty, you must choose a new one.</li>
<li>Count your stock and correct it. Older versions often did not reduce the stock after a sale.</li>
</ol>
<footer><a href="${RELEASES}/tag/v${version}">What is new in ${version}</a></footer>
</main>
</body>
</html>
`;
