<?php namespace CAHNRS\Plugin\Gutenberg;

class CAHNRS_Post_Expiration {
    
    public function __construct() {
        add_action('init', array($this, 'register_meta'));
        add_action('wp', array($this, 'schedule_expiration_check'));
        add_action('cahnrs_check_expired_posts_event', array($this, 'check_expired_posts'));
        register_deactivation_hook(__FILE__, array($this, 'clear_scheduled_expiration_check'));
    }

    public function register_meta() {
        $post_types = ['post', 'page', 'article', 'tribe_events'];
    
        foreach ($post_types as $post_type) {
            register_post_meta($post_type, '_expiration_date', array(
                'type'         => 'string',
                'single'       => true,
                'show_in_rest' => true,
                'auth_callback' => function() {
                    return current_user_can('edit_posts');
                }
            ));
        }
    }

    public function schedule_expiration_check() {
        if (!wp_next_scheduled('cahnrs_check_expired_posts_event')) {
            wp_schedule_event(time(), 'hourly', 'cahnrs_check_expired_posts_event');
        }
    }

    public function check_expired_posts() {
        $current_time = current_time('timestamp');
        $current_time_mysql = date('Y-m-d H:i:s', $current_time);
        
        $args = array(
            'post_type' => 'any',
            'post_status' => 'publish',
            'meta_query' => array(
                array(
                    'key' => '_expiration_date',
                    'compare' => 'EXISTS',
                ),
            ),
        );
    
        $posts_with_expiration = get_posts($args);
    
        foreach ($posts_with_expiration as $post) {
            $expiration_date = get_post_meta($post->ID, '_expiration_date', true);
    
            if ($expiration_date && strtotime($expiration_date) < $current_time) {
                // Update the post to draft status
                wp_update_post(array(
                    'ID' => $post->ID,
                    'post_status' => 'draft'
                ));
    
                delete_post_meta($post->ID, '_expiration_date');                
            }
        }
    }
    

    public function clear_scheduled_expiration_check() {
        $timestamp = wp_next_scheduled('cahnrs_check_expired_posts_event');
        wp_unschedule_event($timestamp, 'cahnrs_check_expired_posts_event');
    }
}

new CAHNRS_Post_Expiration();
