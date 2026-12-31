<p align="right"><a href="README.ja.md">日本語</a> | <strong>English</strong></p>

# WS WP Profile Display Block

[![Try in WordPress Playground](https://img.shields.io/badge/Try%20in-WordPress%20Playground-3858e9?logo=wordpress)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/web-soudan/ws-wp-profile-display-block/main/blueprint.json)

Opens a demo page with the latest release installed, right in your browser — no setup needed.

A WordPress block that displays a [WordPress.org](https://profiles.wordpress.org/) profile — avatar, name, member-since date, and badges — as a native block on your site, rendered with real HTML/CSS instead of a static image.

This is a companion project to [CardPress](https://github.com/web-soudan/wp-profiles-card) (a fork of [donini/wp-profiles-card](https://github.com/donini/wp-profiles-card)), which renders the same profile data as an SVG image for embedding elsewhere (e.g. GitHub READMEs). This plugin renders the *same kind of card* natively inside WordPress, so it follows your theme, supports light/dark mode, and stays accessible and responsive.

## Features

- **Server-rendered dynamic block** — no build step required on your site; the card is generated from live WordPress.org data.
- **Cached, resilient fetching** — profile data is cached (6 hours by default) and falls back to the last known-good copy if WordPress.org is briefly unavailable, so the card never disappears from your page.
- **63 badge colors + 10 custom icons** — badge colors and icons are ported from CardPress's current rendering so the card matches what you'd see on profiles.wordpress.org.
- **Standard block supports** — color, typography, spacing, border & shadow, and alignment are all editable from the block's own **Styles** panel; no custom color pickers.
- **Three style variations** — `Default` (avatar left, info right, card background + shadow), `Stacked` (avatar on top, centered), and `Minimal` (no card background/shadow).
- **Accessible & safe by default** — proper alt text, `aria-hidden` decorative icons, escaped output, and a Gravatar-only allowlist for avatar URLs.

## Requirements

- WordPress 6.5+
- PHP 7.4+

## Installation

1. Copy this plugin into `wp-content/plugins/`.
2. Activate **WS WP Profile Display Block** from the Plugins screen.
3. In the block editor, insert the **WordPress.org プロフィールカード** block (search for "WordPress.org").
4. Enter a WordPress.org username (the one from `https://profiles.wordpress.org/<username>/`).

## Block settings

| Setting | Description | Default |
|---|---|---|
| WordPress.org username | The profile to display | *(empty)* |
| Show header | Avatar, name, username, member-since | On |
| Show avatar | | On |
| Show member-since date | | On |
| Show badges | | On |
| Badge display | `Icon + label` or `Icon only` | Icon + label |
| Link to profile | Wrap the card in a link to the WordPress.org profile | On |
| Open in new tab | | Off |

Border radius, shadow, colors, typography, spacing, and alignment are controlled from the standard block **Styles** panel (not listed above), and can be reset to the block's defaults at any time.

## Development

```bash
npm install
composer install
npm run build      # build the block (src/profile-card → build/profile-card)
npx wp-env start    # local development site (requires Docker) at http://localhost:8888 (admin / password)
```

- `composer run phpcs` / `composer run phpcbf` — WordPress Coding Standards
- `vendor/bin/phpunit --testsuite unit` — unit tests (no WordPress required)
- `npm run test:integration` — integration tests. These run on WordPress Playground, so Docker is not needed. Pass PHPUnit arguments after `--` (e.g. `npm run test:integration -- --filter test_get_profile`). The latest WordPress is used by default; set `WP_VERSION=7.1.5` or similar to choose another
- `npm run test:e2e` — Playwright e2e tests. A disposable WordPress Playground site is started and stopped automatically, so neither Docker nor `wp-env start` is needed. Run `npx playwright install chromium` once beforehand. The default port is 9400; change it with `PLAYGROUND_PORT`. To test a site that is already running, set `WP_BASE_URL`

Local tests run on SQLite. The integration tests also run on MySQL in CI. WordPress Playground requires Node.js 24.18 or later.

See [`docs/spec.md`](docs/spec.md) (Japanese) for the full specification, including the scraping selectors, caching strategy, and the full badge color table.

## Changelog

### 0.1.4

- CI: Test against the latest WordPress version fetched from the WordPress.org API.

### 0.1.3

- [ Dev Environment ] Updated the development dependency PHP_CodeSniffer to 3.13.6 to fix an OS command injection vulnerability (CVE-2026-67434) (no changes to plugin features or appearance)

### 0.1.2

- [ Dev Environment ] Updated the development packages and the Node.js version used for CI and release builds (no changes to plugin features or appearance)

### 0.1.1

- [ Design Bug Fix ] Fixed badge names staying visible instead of being hidden from sighted users when Badge display is set to "Icon only", on sites that don't load WordPress core's default block styles
- [ Security Fix ] Added validation to discard invalid characters from badge slugs before use

## Credits

- Badge colors and the 10 custom badge icons are ported from [wp-profiles-card](https://github.com/web-soudan/wp-profiles-card) / [donini/wp-profiles-card](https://github.com/donini/wp-profiles-card).
- Not affiliated with or endorsed by WordPress.org or Automattic.

## License

GPL-2.0-or-later
