$(document).ready(function (){
    $(document).on('click','.right_btn.active',function (){
        var cur = $(this).parent().data('cnt');
        var cols = $('.other_news .list-news__col');
        if(cur<cols.length-1){
            $('.left_btn').addClass('active');
            var start = cur - 1;
            let offset = $(cols[start])[0].offsetLeft;
            $('.other_news_scroll').css('transform',`translateX(-${offset}px)`)
            let newcur = cur + 1;
            $(this).parent().data('cnt',newcur);
            if(newcur==cols.length) {
                $(this).removeClass('active');
            }
        }
        else{
            $(this).removeClass('active');
        }
    })
    $(document).on('click','.left_btn.active',function (){
        var cur = $(this).parent().data('cnt');
        var cols = $('.other_news .list-news__col');
        if(cur>2){
            $('.right_btn').addClass('active');
            let start = cur - 3;
            let offset = $(cols[start])[0].offsetLeft;
            $('.other_news_scroll').css('transform',`translateX(-${offset}px)`)
            let newcur = cur - 1;
            $(this).parent().data('cnt',newcur);
            if(newcur==2) {
                $(this).removeClass('active');
            }
        }
        else{
            $(this).removeClass('active');
        }
    })

    var drag = false;
    var oldmouse = {x:0,y:0};

    $(document).on('mousedown','.other_news_scroll',function (e){
        e.preventDefault();
        drag = true;
        oldmouse = {x:e.pageX,y:e.pageY}
    })

    $(document).on('mouseup','html',function (){
        drag=false;
    })

    $(document).on('mousemove','.other_news_scroll',function (e){
        if(drag) {
            if (e.pageX - oldmouse.x > 300) {
                oldmouse = {x: e.pageX, y: e.pageY}
                $('.right_btn.active').click();

            }
            if (e.pageX - oldmouse.x < -300) {
                oldmouse = {x: e.pageX, y: e.pageY}
                $('.left_btn.active').click();
            }
        }
    })

    $(document).on('touchstart','.other_news_scroll',function (e){
        drag = true;
        oldmouse = {x:e.touches[0].pageX,y:e.touches[0].pageY}
    })

    $(document).on('touchend','html',function (){
        drag=false;
    })

    $(document).on('touchmove','.other_news_scroll',function (e){
        if(drag) {
            // alert(e.touches[0].pageX - oldmouse.x);
            if (e.touches[0].pageX - oldmouse.x > 100) {
                oldmouse = {x: e.touches[0].pageX, y: e.touches[0].pageY}
                $('.left_btn.active').click();

            }
            if (e.touches[0].pageX - oldmouse.x < -100) {
                oldmouse = {x: e.touches[0].pageX, y: e.touches[0].pageY}
                $('.right_btn.active').click();
            }
        }
    })
})