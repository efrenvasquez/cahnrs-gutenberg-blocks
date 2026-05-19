document.addEventListener("DOMContentLoaded", function() {
    var menuItems = document.querySelectorAll('.wsu-navigation-vertical.wsu-vertical-menu li');
    menuItems.forEach(function(item) {
        item.setAttribute('aria-expanded', 'false');
    });
});