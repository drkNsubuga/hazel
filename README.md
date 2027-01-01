# PharmaSpot update server

Answers `download.pharmaspot.patternsdigital.com` for [PharmaSpot](https://github.com/drkNsubuga/PharmaSpot) 1.x. Newer versions (1.6.0 and later) ask GitHub directly and do not need it.

| Address | Answer |
|---|---|
| `/` | A page with the newest 1.x and how to update |
| `/download` | The Windows installer on Windows, otherwise the page |
| `/download/win32`, `msi`, `mac`, `deb`, `rpm` | That installer on GitHub |
| `/update/<system>/<version>/latest*.yml` | The answer to **Check for updates** in 1.4.0 to 1.5.3 |

## Why the update answer looks odd

Versions 1.4.0 to 1.5.3 crash when they hear about a newer version, and the shop sees nothing. The only message that works is "You are using the latest version: …", which shows the version the server sent. So [the notice](lib/notice.js) is written there. It may contain only letters, digits, dots and hyphens.

## No access token

The releases are public, so no token is needed. GitHub is asked at most every 15 minutes. If it refuses or is slow, the last known release is offered. Version 2 is never offered here, because it is another program.

## Work on it

Node.js 24 or newer. There is nothing to install.

```sh
npm test
npm start
```

Publish with the Vercel tool. The project is `update-center`. Try a copy first:

```sh
vercel deploy
vercel deploy --prod
```

Everything in `public` can be downloaded from the site. Nothing else can.

This began as a fork of [Hazel](https://github.com/vercel/hazel) (MIT).
