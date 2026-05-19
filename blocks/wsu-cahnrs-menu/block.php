<?php namespace CAHNRS\Plugin\Gutenberg;

class Block_CAHNRS_Menu extends \WSUWP\Plugin\Gutenberg\Block {

	protected static $block_name    = 'wsu-cahnrs/menu';

	protected static $default_attrs = array(
		'className'   			=> 'wsu-navigation-vertical wsu-vertical-menu',
		'nameAndTitle' 			=> '',
		'selectedMenu'          => '',
		'loadExpanded'          => false
	);

	public static function render( $attrs, $content = '' ) {
		$selected_menu = ! empty( $attrs['selectedMenu'] ) ? $attrs['selectedMenu'] : '';

		if ( empty( $selected_menu ) ) {
			return '<p>' . __( 'No menu selected', 'cahnrs-dropdown-menu' ) . '</p>';
		}

		// Initialize the walker
		$walker = new \WSUWP\Theme\WDS\Walker_Nav_Menu_Collapse();

		// Get the menu markup
		$menu = wp_nav_menu( array(
			'menu'           => $selected_menu,
			'menu_class'     => 'wsu-menu-collapse wsu-menu-collapse--style-vertical',
			'container'      => 'wsu-navigation-vertical__menu-wrapper',
			'walker'         => $walker,
			'menu_id'        => 'wsu-site-menu',
			'depth'          => 3,
			'action_prefix'  => 'wsu-menu-action',
			'echo'           => false,
		) );

		$cahnrs_gutenberg_plugin_version = CAHNRSGutenbergPlugin::get('version');
		
		if ( empty( $attrs['loadExpanded'] ) ) {
			wp_enqueue_script(
				'cahnrs-menu-script',
				_get_cahnrs_gutenberg_plugin_url() . '/assets/js/cahnrs-menu-script.js',
				array(),
				$cahnrs_gutenberg_plugin_version
			);
		}

		ob_start();

		include __DIR__ . '/template.php';

		return ob_get_clean();
	}
}
