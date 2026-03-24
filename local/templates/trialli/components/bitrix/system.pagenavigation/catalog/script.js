$(document).on('change', 'input.manual-page-input', function () {
    var page = $(this).val();
    console.log(page);
    var dataUrl = $(this).attr('data-url');
    var dataMax = $(this).attr('data-max');
    if(page != '' &&  Number(page) > 0){
        window.location.href = dataUrl+'='+page;
    }
});