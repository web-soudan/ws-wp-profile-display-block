import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// WP_BASE_URL を指定すると、Playground を起動せずにそのサイトをテストする.
const externalBaseUrl = process.env.WP_BASE_URL;
const playgroundPort = process.env.PLAYGROUND_PORT || '9400';
const baseURL = externalBaseUrl || `http://127.0.0.1:${ playgroundPort }`;

// @wordpress/e2e-test-utils-playwright は接続先を環境変数から読むため、baseURL と必ずそろえる.
process.env.WP_BASE_URL = baseURL;

// ログイン情報には接続先も保存されるため、接続先ごとにファイルを分ける。
// 共有すると、ポートを変えたときに以前の接続先へアクセスして失敗する.
process.env.STORAGE_STATE_PATH ||= path.join(
	__dirname,
	'artifacts/storage-states',
	`${ new URL( baseURL ).host.replace( ':', '-' ) }.json`
);

// wp-env の Playground ランタイムは管理者で自動ログインし、未ログインのテストが成立しなくなる。
// そのため CLI を直接起動する（--login を付けないこと）.
const playgroundCommand = [
	'npx wp-playground-cli server',
	'--php=8.3',
	`--port=${ playgroundPort }`,
	'--define-bool WP_DEBUG true',
	'--define-bool SCRIPT_DEBUG true',
	'--mount-dir . /wordpress/wp-content/plugins/ws-wp-profile-display-block',
	'--blueprint=tests/e2e/blueprint.json',
].join( ' ' );

const config = defineConfig( {
	testDir: './tests/e2e',
	fullyParallel: false,
	forbidOnly: !! process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: 1,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
	},
	// テストのたびに使い捨ての WordPress を起動し、終わったら破棄する.
	webServer: externalBaseUrl
		? undefined
		: {
				command: playgroundCommand,
				url: baseURL,
				timeout: 180_000,
				reuseExistingServer: false,
			},
	projects: [
		{
			name: 'setup',
			testMatch: /auth\.setup\.ts/,
		},
		{
			name: 'chromium',
			use: {
				...devices[ 'Desktop Chrome' ],
				storageState: 'tests/e2e/.auth/user.json',
			},
			dependencies: [ 'setup' ],
		},
	],
} );

export default config;
