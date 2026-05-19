import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';

registerBlockType('wsu-cahnrs/menu', {
    title: __('WSU Dropdown Menu', 'wsu-dropdown-menu'),
    icon: 'menu',
    category: 'common',
    attributes: {
        selectedMenu: {
            type: 'string',
            default: '',
        },
        menuMarkup: {
            type: 'string',
            default: '',
        },
        darkMode: {
            type: 'boolean',
            default: false,
        },
        loadExpanded: {
            type: 'boolean',
            default: false,
        },
        className: {
            type: 'string',
            default: '',
        },
    },
    edit: ({ attributes, setAttributes }) => {
        const { selectedMenu, menuMarkup, darkMode, loadExpanded, className = '' } = attributes;
        const [menus, setMenus] = useState([]);
        const blockProps = useBlockProps({
            className,
        });

        useEffect(() => {
            apiFetch({ path: '/wp/v2/menus' }).then((menus) => {
                const menuOptions = [{ id: '', name: __('Select Menu', 'cahnrs-dropdown-menu') }, ...menus];
                setMenus(menuOptions);
            });
        }, []);

        useEffect(() => {
            if (selectedMenu) {
                apiFetch({ path: `/wp/v2/menus/${selectedMenu}/items` }).then((items) => {
                    const menuMarkup = renderMenuItems(items);
                    setAttributes({ menuMarkup });
                });
            }
        }, [selectedMenu]);

        const renderMenuItems = (items) => {
            return (
                `<ul>` +
                items.map((item) => (
                    `<li key=${item.id}>
                        <a href=${item.url}>${item.title.rendered || item.title}</a>
                        ${item.children ? renderMenuItems(item.children) : ''}
                    </li>`
                )).join('') +
                `</ul>`
            );
        };

        const onMenuChange = (value) => {
            setAttributes({ selectedMenu: value });
            if (value) {
                apiFetch({ path: `/wp/v2/menus/${value}/items` }).then((items) => {
                    const menuMarkup = renderMenuItems(items);
                    setAttributes({ menuMarkup });
                });
            } else {
                setAttributes({ menuMarkup: '' });
            }
        };

        const onToggleDarkMode = () => {
            const baseClasses = className
                .replace('wsu-color-scheme--dark', '')
                .trim();
            const newClassName = darkMode
                ? baseClasses
                : `${baseClasses} wsu-color-scheme--dark`.trim();
            setAttributes({ darkMode: !darkMode, className: newClassName });
        };

        const onToggleLoadExpanded = () => {
            setAttributes({ loadExpanded: !loadExpanded });
        };

        return (
            <>
                <InspectorControls>
                    <PanelBody title={__('Menu Settings', 'cahnrs-dropdown-menu')}>
                        <SelectControl
                            label={__('Select a menu', 'cahnrs-dropdown-menu')}
                            value={selectedMenu}
                            options={menus.map((menu) => ({ label: menu.name, value: menu.id }))}
                            onChange={onMenuChange}
                        />
                        <ToggleControl
                            label={__('Enable Dark Mode', 'cahnrs-dropdown-menu')}
                            checked={darkMode}
                            onChange={onToggleDarkMode}
                        />
                        <ToggleControl
                            label={__('Have menu load expanded', 'cahnrs-dropdown-menu')}
                            checked={loadExpanded}
                            onChange={onToggleLoadExpanded}
                        />
                    </PanelBody>
                </InspectorControls>
                <div {...blockProps}>
                    {selectedMenu ? (
                        <div dangerouslySetInnerHTML={{ __html: menuMarkup }} />
                    ) : (
                        __('No menu selected', 'cahnrs-dropdown-menu')
                    )}
                </div>
            </>
        );
    },
    save: ({ attributes }) => {
        const { menuMarkup, className = '' } = attributes;
        const blockProps = useBlockProps.save({
            className,
        });
        return (
            <div {...blockProps} dangerouslySetInnerHTML={{ __html: menuMarkup }} />
        );
    },
});
