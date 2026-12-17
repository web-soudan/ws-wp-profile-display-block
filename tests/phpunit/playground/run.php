<?php
/**
 * WordPress Playground の中で PHPUnit の Integration テストを実行する。
 *
 * bin/phpunit-playground.mjs から呼び出される。引数はそのまま PHPUnit に渡す。
 *
 * @package WS_WP_Profile_Display_Block
 */

putenv( 'WP_TESTS_DIR=/wp-tests' );

// Playground では別プロセスの PHP を起動できず、テストライブラリによる再インストールは失敗する。
// WordPress は Playground がインストール済みなので省略する.
putenv( 'WP_TESTS_SKIP_INSTALL=1' );

define( 'WP_TESTS_CONFIG_FILE_PATH', __DIR__ . '/wp-tests-config.php' );

// phpunit.xml.dist を読み込ませるため、プラグインのルートへ移動する.
chdir( dirname( __DIR__, 3 ) );

// 渡された引数を PHPUnit のコマンドライン引数として組み立てる.
$phpunit_arguments = array_merge(
	array( 'phpunit', '--testsuite', 'integration', '--bootstrap=tests/phpunit/bootstrap.php' ),
	array_slice( $_SERVER['argv'], 1 )
);

$_SERVER['argv'] = $phpunit_arguments;
$_SERVER['argc'] = count( $phpunit_arguments );

require 'vendor/autoload.php';

PHPUnit\TextUI\Command::main();
