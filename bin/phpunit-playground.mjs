/**
 * PHPUnit の Integration テストを WordPress Playground で実行する（Docker 不要）。
 *
 * 使い方: npm run test:integration
 *         npm run test:integration -- --filter test_get_profile
 *
 * WordPress のバージョンは WP_VERSION で指定でき、省略時は最新の安定版を使う。
 */

/* eslint-disable no-console -- ターミナルに進捗とエラーを表示するスクリプトのため。 */
import { spawnSync } from 'node:child_process';
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	renameSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pluginDir = dirname( dirname( fileURLToPath( import.meta.url ) ) );
const cacheDir = join( pluginDir, 'node_modules', '.cache', 'wp-tests' );
const pluginDirInPlayground =
	'/wordpress/wp-content/plugins/ws-wp-profile-display-block';

/**
 * URL の内容を取得する。
 *
 * @param {string} url 取得先。
 * @return {Promise<Response>} 成功したレスポンス。
 */
async function fetchOrThrow( url ) {
	const response = await fetch( url );
	if ( ! response.ok ) {
		throw new Error(
			`${ url } を取得できませんでした（HTTP ${ response.status }）`
		);
	}
	return response;
}

/**
 * 最新の安定版 WordPress のバージョンを調べる。
 *
 * @return {Promise<string>} バージョン番号（例: 7.2）。
 */
async function fetchLatestWpVersion() {
	const response = await fetchOrThrow(
		'https://api.wordpress.org/core/version-check/1.7/'
	);
	const { offers } = await response.json();
	return offers[ 0 ].version;
}

/**
 * WordPress 本体と同じバージョンのテストライブラリを用意する。
 *
 * @param {string} wpVersion WordPress のバージョン。
 * @return {Promise<string>} テストライブラリのディレクトリ。
 */
async function prepareTestLibrary( wpVersion ) {
	const libraryDir = join( cacheDir, wpVersion );
	if ( existsSync( libraryDir ) ) {
		return libraryDir;
	}

	// wordpress-develop のタグは、7.2 のようなメジャー版でも 7.2.0 と 3 桁になる.
	const tag =
		wpVersion.split( '.' ).length === 2 ? `${ wpVersion }.0` : wpVersion;
	console.log(
		`WordPress ${ wpVersion } のテストライブラリをダウンロードしています...`
	);
	const response = await fetchOrThrow(
		`https://github.com/WordPress/wordpress-develop/archive/refs/tags/${ tag }.tar.gz`
	);

	// 途中で失敗した不完全なファイルをキャッシュに残さないよう、一時フォルダで展開してから移動する.
	mkdirSync( cacheDir, { recursive: true } );
	const workDir = mkdtempSync( join( cacheDir, 'tmp-' ) );
	try {
		const archive = join( workDir, 'wordpress-develop.tar.gz' );
		writeFileSync( archive, Buffer.from( await response.arrayBuffer() ) );

		const testsDir = `wordpress-develop-${ tag }/tests/phpunit`;
		const { status } = spawnSync(
			'tar',
			[
				'-xzf',
				archive,
				'-C',
				workDir,
				`${ testsDir }/includes`,
				`${ testsDir }/data`,
			],
			{ stdio: 'inherit' }
		);
		if ( status !== 0 ) {
			throw new Error( 'テストライブラリを展開できませんでした' );
		}
		renameSync( join( workDir, testsDir ), libraryDir );
	} finally {
		rmSync( workDir, { recursive: true, force: true } );
	}
	return libraryDir;
}

// PHPUnit 本体は Composer で入れるため、無ければ先に案内する.
if ( ! existsSync( join( pluginDir, 'vendor', 'autoload.php' ) ) ) {
	console.error(
		'vendor/ がありません。先に composer install を実行してください。'
	);
	process.exit( 1 );
}

const wpVersion = process.env.WP_VERSION || ( await fetchLatestWpVersion() );
const libraryDir = await prepareTestLibrary( wpVersion );

// プラグインとテストライブラリを Playground に割り当てて、PHPUnit を起動する.
const { status } = spawnSync(
	'npx',
	[
		'wp-playground-cli',
		'php',
		'--php=8.3',
		`--wp=${ wpVersion }`,
		'--mount-dir',
		pluginDir,
		pluginDirInPlayground,
		'--mount-dir',
		libraryDir,
		'/wp-tests',
		'--',
		`${ pluginDirInPlayground }/tests/phpunit/playground/run.php`,
		...process.argv.slice( 2 ),
	],
	{ cwd: pluginDir, stdio: 'inherit' }
);

process.exit( status ?? 1 );
