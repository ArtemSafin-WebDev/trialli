$(document).on('click', '.js-show-submenu', function (e) {

    if (!$(this).hasClass('closes')) {
        $('.js-show-submenu.closes').trigger('click');
    }
    $(this).slideToggle('fast', function() {
        if ($(this).hasClass('closes')) {
            $(this).text("Показать все").removeClass('closes').show();
            $(this).parents('.product-categories__new-card').removeClass('opened');
            var elmShow = $(this).parents('.product-categories__new-card').find('.product-categories__new-card-subcategories-list');

            elmShow.hide(500);
            var elmShowTitle = $(this).parents('.product-categories__new-card').find('.product-categories__new-card-category-link');
            elmShowTitle.removeClass('closes-title');
        } else {
            $(this).text("Скрыть").addClass('closes').show();
            $(this).parents('.product-categories__new-card').addClass('opened');
            var elmShow = $(this).parents('.product-categories__new-card').find('.product-categories__new-card-subcategories-list');
            elmShow.show(500);

            var elmShowTitle = $(this).parents('.product-categories__new-card').find('.product-categories__new-card-category-link');
            elmShowTitle.addClass('closes-title');
        }
    });
});