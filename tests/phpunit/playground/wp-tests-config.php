<?php
/**
 * WordPress Playground で Integration テストを動かすための設定。
 *
 * Playground は SQLite を使うため DB_* の値は接続に使われないが、
 * WordPress のテストライブラリが定義を要求するので仮の値を入れておく。
 *
 * @package WS_WP_Profile_Display_Block
 */

define( 'ABSPATH', '/wordpress/' );

define( 'DB_NAME', 'wordpress' );
define( 'DB_USER', 'unused' );
define( 'DB_PASSWORD', 'unused' );
define( 'DB_HOST', 'localhost' );
define( 'DB_CHARSET', 'utf8mb4' );
define( 'DB_COLLATE', '' );

$table_prefix = 'wp_';

define( 'WP_DEBUG', true );
define( 'WP_TESTS_DOMAIN', 'example.org' );
define( 'WP_TESTS_EMAIL', 'admin@example.org' );
define( 'WP_TESTS_TITLE', 'Test Blog' );
define( 'WP_PHP_BINARY', 'php' );
