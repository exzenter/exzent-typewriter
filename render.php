<?php
/**
 * Server-side render for Exzent Typewriter block.
 * Outputs full static text in DOM for SEO.
 * JS progressively enhances from this state.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block content (empty for dynamic blocks).
 * @var WP_Block $block      Block instance.
 */

defined('ABSPATH') || exit;

$tag         = in_array($attributes['tag'], ['p', 'span', 'div', 'h2', 'h3'], true) ? $attributes['tag'] : 'p';
$static_text = esc_html($attributes['staticText']);
$prefix      = esc_html($attributes['prefix']);
$words       = array_map('esc_html', $attributes['words']);
$first_word  = $words[0] ?? '';

// Justify → text-align mapping
$justify_map = ['left' => 'left', 'center' => 'center', 'right' => 'right'];
$justify     = $attributes['justifyContent'] ?? 'center';
$text_align  = $justify_map[$justify] ?? 'center';

// Vertical align via align-self (works when block is inside a flex/grid parent)
$vertical_align = esc_attr($attributes['verticalAlign'] ?? 'center');

// Merge custom inline styles into the wrapper attributes
// so they don't conflict with styles from get_block_wrapper_attributes().
$custom_styles = "text-align:{$text_align};align-self:{$vertical_align};";

// JSON config for JS — only what's needed at runtime
$config = wp_json_encode([
    'words'        => $attributes['words'],
    'prefix'       => $attributes['prefix'],
    'typeSpeed'    => $attributes['typeSpeed'],
    'deleteSpeed'  => $attributes['deleteSpeed'],
    'pauseBetween' => $attributes['pauseBetween'],
    'humanize'     => $attributes['humanize'],
    'cursorChar'   => $attributes['cursorChar'],
    'showCursor'   => $attributes['showCursor'],
    'startDelay'   => $attributes['startDelay'],
], JSON_HEX_TAG | JSON_HEX_AMP);

// Hidden span with all words for SEO (screen readers + crawlers)
$sr_words = implode(', ', $words);

// Build cursor HTML if enabled (rendered server-side to prevent repaint)
$cursor_html = '';
if ($attributes['showCursor']) {
    $cursor_html = sprintf(
        '<span class="exzent-typewriter__cursor" aria-hidden="true">%s</span>',
        esc_html($attributes['cursorChar'])
    );
}

// get_block_wrapper_attributes() merges native support styles (color, typography, spacing).
// We pass our custom styles via the 'style' key so everything ends up in one style attribute.
$wrapper_attrs = get_block_wrapper_attributes([
    'class' => 'exzent-typewriter',
    'style' => $custom_styles,
]);

printf(
    '<div %1$s data-typewriter-config=\'%2$s\'>
        <%3$s class="exzent-typewriter__static">%4$s</%3$s>
        <%3$s class="exzent-typewriter__dynamic">
            <span class="exzent-typewriter__prefix">%5$s</span><span class="exzent-typewriter__text">%6$s</span>%7$s
        </%3$s>
        <span class="screen-reader-text">%8$s</span>
    </div>',
    $wrapper_attrs,
    esc_attr($config),
    $tag,
    $static_text,
    $prefix,
    $first_word,
    $cursor_html,
    esc_html($sr_words)
);
