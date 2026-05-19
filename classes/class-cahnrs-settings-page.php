<?php namespace CAHNRS\Plugin\Gutenberg;

class CAHNRS_Settings {
    private $option_name = 'cahnrs_expire_posts';

    public function __construct() {
        add_action('admin_menu', [$this, 'add_admin_menu']);
        add_action('admin_init', [$this, 'register_settings']);
    }

    public function add_admin_menu() {
        add_options_page(
            'CAHNRS Settings', 
            'CAHNRS Settings', 
            'manage_options', 
            'cahnrs-settings', 
            [$this, 'settings_page']
        );
    }

    public function register_settings() {
        register_setting('cahnrs_settings_group', $this->option_name);

        add_settings_section(
            'cahnrs_settings_section', 
            'Expire Posts Settings', 
            [$this, 'settings_section_callback'], 
            'cahnrs-settings'
        );

        add_settings_field(
            $this->option_name, 
            'Enable Expire Posts', 
            [$this, 'settings_field_callback'], 
            'cahnrs-settings', 
            'cahnrs_settings_section'
        );
    }

    public function settings_section_callback() {
        echo '<p>Settings for the Expire Posts feature.</p>';
    }

    public function settings_field_callback() {
        $option = get_option($this->option_name);
        echo '<input type="checkbox" name="' . $this->option_name . '" value="1"' . checked(1, $option, false) . ' />';
    }

    public function settings_page() {
        ?>
        <div class="wrap">
            <h1>CAHNRS Settings</h1>
            <form action="options.php" method="post">
                <?php
                settings_fields('cahnrs_settings_group');
                do_settings_sections('cahnrs-settings');
                submit_button();
                ?>
            </form>
        </div>
        <?php
    }
}

new CAHNRS_Settings();

