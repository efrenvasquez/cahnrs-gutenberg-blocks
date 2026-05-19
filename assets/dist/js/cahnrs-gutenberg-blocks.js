/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./blocks/cahnrs-auto-toc/editor/block.js":
/*!************************************************!*\
  !*** ./blocks/cahnrs-auto-toc/editor/block.js ***!
  \************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_blocks__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_5__);






(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_1__.registerBlockType)('cahnrs/auto-toc', {
  title: 'CAHNRS Auto-TOC',
  icon: 'list-view',
  category: 'common',
  attributes: {
    title: {
      type: 'string',
      default: 'Table of Contents'
    },
    maxLevel: {
      type: 'number',
      default: 4
    },
    autoPopulateAnchors: {
      type: 'boolean',
      default: true
    },
    includeBackToTop: {
      type: 'boolean',
      default: true
    },
    className: {
      type: 'string',
      default: 'cahnrs-auto-toc'
    }
  },
  edit: props => {
    const {
      attributes,
      setAttributes
    } = props;
    const blockProps = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__.useBlockProps)({
      className: 'cahnrs-auto-toc__editor'
    });
    const {
      updateBlockAttributes
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.useDispatch)('core/block-editor');
    const {
      blocks,
      selectedId,
      selectedBlock
    } = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.useSelect)(select => {
      const be = select('core/block-editor');
      const sid = be.getSelectedBlockClientId?.();
      return {
        blocks: be.getBlocks(),
        selectedId: sid,
        selectedBlock: sid ? be.getBlock(sid) : null
      };
    }, []);
    const autoOwned = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useRef)(new Map());
    const userLocked = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useRef)(new Set());
    const rafId = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useRef)(0);
    const debounceId = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useRef)(0);
    const pendingById = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useRef)(new Map());
    const scheduleFlush = (delay = 180) => {
      if (debounceId.current) clearTimeout(debounceId.current);
      debounceId.current = setTimeout(() => {
        if (rafId.current) cancelAnimationFrame(rafId.current);
        rafId.current = requestAnimationFrame(() => {
          const entries = Array.from(pendingById.current.entries());
          pendingById.current.clear();
          for (const [clientId, anchor] of entries) {
            updateBlockAttributes(clientId, {
              anchor
            });
            autoOwned.current.set(clientId, anchor);
          }
        });
      }, delay);
    };
    const plainText = html => {
      if (!html) return '';
      try {
        const div = document.createElement('div');
        div.innerHTML = String(html);
        return (div.textContent || '').trim();
      } catch {
        return String(html).trim();
      }
    };
    const slugify = s => (s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, '').replace(/[^a-z0-9\s-]/gi, '').trim().replace(/\s+/g, '-');
    (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useEffect)(() => {
      if (!attributes.autoPopulateAnchors) return;
      if (!blocks?.length) return;
      const claimed = new Set();
      (function collect(bs) {
        bs.forEach(b => {
          if (b.name === 'core/heading') {
            const a = (b.attributes?.anchor || '').trim();
            if (a) claimed.add(a);
          }
          if (b.innerBlocks?.length) collect(b.innerBlocks);
        });
      })(blocks);
      const ensureUnique = base => {
        if (!base) return '';
        if (!claimed.has(base)) {
          claimed.add(base);
          return base;
        }
        let n = 2;
        while (claimed.has(`${base}-${n}`)) n++;
        const u = `${base}-${n}`;
        claimed.add(u);
        return u;
      };
      const queueUpdate = (clientId, next) => {
        const prev = pendingById.current.get(clientId);
        if (prev === next) return;
        pendingById.current.set(clientId, next);
      };
      (function walk(bs) {
        bs.forEach(b => {
          if (b.name !== 'core/heading') {
            if (b.innerBlocks?.length) walk(b.innerBlocks);
            return;
          }
          const text = plainText(b.attributes?.content || '');
          const currentAnchor = (b.attributes?.anchor || '').trim();
          const lastAuto = autoOwned.current.get(b.clientId);
          const isFallback = /^section(\-\d+)?$/.test(currentAnchor);
          if (lastAuto && currentAnchor && currentAnchor !== lastAuto) {
            autoOwned.current.delete(b.clientId);
            userLocked.current.add(b.clientId);
          }
          if (!currentAnchor && userLocked.current.has(b.clientId)) {
            userLocked.current.delete(b.clientId);
          }
          const locked = userLocked.current.has(b.clientId);
          const shouldManage = !locked && (!currentAnchor || lastAuto || isFallback);
          if (!shouldManage) {
            return;
          }
          if (!text) return;
          if (currentAnchor) claimed.delete(currentAnchor);
          const base = slugify(text);
          if (!base) return;
          const next = ensureUnique(base);
          if (next && next !== currentAnchor) {
            queueUpdate(b.clientId, next);
          }
        });
      })(blocks);
      if (pendingById.current.size) scheduleFlush(180);
    }, [blocks, selectedId, selectedBlock?.attributes?.content, attributes.autoPopulateAnchors]);
    const headings = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_5__.useMemo)(() => {
      const items = [];
      (function walk(bs) {
        bs.forEach(b => {
          if (b.name === 'core/heading') {
            const level = b.attributes?.level || 2;
            if (level >= 2 && level <= (attributes.maxLevel || 4)) {
              const contentHtml = String(b.attributes?.content || '');
              const text = plainText(contentHtml);
              const anchor = (b.attributes?.anchor || '').trim();
              if (text) items.push({
                level,
                text,
                html: contentHtml,
                anchor
              });
            }
          }
          if (b.innerBlocks?.length) walk(b.innerBlocks);
        });
      })(blocks || []);
      return items;
    }, [blocks, attributes.maxLevel]);
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      ...blockProps
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_2__.InspectorControls, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.PanelBody, {
      title: "Auto-TOC Settings",
      initialOpen: true
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextControl, {
      label: "Title",
      value: attributes.title,
      onChange: v => setAttributes({
        title: v
      })
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.RangeControl, {
      label: "Maximum heading level",
      value: attributes.maxLevel,
      onChange: v => setAttributes({
        maxLevel: v
      }),
      min: 2,
      max: 6
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.ToggleControl, {
      label: "Auto-populate & update heading anchors (editor)",
      checked: !!attributes.autoPopulateAnchors,
      onChange: v => setAttributes({
        autoPopulateAnchors: v
      })
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.ToggleControl, {
      label: "Show back to top button",
      checked: !!attributes.includeBackToTop,
      onChange: v => setAttributes({
        includeBackToTop: v
      })
    }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "cahnrs-auto-toc__editor-preview"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", null, attributes.title), headings.length ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("ul", null, headings.map((h, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", {
      key: i,
      style: {
        marginLeft: (h.level - 2) * 12
      }
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
      dangerouslySetInnerHTML: {
        __html: h.html || h.text
      }
    }), h.anchor && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("code", {
      style: {
        opacity: .6
      }
    }, "#", h.anchor)))) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
      style: {
        opacity: .7
      }
    }, "No headings yet. Add H2\u2013H6 blocks to see a preview.")));
  },
  save: () => null
});

/***/ }),

/***/ "./blocks/panel/expire-post/index.js":
/*!*******************************************!*\
  !*** ./blocks/panel/expire-post/index.js ***!
  \*******************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);

const {
  registerPlugin
} = wp.plugins;
const {
  PluginDocumentSettingPanel
} = wp.editPost;
const {
  useState,
  useEffect
} = wp.element;
const {
  DateTimePicker,
  Button
} = wp.components;
const {
  dispatch,
  select
} = wp.data;
const CAHNRSPostExpirationDate = () => {
  const [expirationDate, setExpirationDate] = useState('');
  useEffect(() => {
    const postType = select('core/editor').getCurrentPostType();
    if (postType) {
      const postMeta = select('core/editor').getEditedPostAttribute('meta');
      if (postMeta && postMeta._expiration_date) {
        setExpirationDate(postMeta._expiration_date);
      }
    }
  }, []);
  const updatePostWithExpirationDate = newDate => {
    if (dispatch) {
      dispatch('core/editor').editPost({
        meta: {
          _expiration_date: newDate
        }
      });
    } else {
      console.error('Dispatch function is not available.');
    }
  };
  const clearExpirationDate = () => {
    setExpirationDate('');
    updatePostWithExpirationDate('');
  };
  const formatExpirationDate = dateString => {
    const dateObj = new Date(dateString);
    const formattedDate = `${dateObj.getMonth() + 1}-${dateObj.getDate()}-${dateObj.getFullYear()} at ${dateObj.getHours()}:${dateObj.getMinutes().toString().padStart(2, '0')}`;
    return formattedDate;
  };
  const displayMessage = expirationDate ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, "Expiration is set to ", formatExpirationDate(expirationDate)) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, "No expiration date set.");
  if (!cahnrsSettings.expirePostsEnabled) {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PluginDocumentSettingPanel, {
    name: "cahnrs-post-expiration-date",
    title: "Expiration Date",
    className: "cahnrs-post-expiration-date"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, "Set or clear the expiration date for this post. Post will be changed to \"Draft\" once it expires."), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(DateTimePicker, {
    currentDate: expirationDate,
    onChange: newDate => {
      setExpirationDate(newDate);
      updatePostWithExpirationDate(newDate);
    }
  }), displayMessage, expirationDate && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Button, {
    isLink: true,
    onClick: clearExpirationDate
  }, "Clear Expiration Date")));
};
registerPlugin('cahnrs-post-expiration-date', {
  render: CAHNRSPostExpirationDate
});

/***/ }),

/***/ "./blocks/panel/post-external-link/index.js":
/*!**************************************************!*\
  !*** ./blocks/panel/post-external-link/index.js ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);

const {
  registerPlugin
} = wp.plugins;
const {
  PluginDocumentSettingPanel
} = wp.editPost;
const {
  useState,
  useEffect
} = wp.element;
const {
  TextControl
} = wp.components;
const {
  dispatch,
  select
} = wp.data;
const cahnrsPostExternalLink = () => {
  const [externalLink, setExternalLink] = useState('');
  useEffect(() => {
    const postType = select('core/editor').getCurrentPostType();
    if (postType === 'post') {
      const postMeta = select('core/editor').getEditedPostAttribute('meta');
      if (postMeta && postMeta._external_link) {
        setExternalLink(postMeta._external_link);
      }
    }
  }, []);
  const updatePostWithLink = newLink => {
    if (dispatch) {
      dispatch('core/editor').editPost({
        meta: {
          _external_link: newLink
        }
      });
    } else {
      console.error('Dispatch function is not available.');
    }
  };
  const postType = select('core/editor').getCurrentPostType();
  if (postType !== 'post') {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PluginDocumentSettingPanel, {
    name: "cahnrs-post-external-link",
    title: "External Link",
    className: "cahnrs-post-external-link"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, "Add the link of the external post below."), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(TextControl, {
    label: "External Link URL",
    value: externalLink,
    onChange: newValue => {
      setExternalLink(newValue);
      updatePostWithLink(newValue);
    }
  })));
};
registerPlugin('cahnrs-post-external-link', {
  render: cahnrsPostExternalLink
});

/***/ }),

/***/ "./blocks/wsu-cahnrs-menu/editor/block.js":
/*!************************************************!*\
  !*** ./blocks/wsu-cahnrs-menu/editor/block.js ***!
  \************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_blocks__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @wordpress/api-fetch */ "@wordpress/api-fetch");
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_6__);







(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_1__.registerBlockType)('wsu-cahnrs/menu', {
  title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('WSU Dropdown Menu', 'wsu-dropdown-menu'),
  icon: 'menu',
  category: 'common',
  attributes: {
    selectedMenu: {
      type: 'string',
      default: ''
    },
    menuMarkup: {
      type: 'string',
      default: ''
    },
    darkMode: {
      type: 'boolean',
      default: false
    },
    loadExpanded: {
      type: 'boolean',
      default: false
    },
    className: {
      type: 'string',
      default: ''
    }
  },
  edit: ({
    attributes,
    setAttributes
  }) => {
    const {
      selectedMenu,
      menuMarkup,
      darkMode,
      loadExpanded,
      className = ''
    } = attributes;
    const [menus, setMenus] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useState)([]);
    const blockProps = (0,_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_4__.useBlockProps)({
      className
    });
    (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
      _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_6___default()({
        path: '/wp/v2/menus'
      }).then(menus => {
        const menuOptions = [{
          id: '',
          name: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Select Menu', 'cahnrs-dropdown-menu')
        }, ...menus];
        setMenus(menuOptions);
      });
    }, []);
    (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_3__.useEffect)(() => {
      if (selectedMenu) {
        _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_6___default()({
          path: `/wp/v2/menus/${selectedMenu}/items`
        }).then(items => {
          const menuMarkup = renderMenuItems(items);
          setAttributes({
            menuMarkup
          });
        });
      }
    }, [selectedMenu]);
    const renderMenuItems = items => {
      return `<ul>` + items.map(item => `<li key=${item.id}>
                        <a href=${item.url}>${item.title.rendered || item.title}</a>
                        ${item.children ? renderMenuItems(item.children) : ''}
                    </li>`).join('') + `</ul>`;
    };
    const onMenuChange = value => {
      setAttributes({
        selectedMenu: value
      });
      if (value) {
        _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_6___default()({
          path: `/wp/v2/menus/${value}/items`
        }).then(items => {
          const menuMarkup = renderMenuItems(items);
          setAttributes({
            menuMarkup
          });
        });
      } else {
        setAttributes({
          menuMarkup: ''
        });
      }
    };
    const onToggleDarkMode = () => {
      const baseClasses = className.replace('wsu-color-scheme--dark', '').trim();
      const newClassName = darkMode ? baseClasses : `${baseClasses} wsu-color-scheme--dark`.trim();
      setAttributes({
        darkMode: !darkMode,
        className: newClassName
      });
    };
    const onToggleLoadExpanded = () => {
      setAttributes({
        loadExpanded: !loadExpanded
      });
    };
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_4__.InspectorControls, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_5__.PanelBody, {
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Menu Settings', 'cahnrs-dropdown-menu')
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_5__.SelectControl, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Select a menu', 'cahnrs-dropdown-menu'),
      value: selectedMenu,
      options: menus.map(menu => ({
        label: menu.name,
        value: menu.id
      })),
      onChange: onMenuChange
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_5__.ToggleControl, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Enable Dark Mode', 'cahnrs-dropdown-menu'),
      checked: darkMode,
      onChange: onToggleDarkMode
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_5__.ToggleControl, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Have menu load expanded', 'cahnrs-dropdown-menu'),
      checked: loadExpanded,
      onChange: onToggleLoadExpanded
    }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      ...blockProps
    }, selectedMenu ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      dangerouslySetInnerHTML: {
        __html: menuMarkup
      }
    }) : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No menu selected', 'cahnrs-dropdown-menu')));
  },
  save: ({
    attributes
  }) => {
    const {
      menuMarkup,
      className = ''
    } = attributes;
    const blockProps = _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_4__.useBlockProps.save({
      className
    });
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      ...blockProps,
      dangerouslySetInnerHTML: {
        __html: menuMarkup
      }
    });
  }
});

/***/ }),

/***/ "@wordpress/api-fetch":
/*!**********************************!*\
  !*** external ["wp","apiFetch"] ***!
  \**********************************/
/***/ ((module) => {

module.exports = window["wp"]["apiFetch"];

/***/ }),

/***/ "@wordpress/block-editor":
/*!*************************************!*\
  !*** external ["wp","blockEditor"] ***!
  \*************************************/
/***/ ((module) => {

module.exports = window["wp"]["blockEditor"];

/***/ }),

/***/ "@wordpress/blocks":
/*!********************************!*\
  !*** external ["wp","blocks"] ***!
  \********************************/
/***/ ((module) => {

module.exports = window["wp"]["blocks"];

/***/ }),

/***/ "@wordpress/components":
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
/***/ ((module) => {

module.exports = window["wp"]["components"];

/***/ }),

/***/ "@wordpress/data":
/*!******************************!*\
  !*** external ["wp","data"] ***!
  \******************************/
/***/ ((module) => {

module.exports = window["wp"]["data"];

/***/ }),

/***/ "@wordpress/element":
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
/***/ ((module) => {

module.exports = window["wp"]["element"];

/***/ }),

/***/ "@wordpress/i18n":
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
/***/ ((module) => {

module.exports = window["wp"]["i18n"];

/***/ }),

/***/ "react":
/*!************************!*\
  !*** external "React" ***!
  \************************/
/***/ ((module) => {

module.exports = window["React"];

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!*************************!*\
  !*** ./blocks/index.js ***!
  \*************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _blocks_panel_post_external_link__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../blocks/panel/post-external-link */ "./blocks/panel/post-external-link/index.js");
/* harmony import */ var _blocks_panel_expire_post__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../blocks/panel/expire-post */ "./blocks/panel/expire-post/index.js");
/* harmony import */ var _blocks_wsu_cahnrs_menu_editor_block__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../blocks/wsu-cahnrs-menu/editor/block */ "./blocks/wsu-cahnrs-menu/editor/block.js");
/* harmony import */ var _blocks_cahnrs_auto_toc_editor_block__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../blocks/cahnrs-auto-toc/editor/block */ "./blocks/cahnrs-auto-toc/editor/block.js");




})();

/******/ })()
;
//# sourceMappingURL=cahnrs-gutenberg-blocks.js.map