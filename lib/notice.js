// The answer to "Check for updates" in PharmaSpot 1.4.0 to 1.5.3.
//
// Those versions crash when they are told about a newer version, and then show
// nothing. The only window that works is "You are using the latest version: …",
// which shows the version it was given. So the notice is written there. It has
// to be a valid version (letters, digits, dots and hyphens) that is lower than
// the one installed; a pre-release of the installed version is.
//
// Keep it under 85 characters. Windows cuts longer lines, and the address is at the end.

import { compare } from './release.js';

const HOME = 'download.pharmaspot.patternsdigital.com';

export function notice(installed, latest) {
	const version = /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(installed) ? installed : '0.0.0';
	const shown =
		compare(version, latest) >= 0
			? version
			: `${version}-is-OLD-and-UNSAFE.--Get-${latest}-at--${HOME}`;
	return `version: '${shown}'\nfiles: []\n`;
}
