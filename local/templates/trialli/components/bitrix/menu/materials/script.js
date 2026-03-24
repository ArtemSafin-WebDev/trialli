$(document).ready(function (){
    $(document).on('change','.mat_sect_filter select',function (e){
        var id = $('.mat_sect_filter select option:selected').val();
        location.href = $('.mat_sect_list a[data-sect="'+id+'"]').attr('href');
    })
})