jQuery(document).ready(function ($) {


    // ======================
    // Back-to-Top
    // Only run on pages with Auto TOC
    // ======================

    (function initBackToTop() {
        if (!$('.cahnrs-auto-toc').length) return;

        var $topTarget = $('#cahnrs-toc-top');
        if (!$topTarget.length) {
            $topTarget = $('<div>', { id: 'cahnrs-toc-top', tabindex: -1 }).prependTo('body');
        }

        var $wrap = $('#cahnrs-back-to-top');
        var $link = $('#cahnrs-back-to-top-btn');

        if (!$wrap.length || !$link.length) {
            console.warn('[BackToTop] Missing #cahnrs-back-to-top or #cahnrs-back-to-top-btn');
            return;
        }

        var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var threshold = 300;

        function update() {
            var y = window.pageYOffset || document.documentElement.scrollTop || 0;
            var show = y > threshold;

            $wrap.toggleClass('is-visible', show)
                 .prop('hidden', !show)
                 .attr('aria-hidden', show ? 'false' : 'true');
        }

        $link.on('click', function (e) {
            var href = $link.attr('href') || '';
            if (prefersReduced) return;
            if (href.charAt(0) !== '#') return;

            if ('scrollBehavior' in document.documentElement.style) {
                e.preventDefault();
                var el = $topTarget[0];
                if (el && el.focus) el.focus({ preventScroll: true });
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        $(window).on('scroll', update);
        update();
    })();

    // ======================
    // TOC list toggle
    // ======================

    (function() {
        var $toggle = $('.cahnrs-toc-toggle').first();
        var $list = $('#cahnrs-auto-toc-list');
        if (!$toggle.length || !$list.length) return;

        var LABEL_SHOW = 'Show';
        var LABEL_HIDE = 'Hide';
        var MQ = window.matchMedia('(max-width: 768px)');

        var $label = $toggle.find('.cahnrs-toc-toggle__label');
        var $icon = $toggle.find('.cahnrs-toc-toggle__icon');

        function setExpanded(expanded) {
            $toggle.attr('aria-expanded', expanded ? 'true' : 'false');
            if (expanded) {
                $list.removeClass('is-collapsed');
                $label.text(LABEL_HIDE);
                $icon.css('transform', 'rotate(0deg)');
                $list[0].style.maxHeight = $list[0].scrollHeight + 'px';
                setTimeout(function() { $list[0].style.maxHeight = ''; }, 200);
            } else {
                $list[0].style.maxHeight = $list[0].scrollHeight + 'px';
                requestAnimationFrame(function() {
                    $list.addClass('is-collapsed');
                    $list[0].style.maxHeight = '0px';
                });
                $label.text(LABEL_SHOW);
                $icon.css('transform', 'rotate(-90deg)');
            }
        }

        function initForViewport() {
            if (MQ.matches) {
                setExpanded(false);
            } else {
                $list.removeClass('is-collapsed');
                $list[0].style.maxHeight = '';
                $toggle.attr('aria-expanded', 'true');
                $label.text(LABEL_HIDE);
                $icon.css('transform', 'rotate(0deg)');
            }
        }

        $toggle.on('click', function() {
            var expanded = $toggle.attr('aria-expanded') === 'true';
            setExpanded(!expanded);
        });

        if (MQ.addEventListener) { MQ.addEventListener('change', initForViewport); }
        else if (MQ.addListener) { MQ.addListener(initForViewport); }

        initForViewport();
    })();

});