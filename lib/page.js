import { RELEASES } from './release.js';
import { DARK, ICON, LIGHT } from './logo.js';

const ROWS = [
	['exe', 'Windows', 'Windows 10 or 11, 64-bit'],
	['dmg', 'macOS', 'Apple silicon (M1 or later)'],
	['deb', 'Ubuntu, Debian, Mint', 'DEB package, 64-bit'],
	['rpm', 'Fedora, openSUSE', 'RPM package, 64-bit']
];

/** The download page. Everything on it comes from the server, so it works without scripts. */
export const page = ({ version, files }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Download PharmaSpot ${version}</title>
<meta name="description" content="Download PharmaSpot ${version}, point of sale software for pharmacies on Windows, macOS and Linux, with upgrade instructions for version 1.5.3 and earlier.">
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
h3{font-size:1.05rem;margin:1.5rem 0 .5rem}
.lead{color:var(--muted);margin-top:0}
.warn{background:var(--warn-bg);border-radius:.75rem;padding:1rem 1.1rem;margin:1.5rem 0}
.warn strong{display:block;color:var(--warn)}
code{font:.92em ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
.files{list-style:none;margin:0;padding:0;background:var(--surface);border:1px solid var(--line);border-radius:.75rem}
.files li{display:flex;gap:1rem;align-items:center;justify-content:space-between;padding:.8rem 1.1rem}
.files li+li{border-top:1px solid var(--line)}
.files span{flex:1;min-width:0}
.files small{display:block;color:var(--muted);font-size:.95rem}
.get{background:var(--fill);color:#fff;text-decoration:none;font-weight:600;border-radius:.6rem;padding:.65rem 1.1rem;min-height:2.75rem}
.get:focus-visible,a:focus-visible{outline:3px solid var(--brand);outline-offset:3px}
li{margin:.4rem 0}.files li{margin:0}
ol,ul{padding-left:1.4rem}
footer{color:var(--muted);margin-top:2.5rem;font-size:.95rem}
</style>
</head>
<body>
<main>
<picture><source srcset="${DARK}" media="(prefers-color-scheme:dark)"><img src="${LIGHT}" alt="PharmaSpot" width="206" height="32"></picture>
<h1>Download PharmaSpot ${version}</h1>
<p class="lead">Point of sale software for pharmacies.</p>
<p class="warn"><strong>Versions 1.5.3 and earlier are no longer supported</strong> They contain known security vulnerabilities and may show incorrect stock levels. If you use one of these versions, please upgrade as soon as possible.</p>
<p>Installing PharmaSpot for the first time? Go straight to <a href="#install">step 2</a>.</p>
<h2>1. Back up your data</h2>
<p><strong>Version 1.5 or later:</strong> choose <strong>File</strong>, then <strong>Backup</strong>, and keep the file in a safe place.</p>
<p><strong>Version 1.4 or earlier:</strong> the Backup menu does not work in these versions. Close PharmaSpot and copy its data folder to an external drive:</p>
<ul>
<li>Windows: <code>%APPDATA%\\PharmaSpot</code></li>
<li>macOS: <code>~/Library/Application Support/PharmaSpot</code></li>
<li>Linux: <code>~/.config/PharmaSpot</code></li>
</ul>
<p>To open the folder on Windows, press <strong>Windows + R</strong>, enter the path above and press <strong>Enter</strong>.</p>
<h3 id="from-1-3-2">Upgrading from version 1.3.2</h3>
<p>This version keeps its data in <code>%APPDATA%\\POS</code>, which later versions do not read. Before you install ${version}:</p>
<ol>
<li>Close PharmaSpot and copy the <code>POS</code> folder to an external drive.</li>
<li>In <code>%APPDATA%</code>, open the folder <code>PharmaSpot</code>, or create it if it does not exist.</li>
<li>Copy the folders <code>server</code> and <code>uploads</code> from <code>POS</code> into <code>PharmaSpot</code>.</li>
</ol>
<h2 id="install">2. Install version ${version}</h2>
<ul class="files">
${ROWS.filter(([kind]) => files[kind])
	.map(
		([kind, name, help]) =>
			`<li><span><strong>${name}</strong><small>${help}</small></span><a class="get" href="${files[kind]}" aria-label="Download for ${name}">Download</a></li>`
	)
	.join('\n')}
</ul>
<p>If you use PharmaSpot on several computers, upgrade all of them at the same time.</p>
<p>Windows or macOS may show a security warning, because the installers are not yet signed with a commercial certificate. Download PharmaSpot only from this page or from <a href="${RELEASES}">GitHub</a>.</p>
<h3 id="requirements">Unsupported systems</h3>
<p>Version ${version} does not run on Windows 7, 8 or 8.1, or on Macs with an Intel processor. No secure version of PharmaSpot is available for these systems. We recommend moving to a supported computer.</p>
<h2>3. Complete the upgrade</h2>
<ol>
<li>Sign in again. If your password is still “admin” or is empty, you will be asked to choose a new one.</li>
<li>Count your stock and correct the quantities. Earlier versions did not always reduce stock after a sale.</li>
</ol>
<footer><a href="${RELEASES}/tag/v${version}">Release notes for ${version}</a><br>PharmaSpot is developed by Patterns Digital Limited.</footer>
</main>
</body>
</html>
`;
