<?php namespace CAHNRS\Plugin\Gutenberg;

class CAHNRS_Gutenberg_Functions {
    public static function init(){
        add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'cahnrs_enqueue_block_editor_assets' ) );
        add_action( 'wp_enqueue_scripts', array( __CLASS__, 'cahnrs_gutenberg_blocks_public_styles' ), 5 );
        //add_action( 'admin_menu', array( __CLASS__, 'cahnrs_edit_css_super_admin'), 11 );
        add_action('admin_enqueue_scripts', array( __CLASS__, 'cahnrs_gutenberg_blocks_admin_styles'), 10 );

        add_action( 'rest_api_init', function () {
            register_rest_route( 'wp/v2', '/menus', array(
                'methods' => 'GET',
                'callback' => function() {
                    $menus = wp_get_nav_menus();
                    $data = [];
                    foreach ( $menus as $menu ) {
                        $data[] = [
                            'id' => $menu->term_id,
                            'name' => $menu->name,
                        ];
                    }
                    return rest_ensure_response( $data );
                },
            ) );
        
            register_rest_route( 'wp/v2', '/menus/(?P<id>\d+)/items', array(
                'methods' => 'GET',
                'callback' => function( $data ) {
                    $menu_items = wp_get_nav_menu_items( $data['id'] );
                    $menu_tree = [];
                    $menu_by_id = [];
        
                    // Prepare menu tree and lookup table by ID
                    foreach ( $menu_items as $item ) {
                        $item->children = [];
                        $menu_by_id[ $item->ID ] = $item;
        
                        if ( empty( $item->menu_item_parent ) ) {
                            $menu_tree[] = $item;
                        } else {
                            $menu_by_id[ $item->menu_item_parent ]->children[] = $item;
                        }
                    }
        
                    return rest_ensure_response( $menu_tree );
                },
            ) );
        } );
        
    }

    public static function cahnrs_enqueue_block_editor_assets() {
        $cahnrs_gutenberg_plugin_version = CAHNRSGutenbergPlugin::get('version');
        $style_path = '/assets/dist/styles/styles.min.css';
        $asset_path = CAHNRSGutenbergPlugin::get('dir') . 'assets/dist/js/cahnrs-gutenberg-blocks.asset.php';

        wp_enqueue_style(
            'cahnrs-parent-styles',
            get_stylesheet_directory_uri() . '/style.min.css',
            [],
            $cahnrs_gutenberg_plugin_version
        );

        wp_enqueue_style(
            'cahnrs-gutenberg-blocks-styles',
            _get_cahnrs_gutenberg_plugin_url() . $style_path,
            [],
            $cahnrs_gutenberg_plugin_version
        );

        if ( ! file_exists( $asset_path ) ) {
            error_log( 'Missing asset file: ' . $asset_path );
            return;
        }

        $asset_file = include $asset_path;

        wp_enqueue_script(
            'cahnrs-gutenberg-blocks',
            _get_cahnrs_gutenberg_plugin_url() . '/assets/dist/js/cahnrs-gutenberg-blocks.js',
            $asset_file['dependencies'],
            $asset_file['version'],
            true
        );

        wp_localize_script(
            'cahnrs-gutenberg-blocks',
            'cahnrsSettings',
            [ 'expirePostsEnabled' => get_option( 'cahnrs_expire_posts' ) ]
        );

        error_log( 'ASSET EXISTS: ' . ( file_exists( $asset_path ) ? 'yes' : 'no' ) );
error_log( 'JS EXISTS: ' . ( file_exists( CAHNRSGutenbergPlugin::get('dir') . 'assets/dist/js/cahnrs-gutenberg-blocks.js' ) ? 'yes' : 'no' ) );

if ( file_exists( $asset_path ) ) {
    $asset_file = include $asset_path;
    error_log( 'ASSET FILE: ' . print_r( $asset_file, true ) );
}
    }

    public static function cahnrs_gutenberg_blocks_public_styles(){
        $cahnrs_gutenberg_plugin_version = CAHNRSGutenbergPlugin::get('version');
        $style_path = '/assets/dist/styles/styles.min.css';

        wp_enqueue_style( 'cahnrs-gutenberg-blocks-styles', _get_cahnrs_gutenberg_plugin_url() . $style_path, [], $cahnrs_gutenberg_plugin_version);

        wp_enqueue_script( 'cahnrs-toc-js', _get_cahnrs_gutenberg_plugin_url() . '/assets/js/cahnrs-toc-script.js', array( 'jquery' ), null, true );

    }

    public static function cahnrs_gutenberg_blocks_admin_styles(){
        $cahnrs_gutenberg_plugin_version = CAHNRSGutenbergPlugin::get('version');
        $style_path = '/assets/dist/styles/admin-styles.css';

        wp_enqueue_style( 'cahnrs-gutenberg-admin-styles', _get_cahnrs_gutenberg_plugin_url() . $style_path, [], $cahnrs_gutenberg_plugin_version);
    }

    // public static function cahnrs_edit_css_super_admin() {
    //     if(! is_super_admin()) {
    //         remove_submenu_page( 'themes.php', 'editcss' );
    //     }
    // }

}

CAHNRS_Gutenberg_Functions::init();

?>