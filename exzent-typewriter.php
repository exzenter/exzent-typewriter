<?php
/**
 * Plugin Name: Exzent Typewriter
 * Description: Human-like typewriter animation for rotating text. Vanilla JS, no dependencies. SEO-friendly with preserved initial DOM state.
 * Version: 1.0.0
 * Plugin URI: https://exzent.de/plugins/
 * Author: EXZENT
 * Author URI: https://exzent.de
 * Text Domain: exzent-typewriter
 * Requires at least: 6.0
 * Requires PHP: 8.0
 */

defined('ABSPATH') || exit;

/**
 * Register the Gutenberg block via block.json.
 * WordPress handles asset loading, editor/frontend style separation,
 * and attribute definitions automatically.
 */
function exzent_typewriter_register_block(): void {
    register_block_type(__DIR__);
}
add_action('init', 'exzent_typewriter_register_block');
