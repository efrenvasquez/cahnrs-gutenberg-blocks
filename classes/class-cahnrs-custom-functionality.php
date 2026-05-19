<?php namespace CAHNRS\Plugin\Gutenberg;

class CAHNRS_Custom_Functionality {

	public function __construct() {
		add_filter( 'wsu_wds_template_option', [ $this, 'filter_publish_date' ], 10, 3 );
		add_filter( 'wp_footer', [ $this, 'output_back_to_top_button' ], 100 );
	}

	public static function has_auto_toc_block_with_back_to_top() {
		if ( ! is_singular() ) {
			return false;
		}

		$post = get_queried_object();

		if ( ! $post || empty( $post->post_content ) ) {
			return false;
		}

		$blocks = parse_blocks( $post->post_content );

		$has_enabled = false;

		$walk = function( $blocks ) use ( &$walk, &$has_enabled ) {
			foreach ( $blocks as $block ) {
				if ( ! empty( $block['blockName'] ) && 'cahnrs/auto-toc' === $block['blockName'] ) {
					$include_back_to_top = true;

					if ( isset( $block['attrs']['includeBackToTop'] ) ) {
						$include_back_to_top = ! empty( $block['attrs']['includeBackToTop'] );
					}

					if ( $include_back_to_top ) {
						$has_enabled = true;
						return;
					}
				}

				if ( ! empty( $block['innerBlocks'] ) ) {
					$walk( $block['innerBlocks'] );
					if ( $has_enabled ) {
						return;
					}
				}
			}
		};

		$walk( $blocks );

		return $has_enabled;
	}

	public function filter_publish_date( $value, $option, $context ) {

		if ( 'show_publish_date' !== $option || 'single' !== $context ) {
			return $value;
		}

		if ( is_admin() || ! is_singular() ) {
			return $value;
		}

		$wsuwp = get_option( 'wsuwp' );
		if ( ! is_array( $wsuwp ) ) {
			return $value;
		}

		$setting = $wsuwp['template_post']['displayPublishDateBefore'] ?? null;

		if ( $setting === null ) {
			return $value;
		}

		return ( $setting === 'show' );
	}

	public function output_back_to_top_button() {
		if ( ! self::has_auto_toc_block_with_back_to_top() ) {
			return;
		}

		$label = __( 'Back to top', 'cahnrs-woocommerce' );

		echo '
		<div id="cahnrs-back-to-top" class="cahnrs-back-to-top" hidden aria-hidden="true">
			<a id="cahnrs-back-to-top-btn" class="cahnrs-back-to-top__btn" href="#wsu-content" aria-label="' . esc_attr( $label ) . '">
				<span class="cahnrs-back-to-top__icon" aria-hidden="true">↑</span>
				<span class="cahnrs-back-to-top__label">' . esc_html( $label ) . '</span>
			</a>
		</div>';
	}
}

new CAHNRS_Custom_Functionality();