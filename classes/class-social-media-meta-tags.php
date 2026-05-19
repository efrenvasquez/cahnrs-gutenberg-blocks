<?php namespace CAHNRS\Plugin\Gutenberg;

class Social_Media_Custom_Meta_Tag {
    public function __construct() {
        add_action('wp_head', array($this, 'add_social_meta_tags'));
    }

    public function add_social_meta_tags() {
        if ( ! is_singular() ) {
            return;
        }

        $post_id = get_queried_object_id();
        $title   = esc_attr( wp_strip_all_tags( get_the_title( $post_id ) ) );
        $url     = esc_url( get_permalink( $post_id ) );
        $image   = esc_url( get_the_post_thumbnail_url( $post_id, 'large' ) );

        $raw_excerpt = get_post_field( 'post_excerpt', $post_id );

        if ( empty( $raw_excerpt ) ) {
            $raw_content = get_post_field( 'post_content', $post_id );
            $raw_content = wp_strip_all_tags( strip_shortcodes( $raw_content ) );
            $raw_excerpt = wp_trim_words( $raw_content, 30, '…' );
        }

        $description = esc_attr( $raw_excerpt );

        echo '<meta property="og:type" content="article">' . "\n";
        echo '<meta property="og:title" content="' . $title . '">' . "\n";
        echo '<meta property="og:description" content="' . $description . '">' . "\n";
        echo '<meta property="og:url" content="' . $url . '">' . "\n";

        if ( $image ) {
            echo '<meta property="og:image" content="' . $image . '">' . "\n";
        }

        echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
        echo '<meta name="twitter:title" content="' . $title . '">' . "\n";
        echo '<meta name="twitter:description" content="' . $description . '">' . "\n";

        if ( $image ) {
            echo '<meta name="twitter:image" content="' . $image . '">' . "\n";
        }

        echo '<meta name="twitter:domain" content="news.cahnrs.wsu.edu">' . "\n";
    }
}

new Social_Media_Custom_Meta_Tag();