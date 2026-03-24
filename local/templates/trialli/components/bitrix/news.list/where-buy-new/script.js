var myMap;
var pointsCollection = false;
var mapLayer = false;
var currentCityMap = [];
var clusters = [];



function jsMapFun() {
    initMap();

    $(document).on('click', 'span.event-map-view', function () {
        var id_point = $(this).attr('data-is-points');
        let parent = $(this).parents('.map-points-item');
        // $('.map-points-item').removeClass('active');
        // $(this).parents('.map-points-item').addClass('active');

        // Проверим это у компании 1 точка или несколько
        if (groupPointsList[id_point].length > 0) {
            flag_all_point = false;
            // Выводим только точки это компании
            var allSelectPoints = [];

            $.each(allCOORDSPoints, function (indexFind, valueFind) {
                if(valueFind.id == id_point){
                    allSelectPoints.push(valueFind);
                    return false;
                }
            })
            // allSelectPoints.push({id: id_point, coords: linkPointsList[id_point]});
            $.each(groupPointsList[id_point], function (index_g, value_g) {
                $.each(allCOORDSPoints, function (indexFind, valueFind) {
                    if(valueFind.id == value_g){
                        allSelectPoints.push(valueFind);
                        return false;
                    }
                })

            });
            // allCOORDSPoints
            // Обновляем точки на карте
            addPointsMap(allSelectPoints);
        } else {
            // Проверям если на карте не все точки то их нужно вернуть
            if (!flag_all_point) {
                // Обновляем точки на карте
                addPointsMap(allCOORDSPoints, linkPointsList[id_point]);
                flag_all_point = true;
            } else {
                // Центр на 1 точке- по полученым кардинатам
                if (linkPointsList[id_point]) {
                    myMap.setLocation({
                        center: [linkPointsList[id_point][1],linkPointsList[id_point][0]],
                        zoom: 15
                    });
                }
            }
        }
        // Скрол
        $('html, body').animate({
            scrollTop: $(".js-map").offset().top  // класс объекта к которому приезжаем
        }, 500); // Скорость прокрутки
        $('.map-points-item.active').removeClass('active');
        parent.addClass('active');
    });



    $(document).on('change', 'select.map-filter-category', function () {
        var cat = $(this).val();
        list_categories = [cat];
        if(cat=='online') {
            var curVal = $(this).val();
            $('.map.l-points__map').hide();
            $('#format-type').val(curVal).change();
            $('.map-categories-input').prop("checked", false);
        }
        else{
            $('.map.l-points__map').show();
            $('#format-type').val('').change();
        }
        getListPoints(myMap, currentCityMap, list_id_brend, list_categories);
    })


    $(document).on('change', 'select.map-filter-geo-city', function () {
        var serlCity = $(this).val();
        getListPoints(myMap, serlCity,list_id_brend, list_categories);
    })

    $(document).on('change', 'select.map-filter-geo-country', function () {
        $('.map-categories-item').removeClass('active');
        $('.map-categories-input').prop("checked", false);
        console.log('СМЕНИ СТРАНУ');
        currentCountry = $(this).val();
        console.log(currentCountry);
        currentCity = '';
        updateSeceltGeo();
        getListPoints(myMap, '',list_id_brend, list_categories);
    });


    $(document).on('click', '.form-search-points .pointnameinput svg', function (event) {
        searchMapOnline($('#find-map').val());
    });
    $(document).on('change', '#find-map', function (event) {
        searchMapOnline($(this).val());
    });
    $(document).on('keyup', '#find-map', function (e) {
        if(e.keyCode == 13)
        {
            searchMapOnline($(this).val());
        }
    });


    $(document).on('click', '.circle', function (e) {
        e.preventDefault();
        let cont = $(this).find('.circle-content');
        var id_current = cont.data('id');
        let features = clusters[id_current];
        let bounds = _getClusterBounds(features);
        let x = bounds[0][0] + (bounds[1][0] - bounds[0][0]) / 2;
        let y = bounds[0][1] + (bounds[1][1] - bounds[0][1]) / 2;
        let center = [x, y];
        myMap.setLocation({
            center: center,
            zoom: getScale(bounds,myMap,true,true)
        });
    })
    $(document).on('click', '.map_pin img', function (e) {
        e.preventDefault();
        $('.map_pin.open').removeClass('open');
        $(this).parent().addClass('open');
        $(this).parents('.ymaps3x0--marker').css('z-index',1);
    })
    $(document).on('click', '.card-map__close', function (e) {
        e.preventDefault();
        $(this).parents('.map_pin').removeClass('open');
        $(this).parents('.ymaps3x0--marker').css('z-index',0);
    })


}

async function initMap() {
    await ymaps3.ready;
    const {YMapZoomControl} = await ymaps3.import('@yandex/ymaps3-controls@0.0.1');
    console.log('init');

    const maps = Array.from(document.querySelectorAll(".js-map"));

    maps.forEach((mapElement) => {

        ymaps3.geolocation.getPosition().then(function (res) {
            console.log('111111111');
            var mapContainer = $(mapElement);
            let coords = res.coords;
            createMap({
                location:{
                    center: coords,
                    zoom: 10,
                },
                behaviors: ['drag','scrollZoom','multiTouch','pinchZoom']
            }, 'Санкт-Петербург');
            firstInitCity = 'Санкт-Петербург';
        });
console.log(firstInitCity);

        function createMap(state, city_name) {

            const {YMap,YMapListener, YMapDefaultSchemeLayer, YMapControls,YMapFeatureDataSource,YMapLayer} = ymaps3;
            // Load the control package and extract the zoom control from it
            console.log('createMap');
            console.log(state);
            console.log(city_name);

            // myMap = new ymaps3.Map(mapElement, state);
            myMap = new YMap(mapElement, state);


            myMap.addChild(
                // Here we place the control on the right
                new YMapControls({position: 'right'})
                    // Add the first zoom control to the map
                    .addChild(new YMapZoomControl({}))
            );
            mapLayer = new ymaps3.YMapDefaultFeaturesLayer({zIndex: 1800});
            myMap.addChild(mapLayer);

            const layer = new YMapDefaultSchemeLayer({
                customization: [
                    {
                        "tags": "country",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#717f7c"
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 4
                            },
                            {
                                "opacity": 1,
                                "zoom": 5
                            },
                            {
                                "opacity": 1,
                                "zoom": 6
                            },
                            {
                                "opacity": 1,
                                "zoom": 7
                            },
                            {
                                "opacity": 1,
                                "zoom": 8
                            },
                            {
                                "opacity": 1,
                                "zoom": 9
                            },
                            {
                                "opacity": 1,
                                "zoom": 10
                            },
                            {
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "country",
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#474d4c"
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.47,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.44,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.41,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.38,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.35,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.33,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.28,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 16
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 17
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 18
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 19
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 20
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "region",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#596462",
                                "opacity": 0.5,
                                "zoom": 0
                            },
                            {
                                "color": "#596462",
                                "opacity": 0.5,
                                "zoom": 1
                            },
                            {
                                "color": "#596462",
                                "opacity": 0.5,
                                "zoom": 2
                            },
                            {
                                "color": "#596462",
                                "opacity": 0.5,
                                "zoom": 3
                            },
                            {
                                "color": "#596462",
                                "opacity": 0.5,
                                "zoom": 4
                            },
                            {
                                "color": "#596462",
                                "opacity": 0.5,
                                "zoom": 5
                            },
                            {
                                "color": "#596462",
                                "opacity": 1,
                                "zoom": 6
                            },
                            {
                                "color": "#596462",
                                "opacity": 1,
                                "zoom": 7
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 8
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 9
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 10
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "color": "#717f7c",
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "region",
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#474d4c"
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.47,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.44,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.41,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.38,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.35,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.33,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.28,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 16
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 17
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 18
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 19
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 20
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "admin",
                            "none": [
                                "country",
                                "region",
                                "locality",
                                "district",
                                "address"
                            ]
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#717f7c"
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 5
                            },
                            {
                                "opacity": 1,
                                "zoom": 6
                            },
                            {
                                "opacity": 1,
                                "zoom": 7
                            },
                            {
                                "opacity": 1,
                                "zoom": 8
                            },
                            {
                                "opacity": 1,
                                "zoom": 9
                            },
                            {
                                "opacity": 1,
                                "zoom": 10
                            },
                            {
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "admin",
                            "none": [
                                "country",
                                "region",
                                "locality",
                                "district",
                                "address"
                            ]
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#474d4c"
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.15,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.47,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.44,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.41,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.38,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.35,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.33,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.28,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 16
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 17
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 18
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 19
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 20
                            },
                            {
                                "opacity": 0.25,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "landcover",
                            "none": "vegetation"
                        },
                        "stylers": [
                            {
                                "hue": "#363a39"
                            }
                        ]
                    },
                    {
                        "tags": "vegetation",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#4e5553",
                                "opacity": 0.1,
                                "zoom": 0
                            },
                            {
                                "color": "#4e5553",
                                "opacity": 0.1,
                                "zoom": 1
                            },
                            {
                                "color": "#4e5553",
                                "opacity": 0.1,
                                "zoom": 2
                            },
                            {
                                "color": "#4e5553",
                                "opacity": 0.1,
                                "zoom": 3
                            },
                            {
                                "color": "#4e5553",
                                "opacity": 0.1,
                                "zoom": 4
                            },
                            {
                                "color": "#4e5553",
                                "opacity": 0.1,
                                "zoom": 5
                            },
                            {
                                "color": "#4e5553",
                                "opacity": 0.2,
                                "zoom": 6
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.3,
                                "zoom": 7
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.4,
                                "zoom": 8
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.6,
                                "zoom": 9
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.8,
                                "zoom": 10
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "color": "#313534",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "park",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 0
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 1
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 2
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 3
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 4
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 5
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.2,
                                "zoom": 6
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.3,
                                "zoom": 7
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.4,
                                "zoom": 8
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.6,
                                "zoom": 9
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.8,
                                "zoom": 10
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "color": "#313534",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.9,
                                "zoom": 16
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.8,
                                "zoom": 17
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 18
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 19
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 20
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "national_park",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 0
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 1
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 2
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 3
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 4
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.1,
                                "zoom": 5
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.2,
                                "zoom": 6
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.3,
                                "zoom": 7
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.4,
                                "zoom": 8
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.6,
                                "zoom": 9
                            },
                            {
                                "color": "#363a39",
                                "opacity": 0.8,
                                "zoom": 10
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "color": "#363a39",
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "color": "#313534",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 16
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 17
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 18
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 19
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 20
                            },
                            {
                                "color": "#2c302f",
                                "opacity": 0.7,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "cemetery",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#363a39",
                                "zoom": 0
                            },
                            {
                                "color": "#363a39",
                                "zoom": 1
                            },
                            {
                                "color": "#363a39",
                                "zoom": 2
                            },
                            {
                                "color": "#363a39",
                                "zoom": 3
                            },
                            {
                                "color": "#363a39",
                                "zoom": 4
                            },
                            {
                                "color": "#363a39",
                                "zoom": 5
                            },
                            {
                                "color": "#363a39",
                                "zoom": 6
                            },
                            {
                                "color": "#363a39",
                                "zoom": 7
                            },
                            {
                                "color": "#363a39",
                                "zoom": 8
                            },
                            {
                                "color": "#363a39",
                                "zoom": 9
                            },
                            {
                                "color": "#363a39",
                                "zoom": 10
                            },
                            {
                                "color": "#363a39",
                                "zoom": 11
                            },
                            {
                                "color": "#363a39",
                                "zoom": 12
                            },
                            {
                                "color": "#363a39",
                                "zoom": 13
                            },
                            {
                                "color": "#313534",
                                "zoom": 14
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 15
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 16
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 17
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 18
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 19
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 20
                            },
                            {
                                "color": "#2c302f",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "sports_ground",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 6
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 7
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 8
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 9
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 10
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 11
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 12
                            },
                            {
                                "color": "#424846",
                                "opacity": 0,
                                "zoom": 13
                            },
                            {
                                "color": "#3d4341",
                                "opacity": 0,
                                "zoom": 14
                            },
                            {
                                "color": "#383d3b",
                                "opacity": 0.5,
                                "zoom": 15
                            },
                            {
                                "color": "#373c3a",
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "color": "#363b39",
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "color": "#363b39",
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "color": "#353a38",
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#343937",
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "color": "#333836",
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "terrain",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "hue": "#434746"
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.3,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.35,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 9
                            },
                            {
                                "opacity": 1,
                                "zoom": 10
                            },
                            {
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "geographic_line",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "land",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#434747",
                                "zoom": 0
                            },
                            {
                                "color": "#434747",
                                "zoom": 1
                            },
                            {
                                "color": "#434747",
                                "zoom": 2
                            },
                            {
                                "color": "#434747",
                                "zoom": 3
                            },
                            {
                                "color": "#434747",
                                "zoom": 4
                            },
                            {
                                "color": "#414444",
                                "zoom": 5
                            },
                            {
                                "color": "#3e4242",
                                "zoom": 6
                            },
                            {
                                "color": "#3c3f3f",
                                "zoom": 7
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 8
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 9
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 10
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 11
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 12
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 13
                            },
                            {
                                "color": "#373a3a",
                                "zoom": 14
                            },
                            {
                                "color": "#343737",
                                "zoom": 15
                            },
                            {
                                "color": "#343737",
                                "zoom": 16
                            },
                            {
                                "color": "#333636",
                                "zoom": 17
                            },
                            {
                                "color": "#333636",
                                "zoom": 18
                            },
                            {
                                "color": "#323636",
                                "zoom": 19
                            },
                            {
                                "color": "#323535",
                                "zoom": 20
                            },
                            {
                                "color": "#313535",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "residential",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 0
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 1
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 2
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 3
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 4
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 5
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 6
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 8
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 9
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 10
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 11
                            },
                            {
                                "color": "#434746",
                                "opacity": 0.5,
                                "zoom": 12
                            },
                            {
                                "color": "#434746",
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "color": "#3e4241",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#393c3c",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#383b3b",
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "color": "#373a3a",
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "color": "#373a39",
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "color": "#363938",
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#353837",
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "color": "#343736",
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "locality",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#434746",
                                "zoom": 0
                            },
                            {
                                "color": "#434746",
                                "zoom": 1
                            },
                            {
                                "color": "#434746",
                                "zoom": 2
                            },
                            {
                                "color": "#434746",
                                "zoom": 3
                            },
                            {
                                "color": "#434746",
                                "zoom": 4
                            },
                            {
                                "color": "#434746",
                                "zoom": 5
                            },
                            {
                                "color": "#434746",
                                "zoom": 6
                            },
                            {
                                "color": "#434746",
                                "zoom": 7
                            },
                            {
                                "color": "#434746",
                                "zoom": 8
                            },
                            {
                                "color": "#434746",
                                "zoom": 9
                            },
                            {
                                "color": "#434746",
                                "zoom": 10
                            },
                            {
                                "color": "#434746",
                                "zoom": 11
                            },
                            {
                                "color": "#434746",
                                "zoom": 12
                            },
                            {
                                "color": "#434746",
                                "zoom": 13
                            },
                            {
                                "color": "#3e4241",
                                "zoom": 14
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 15
                            },
                            {
                                "color": "#383b3b",
                                "zoom": 16
                            },
                            {
                                "color": "#373a3a",
                                "zoom": 17
                            },
                            {
                                "color": "#373a39",
                                "zoom": 18
                            },
                            {
                                "color": "#363938",
                                "zoom": 19
                            },
                            {
                                "color": "#353837",
                                "zoom": 20
                            },
                            {
                                "color": "#343736",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "structure",
                            "none": [
                                "building",
                                "fence"
                            ]
                        },
                        "elements": "geometry",
                        "stylers": [
                            {
                                "opacity": 0.9
                            },
                            {
                                "color": "#434746",
                                "zoom": 0
                            },
                            {
                                "color": "#434746",
                                "zoom": 1
                            },
                            {
                                "color": "#434746",
                                "zoom": 2
                            },
                            {
                                "color": "#434746",
                                "zoom": 3
                            },
                            {
                                "color": "#434746",
                                "zoom": 4
                            },
                            {
                                "color": "#434746",
                                "zoom": 5
                            },
                            {
                                "color": "#434746",
                                "zoom": 6
                            },
                            {
                                "color": "#434746",
                                "zoom": 7
                            },
                            {
                                "color": "#434746",
                                "zoom": 8
                            },
                            {
                                "color": "#434746",
                                "zoom": 9
                            },
                            {
                                "color": "#434746",
                                "zoom": 10
                            },
                            {
                                "color": "#434746",
                                "zoom": 11
                            },
                            {
                                "color": "#434746",
                                "zoom": 12
                            },
                            {
                                "color": "#434746",
                                "zoom": 13
                            },
                            {
                                "color": "#3e4241",
                                "zoom": 14
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 15
                            },
                            {
                                "color": "#383b3b",
                                "zoom": 16
                            },
                            {
                                "color": "#373a3a",
                                "zoom": 17
                            },
                            {
                                "color": "#373a39",
                                "zoom": 18
                            },
                            {
                                "color": "#363938",
                                "zoom": 19
                            },
                            {
                                "color": "#353837",
                                "zoom": 20
                            },
                            {
                                "color": "#343736",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "building",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#434746"
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.7,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 16
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 17
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 18
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 19
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 20
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "building",
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#575c5b"
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "urban_area",
                            "none": [
                                "residential",
                                "industrial",
                                "cemetery",
                                "park",
                                "medical",
                                "sports_ground",
                                "beach",
                                "construction_site"
                            ]
                        },
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 0
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 1
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 2
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 3
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 4
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 5
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 6
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 7
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 8
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 9
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 10
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "color": "#4d5150",
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "color": "#474b4a",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#404443",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#3a3e3d",
                                "opacity": 0.67,
                                "zoom": 16
                            },
                            {
                                "color": "#343736",
                                "opacity": 0.33,
                                "zoom": 17
                            },
                            {
                                "color": "#343736",
                                "opacity": 0,
                                "zoom": 18
                            },
                            {
                                "color": "#343736",
                                "opacity": 0,
                                "zoom": 19
                            },
                            {
                                "color": "#343736",
                                "opacity": 0,
                                "zoom": 20
                            },
                            {
                                "color": "#343736",
                                "opacity": 0,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "poi",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "poi",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "poi",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "outdoor",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "outdoor",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "outdoor",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "park",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "park",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "park",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "cemetery",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "cemetery",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "cemetery",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "beach",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "beach",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "beach",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "medical",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "medical",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "medical",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "shopping",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "shopping",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "shopping",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "commercial_services",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "commercial_services",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "commercial_services",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "food_and_drink",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "food_and_drink",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "food_and_drink",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "road",
                        "elements": "label.icon",
                        "types": "point",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "road",
                        "elements": "label.text.fill",
                        "types": "point",
                        "stylers": [
                            {
                                "color": "#a6b0ae"
                            }
                        ]
                    },
                    {
                        "tags": "entrance",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            },
                            {
                                "hue": "#65726f"
                            }
                        ]
                    },
                    {
                        "tags": "locality",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#242927"
                            },
                            {
                                "secondary-color": "#a6b0ae"
                            }
                        ]
                    },
                    {
                        "tags": "country",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "opacity": 0.8
                            },
                            {
                                "color": "#8e9593"
                            }
                        ]
                    },
                    {
                        "tags": "country",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "region",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#8e9593"
                            },
                            {
                                "opacity": 0.8
                            }
                        ]
                    },
                    {
                        "tags": "region",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "district",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#8e9593"
                            },
                            {
                                "opacity": 0.8
                            }
                        ]
                    },
                    {
                        "tags": "district",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "admin",
                            "none": [
                                "country",
                                "region",
                                "locality",
                                "district",
                                "address"
                            ]
                        },
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#8e9593"
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "admin",
                            "none": [
                                "country",
                                "region",
                                "locality",
                                "district",
                                "address"
                            ]
                        },
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "locality",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9",
                                "zoom": 0
                            },
                            {
                                "color": "#b5bab9",
                                "zoom": 1
                            },
                            {
                                "color": "#b5bab9",
                                "zoom": 2
                            },
                            {
                                "color": "#b5bab9",
                                "zoom": 3
                            },
                            {
                                "color": "#b5bab9",
                                "zoom": 4
                            },
                            {
                                "color": "#b7bcbb",
                                "zoom": 5
                            },
                            {
                                "color": "#babebd",
                                "zoom": 6
                            },
                            {
                                "color": "#bcc0bf",
                                "zoom": 7
                            },
                            {
                                "color": "#bec2c1",
                                "zoom": 8
                            },
                            {
                                "color": "#c1c4c3",
                                "zoom": 9
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 10
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 11
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 12
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 13
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 14
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 15
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 16
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 17
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 18
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 19
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 20
                            },
                            {
                                "color": "#c3c6c5",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "locality",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "road",
                        "elements": "label.text.fill",
                        "types": "polyline",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            }
                        ]
                    },
                    {
                        "tags": "road",
                        "elements": "label.text.outline",
                        "types": "polyline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "road",
                        "elements": "geometry.fill.pattern",
                        "types": "polyline",
                        "stylers": [
                            {
                                "scale": 1
                            },
                            {
                                "color": "#818887"
                            }
                        ]
                    },
                    {
                        "tags": "road",
                        "elements": "label.text.fill",
                        "types": "point",
                        "stylers": [
                            {
                                "color": "#b3bcba"
                            }
                        ]
                    },
                    {
                        "tags": "structure",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#636968"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "structure",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "address",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#636968"
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.9,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "address",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": "landscape",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#8e9593",
                                "opacity": 1,
                                "zoom": 0
                            },
                            {
                                "color": "#8e9593",
                                "opacity": 1,
                                "zoom": 1
                            },
                            {
                                "color": "#8e9593",
                                "opacity": 1,
                                "zoom": 2
                            },
                            {
                                "color": "#8e9593",
                                "opacity": 1,
                                "zoom": 3
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 4
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 5
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 6
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 8
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 9
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 10
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 11
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 12
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 13
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 14
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 15
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 16
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 17
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 18
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 19
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 20
                            },
                            {
                                "color": "#636968",
                                "opacity": 0.5,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "landscape",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 3
                            },
                            {
                                "opacity": 0,
                                "zoom": 4
                            },
                            {
                                "opacity": 0,
                                "zoom": 5
                            },
                            {
                                "opacity": 0,
                                "zoom": 6
                            },
                            {
                                "opacity": 0,
                                "zoom": 7
                            },
                            {
                                "opacity": 0,
                                "zoom": 8
                            },
                            {
                                "opacity": 0,
                                "zoom": 9
                            },
                            {
                                "opacity": 0,
                                "zoom": 10
                            },
                            {
                                "opacity": 0,
                                "zoom": 11
                            },
                            {
                                "opacity": 0,
                                "zoom": 12
                            },
                            {
                                "opacity": 0,
                                "zoom": 13
                            },
                            {
                                "opacity": 0,
                                "zoom": 14
                            },
                            {
                                "opacity": 0,
                                "zoom": 15
                            },
                            {
                                "opacity": 0,
                                "zoom": 16
                            },
                            {
                                "opacity": 0,
                                "zoom": 17
                            },
                            {
                                "opacity": 0,
                                "zoom": 18
                            },
                            {
                                "opacity": 0,
                                "zoom": 19
                            },
                            {
                                "opacity": 0,
                                "zoom": 20
                            },
                            {
                                "opacity": 0,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "water",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#6d7876"
                            },
                            {
                                "opacity": 0.8
                            }
                        ]
                    },
                    {
                        "tags": "water",
                        "elements": "label.text.outline",
                        "types": "polyline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.2
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_1",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 2.64,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 2.84,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 3.13,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 3.55,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 3.21,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 2.72,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 2.35,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 2.02,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 1.81,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 1.69,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 1.66,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 1.31,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 1.08,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.93,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.84,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_1"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.96,
                                "zoom": 6
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.96,
                                "zoom": 7
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.02,
                                "zoom": 8
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.16,
                                "zoom": 9
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.16,
                                "zoom": 10
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.04,
                                "zoom": 11
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.93,
                                "zoom": 12
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.8,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.71,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.68,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.7,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.38,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.15,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.91,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.87,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_2",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 2.64,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 2.84,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 3.13,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 3.55,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 3.21,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 2.72,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 2.35,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 2.02,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 1.81,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 1.69,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 1.66,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 1.31,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 1.08,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.93,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.84,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_2"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.96,
                                "zoom": 6
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.96,
                                "zoom": 7
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.02,
                                "zoom": 8
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.16,
                                "zoom": 9
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.16,
                                "zoom": 10
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.04,
                                "zoom": 11
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.93,
                                "zoom": 12
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.8,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.71,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.68,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.7,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.38,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.15,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.91,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.87,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_3",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 2.23,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 2.33,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 1.49,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 1.48,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 1.23,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 1.06,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 0.96,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 0.92,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 0.81,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 0.75,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.73,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.75,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_3"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 1.03,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0.83,
                                "zoom": 8
                            },
                            {
                                "color": "#2f3232",
                                "scale": 2.71,
                                "zoom": 9
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.76,
                                "zoom": 10
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.31,
                                "zoom": 11
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.37,
                                "zoom": 12
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.21,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.1,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.02,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.88,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.81,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.79,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.81,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.87,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_4",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 1.5,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 1.12,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 1.25,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 1.05,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 0.93,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 0.86,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 1.02,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 0.88,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 0.79,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.76,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.76,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_4"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0.72,
                                "zoom": 9
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.22,
                                "zoom": 10
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.04,
                                "zoom": 11
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.17,
                                "zoom": 12
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.06,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.97,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.92,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.09,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.95,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.86,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.82,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.82,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.86,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_5",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 1.11,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 0.84,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 0.72,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 0.84,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 0.97,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 0.83,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 0.75,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.73,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.74,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_5"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0.4,
                                "zoom": 11
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.03,
                                "zoom": 12
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.88,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.79,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.91,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.05,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.9,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.82,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.79,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.81,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.86,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_6",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 2,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 1.13,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 1.11,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 1.16,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 0.93,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 0.8,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.75,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.75,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_6"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 12
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.49,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.09,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.13,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 1.22,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.99,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.87,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.82,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.82,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.86,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_7",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 0,
                                "zoom": 13
                            },
                            {
                                "color": "#626765",
                                "scale": 0.8,
                                "zoom": 14
                            },
                            {
                                "color": "#606664",
                                "scale": 0.69,
                                "zoom": 15
                            },
                            {
                                "color": "#5f6462",
                                "scale": 0.78,
                                "zoom": 16
                            },
                            {
                                "color": "#5d6361",
                                "scale": 0.71,
                                "zoom": 17
                            },
                            {
                                "color": "#5c615f",
                                "scale": 0.69,
                                "zoom": 18
                            },
                            {
                                "color": "#5a5f5d",
                                "scale": 0.7,
                                "zoom": 19
                            },
                            {
                                "color": "#595e5c",
                                "scale": 0.74,
                                "zoom": 20
                            },
                            {
                                "color": "#575c5a",
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_7"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.84,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.77,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.84,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.78,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.75,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.76,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.79,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.86,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_minor",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#3e4240"
                            },
                            {
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "scale": 0,
                                "zoom": 10
                            },
                            {
                                "scale": 0,
                                "zoom": 11
                            },
                            {
                                "scale": 0,
                                "zoom": 12
                            },
                            {
                                "scale": 0,
                                "zoom": 13
                            },
                            {
                                "scale": 0,
                                "zoom": 14
                            },
                            {
                                "scale": 0,
                                "zoom": 15
                            },
                            {
                                "scale": 0.8,
                                "zoom": 16
                            },
                            {
                                "scale": 0.8,
                                "zoom": 17
                            },
                            {
                                "scale": 0.8,
                                "zoom": 18
                            },
                            {
                                "scale": 0.8,
                                "zoom": 19
                            },
                            {
                                "scale": 0.8,
                                "zoom": 20
                            },
                            {
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_minor"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "opacity": 0
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_unclassified",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#3e4240"
                            },
                            {
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "scale": 0,
                                "zoom": 10
                            },
                            {
                                "scale": 0,
                                "zoom": 11
                            },
                            {
                                "scale": 0,
                                "zoom": 12
                            },
                            {
                                "scale": 0,
                                "zoom": 13
                            },
                            {
                                "scale": 0,
                                "zoom": 14
                            },
                            {
                                "scale": 0,
                                "zoom": 15
                            },
                            {
                                "scale": 0.8,
                                "zoom": 16
                            },
                            {
                                "scale": 0.8,
                                "zoom": 17
                            },
                            {
                                "scale": 0.8,
                                "zoom": 18
                            },
                            {
                                "scale": 0.8,
                                "zoom": 19
                            },
                            {
                                "scale": 0.8,
                                "zoom": 20
                            },
                            {
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "road_unclassified"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "opacity": 0
                            }
                        ]
                    },
                    {
                        "tags": {
                            "all": "is_tunnel",
                            "none": "path"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#484c4b",
                                "zoom": 0
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 1
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 2
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 3
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 4
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 5
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 6
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 7
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 8
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 9
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 10
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 11
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 12
                            },
                            {
                                "color": "#484c4b",
                                "zoom": 13
                            },
                            {
                                "color": "#434746",
                                "zoom": 14
                            },
                            {
                                "color": "#3e4241",
                                "zoom": 15
                            },
                            {
                                "color": "#3d4140",
                                "zoom": 16
                            },
                            {
                                "color": "#3c403f",
                                "zoom": 17
                            },
                            {
                                "color": "#3c3f3f",
                                "zoom": 18
                            },
                            {
                                "color": "#3b3e3e",
                                "zoom": 19
                            },
                            {
                                "color": "#3a3d3d",
                                "zoom": 20
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "all": "path",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#161818"
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "all": "path",
                            "none": "is_tunnel"
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "opacity": 0.7
                            },
                            {
                                "color": "#434746",
                                "zoom": 0
                            },
                            {
                                "color": "#434746",
                                "zoom": 1
                            },
                            {
                                "color": "#434746",
                                "zoom": 2
                            },
                            {
                                "color": "#434746",
                                "zoom": 3
                            },
                            {
                                "color": "#434746",
                                "zoom": 4
                            },
                            {
                                "color": "#434746",
                                "zoom": 5
                            },
                            {
                                "color": "#434746",
                                "zoom": 6
                            },
                            {
                                "color": "#434746",
                                "zoom": 7
                            },
                            {
                                "color": "#434746",
                                "zoom": 8
                            },
                            {
                                "color": "#434746",
                                "zoom": 9
                            },
                            {
                                "color": "#434746",
                                "zoom": 10
                            },
                            {
                                "color": "#434746",
                                "zoom": 11
                            },
                            {
                                "color": "#434746",
                                "zoom": 12
                            },
                            {
                                "color": "#434746",
                                "zoom": 13
                            },
                            {
                                "color": "#3e4241",
                                "zoom": 14
                            },
                            {
                                "color": "#393c3c",
                                "zoom": 15
                            },
                            {
                                "color": "#383b3b",
                                "zoom": 16
                            },
                            {
                                "color": "#373a3a",
                                "zoom": 17
                            },
                            {
                                "color": "#373a39",
                                "zoom": 18
                            },
                            {
                                "color": "#363938",
                                "zoom": 19
                            },
                            {
                                "color": "#353837",
                                "zoom": 20
                            },
                            {
                                "color": "#343736",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "road_construction",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#636967"
                            }
                        ]
                    },
                    {
                        "tags": "road_construction",
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#161818",
                                "zoom": 0
                            },
                            {
                                "color": "#161818",
                                "zoom": 1
                            },
                            {
                                "color": "#161818",
                                "zoom": 2
                            },
                            {
                                "color": "#161818",
                                "zoom": 3
                            },
                            {
                                "color": "#161818",
                                "zoom": 4
                            },
                            {
                                "color": "#161818",
                                "zoom": 5
                            },
                            {
                                "color": "#161818",
                                "zoom": 6
                            },
                            {
                                "color": "#161818",
                                "zoom": 7
                            },
                            {
                                "color": "#161818",
                                "zoom": 8
                            },
                            {
                                "color": "#161818",
                                "zoom": 9
                            },
                            {
                                "color": "#161818",
                                "zoom": 10
                            },
                            {
                                "color": "#161818",
                                "zoom": 11
                            },
                            {
                                "color": "#161818",
                                "zoom": 12
                            },
                            {
                                "color": "#161818",
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "zoom": 14
                            },
                            {
                                "color": "#161818",
                                "zoom": 15
                            },
                            {
                                "color": "#121414",
                                "zoom": 16
                            },
                            {
                                "color": "#0f1010",
                                "zoom": 17
                            },
                            {
                                "color": "#0b0c0c",
                                "zoom": 18
                            },
                            {
                                "color": "#070808",
                                "zoom": 19
                            },
                            {
                                "color": "#040404",
                                "zoom": 20
                            },
                            {
                                "color": "#000000",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "ferry"
                        },
                        "stylers": [
                            {
                                "color": "#3d4341"
                            }
                        ]
                    },
                    {
                        "tags": "transit_location",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "hue": "#242927"
                            },
                            {
                                "saturation": -0.94
                            }
                        ]
                    },
                    {
                        "tags": "transit_location",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#a7aead"
                            }
                        ]
                    },
                    {
                        "tags": "transit_location",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            }
                        ]
                    },
                    {
                        "tags": "transit_schema",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#a7aead"
                            },
                            {
                                "scale": 0.7
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.5,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 16
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 17
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 18
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 19
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 20
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "transit_schema",
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "opacity": 0
                            }
                        ]
                    },
                    {
                        "tags": "transit_line",
                        "elements": "geometry.fill.pattern",
                        "stylers": [
                            {
                                "color": "#919191"
                            },
                            {
                                "opacity": 0,
                                "zoom": 0
                            },
                            {
                                "opacity": 0,
                                "zoom": 1
                            },
                            {
                                "opacity": 0,
                                "zoom": 2
                            },
                            {
                                "opacity": 0,
                                "zoom": 3
                            },
                            {
                                "opacity": 0,
                                "zoom": 4
                            },
                            {
                                "opacity": 0,
                                "zoom": 5
                            },
                            {
                                "opacity": 0,
                                "zoom": 6
                            },
                            {
                                "opacity": 0,
                                "zoom": 7
                            },
                            {
                                "opacity": 0,
                                "zoom": 8
                            },
                            {
                                "opacity": 0,
                                "zoom": 9
                            },
                            {
                                "opacity": 0,
                                "zoom": 10
                            },
                            {
                                "opacity": 0,
                                "zoom": 11
                            },
                            {
                                "opacity": 0,
                                "zoom": 12
                            },
                            {
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "transit_line",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#919191"
                            },
                            {
                                "scale": 0.4
                            },
                            {
                                "opacity": 0,
                                "zoom": 0
                            },
                            {
                                "opacity": 0,
                                "zoom": 1
                            },
                            {
                                "opacity": 0,
                                "zoom": 2
                            },
                            {
                                "opacity": 0,
                                "zoom": 3
                            },
                            {
                                "opacity": 0,
                                "zoom": 4
                            },
                            {
                                "opacity": 0,
                                "zoom": 5
                            },
                            {
                                "opacity": 0,
                                "zoom": 6
                            },
                            {
                                "opacity": 0,
                                "zoom": 7
                            },
                            {
                                "opacity": 0,
                                "zoom": 8
                            },
                            {
                                "opacity": 0,
                                "zoom": 9
                            },
                            {
                                "opacity": 0,
                                "zoom": 10
                            },
                            {
                                "opacity": 0,
                                "zoom": 11
                            },
                            {
                                "opacity": 0,
                                "zoom": 12
                            },
                            {
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "water",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#242827",
                                "zoom": 0
                            },
                            {
                                "color": "#242827",
                                "zoom": 1
                            },
                            {
                                "color": "#242827",
                                "zoom": 2
                            },
                            {
                                "color": "#242827",
                                "zoom": 3
                            },
                            {
                                "color": "#242827",
                                "zoom": 4
                            },
                            {
                                "color": "#242827",
                                "zoom": 5
                            },
                            {
                                "color": "#242827",
                                "zoom": 6
                            },
                            {
                                "color": "#242827",
                                "zoom": 7
                            },
                            {
                                "color": "#222625",
                                "zoom": 8
                            },
                            {
                                "color": "#212524",
                                "zoom": 9
                            },
                            {
                                "color": "#1f2322",
                                "zoom": 10
                            },
                            {
                                "color": "#1e2221",
                                "zoom": 11
                            },
                            {
                                "color": "#1e2120",
                                "zoom": 12
                            },
                            {
                                "color": "#1d201f",
                                "zoom": 13
                            },
                            {
                                "color": "#1c1f1e",
                                "zoom": 14
                            },
                            {
                                "color": "#1b1d1d",
                                "zoom": 15
                            },
                            {
                                "color": "#191c1b",
                                "zoom": 16
                            },
                            {
                                "color": "#181b1a",
                                "zoom": 17
                            },
                            {
                                "color": "#171919",
                                "zoom": 18
                            },
                            {
                                "color": "#161818",
                                "zoom": 19
                            },
                            {
                                "color": "#141616",
                                "zoom": 20
                            },
                            {
                                "color": "#131515",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "water",
                        "elements": "geometry",
                        "types": "polyline",
                        "stylers": [
                            {
                                "opacity": 0.4,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.4,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.6,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.8,
                                "zoom": 5
                            },
                            {
                                "opacity": 1,
                                "zoom": 6
                            },
                            {
                                "opacity": 1,
                                "zoom": 7
                            },
                            {
                                "opacity": 1,
                                "zoom": 8
                            },
                            {
                                "opacity": 1,
                                "zoom": 9
                            },
                            {
                                "opacity": 1,
                                "zoom": 10
                            },
                            {
                                "opacity": 1,
                                "zoom": 11
                            },
                            {
                                "opacity": 1,
                                "zoom": 12
                            },
                            {
                                "opacity": 1,
                                "zoom": 13
                            },
                            {
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "bathymetry",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "hue": "#242827"
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": [
                                "industrial",
                                "construction_site"
                            ]
                        },
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#3e4140",
                                "zoom": 0
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 1
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 2
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 3
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 4
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 5
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 6
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 7
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 8
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 9
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 10
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 11
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 12
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 13
                            },
                            {
                                "color": "#393c3b",
                                "zoom": 14
                            },
                            {
                                "color": "#343736",
                                "zoom": 15
                            },
                            {
                                "color": "#333635",
                                "zoom": 16
                            },
                            {
                                "color": "#323534",
                                "zoom": 17
                            },
                            {
                                "color": "#323434",
                                "zoom": 18
                            },
                            {
                                "color": "#313333",
                                "zoom": 19
                            },
                            {
                                "color": "#303232",
                                "zoom": 20
                            },
                            {
                                "color": "#2f3131",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "transit",
                            "none": [
                                "transit_location",
                                "transit_line",
                                "transit_schema",
                                "is_unclassified_transit"
                            ]
                        },
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#3e4140",
                                "zoom": 0
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 1
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 2
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 3
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 4
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 5
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 6
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 7
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 8
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 9
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 10
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 11
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 12
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 13
                            },
                            {
                                "color": "#393c3b",
                                "zoom": 14
                            },
                            {
                                "color": "#343736",
                                "zoom": 15
                            },
                            {
                                "color": "#333635",
                                "zoom": 16
                            },
                            {
                                "color": "#323534",
                                "zoom": 17
                            },
                            {
                                "color": "#323434",
                                "zoom": 18
                            },
                            {
                                "color": "#313333",
                                "zoom": 19
                            },
                            {
                                "color": "#303232",
                                "zoom": 20
                            },
                            {
                                "color": "#2f3131",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "fence",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#484b4a"
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 0
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 1
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 2
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 3
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 4
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 5
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 6
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 7
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 8
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 9
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 10
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 11
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 12
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 13
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 14
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 15
                            },
                            {
                                "opacity": 0.75,
                                "zoom": 16
                            },
                            {
                                "opacity": 0.45,
                                "zoom": 17
                            },
                            {
                                "opacity": 0.45,
                                "zoom": 18
                            },
                            {
                                "opacity": 0.45,
                                "zoom": 19
                            },
                            {
                                "opacity": 0.45,
                                "zoom": 20
                            },
                            {
                                "opacity": 0.45,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "medical",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#3e4140",
                                "zoom": 0
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 1
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 2
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 3
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 4
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 5
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 6
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 7
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 8
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 9
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 10
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 11
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 12
                            },
                            {
                                "color": "#3e4140",
                                "zoom": 13
                            },
                            {
                                "color": "#393c3b",
                                "zoom": 14
                            },
                            {
                                "color": "#343736",
                                "zoom": 15
                            },
                            {
                                "color": "#333635",
                                "zoom": 16
                            },
                            {
                                "color": "#323534",
                                "zoom": 17
                            },
                            {
                                "color": "#323434",
                                "zoom": 18
                            },
                            {
                                "color": "#313333",
                                "zoom": 19
                            },
                            {
                                "color": "#303232",
                                "zoom": 20
                            },
                            {
                                "color": "#2f3131",
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "beach",
                        "elements": "geometry",
                        "stylers": [
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 0
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 1
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 2
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 3
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 4
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 5
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 6
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 7
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 8
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 9
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 10
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 11
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.3,
                                "zoom": 12
                            },
                            {
                                "color": "#3e4140",
                                "opacity": 0.65,
                                "zoom": 13
                            },
                            {
                                "color": "#393c3b",
                                "opacity": 1,
                                "zoom": 14
                            },
                            {
                                "color": "#343736",
                                "opacity": 1,
                                "zoom": 15
                            },
                            {
                                "color": "#333635",
                                "opacity": 1,
                                "zoom": 16
                            },
                            {
                                "color": "#323534",
                                "opacity": 1,
                                "zoom": 17
                            },
                            {
                                "color": "#323434",
                                "opacity": 1,
                                "zoom": 18
                            },
                            {
                                "color": "#313333",
                                "opacity": 1,
                                "zoom": 19
                            },
                            {
                                "color": "#303232",
                                "opacity": 1,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3131",
                                "opacity": 1,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": {
                            "all": [
                                "is_tunnel",
                                "path"
                            ]
                        },
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#282a2a"
                            },
                            {
                                "opacity": 0.3
                            }
                        ]
                    },
                    {
                        "tags": {
                            "all": [
                                "is_tunnel",
                                "path"
                            ]
                        },
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "opacity": 0
                            }
                        ]
                    },
                    {
                        "tags": "road_limited",
                        "elements": "geometry.fill",
                        "stylers": [
                            {
                                "color": "#161818"
                            },
                            {
                                "scale": 0,
                                "zoom": 0
                            },
                            {
                                "scale": 0,
                                "zoom": 1
                            },
                            {
                                "scale": 0,
                                "zoom": 2
                            },
                            {
                                "scale": 0,
                                "zoom": 3
                            },
                            {
                                "scale": 0,
                                "zoom": 4
                            },
                            {
                                "scale": 0,
                                "zoom": 5
                            },
                            {
                                "scale": 0,
                                "zoom": 6
                            },
                            {
                                "scale": 0,
                                "zoom": 7
                            },
                            {
                                "scale": 0,
                                "zoom": 8
                            },
                            {
                                "scale": 0,
                                "zoom": 9
                            },
                            {
                                "scale": 0,
                                "zoom": 10
                            },
                            {
                                "scale": 0,
                                "zoom": 11
                            },
                            {
                                "scale": 0,
                                "zoom": 12
                            },
                            {
                                "scale": 0.1,
                                "zoom": 13
                            },
                            {
                                "scale": 0.2,
                                "zoom": 14
                            },
                            {
                                "scale": 0.3,
                                "zoom": 15
                            },
                            {
                                "scale": 0.5,
                                "zoom": 16
                            },
                            {
                                "scale": 0.6,
                                "zoom": 17
                            },
                            {
                                "scale": 0.69,
                                "zoom": 18
                            },
                            {
                                "scale": 0.7,
                                "zoom": 19
                            },
                            {
                                "scale": 0.74,
                                "zoom": 20
                            },
                            {
                                "scale": 0.8,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "road_limited",
                        "elements": "geometry.outline",
                        "stylers": [
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 0
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 1
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 2
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 3
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 4
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 5
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 6
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 7
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 8
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 9
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 10
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 11
                            },
                            {
                                "color": "#636967",
                                "scale": 0.9,
                                "zoom": 12
                            },
                            {
                                "color": "#636967",
                                "scale": 0.1,
                                "zoom": 13
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.2,
                                "zoom": 14
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.3,
                                "zoom": 15
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.5,
                                "zoom": 16
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.6,
                                "zoom": 17
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.75,
                                "zoom": 18
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.76,
                                "zoom": 19
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.79,
                                "zoom": 20
                            },
                            {
                                "color": "#2f3232",
                                "scale": 0.86,
                                "zoom": 21
                            }
                        ]
                    },
                    {
                        "tags": "transit_stop",
                        "elements": "label.icon",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "secondary-color": "#a7aead"
                            },
                            {
                                "tertiary-color": "#a8adac"
                            }
                        ]
                    },
                    {
                        "tags": "entrance",
                        "elements": "label.text.fill",
                        "stylers": [
                            {
                                "color": "#b5bab9"
                            },
                            {
                                "opacity": 1
                            }
                        ]
                    },
                    {
                        "tags": "entrance",
                        "elements": "label.text.outline",
                        "stylers": [
                            {
                                "color": "#0c0d0d"
                            },
                            {
                                "opacity": 0.5
                            }
                        ]
                    },
                    {
                        "tags": {
                            "any": "landcover",
                            "none": "vegetation"
                        },
                        "stylers": {
                            "visibility": "off"
                        }
                    }
                ]
            });
            myMap.addChild(layer)
                .addChild(new YMapFeatureDataSource({id: 'my-source'}))
                .addChild(new YMapLayer({source: 'my-source', type: 'markers', zIndex: 1800}));

            currentCityMap = city_name;
            console.log(currentCityMap);
            console.log(city_name);
            console.log(firstInitCity);
            getListPoints(myMap, city_name);

            updateSeceltGeo(currentCityMap);

            // Обрабатываем нажатие на Ctrl
            // $(document).keydown(function(e) {
            //     if (e.which === 17 && !ctrlKey) { // Ctrl нажат: включаем масштабирование мышью
            //         ctrlKey = true;
            //         myMap.setBehaviors(['drag', 'scrollZoom']);
            //         console.log('ctrlKey вкл!');
            //     }
            // });
            // $(document).keyup(function(e) { // Ctrl не нажат: выключаем масштабирование мышью
            //     if (e.which === 17) {
            //         ctrlKey = false
            //         myMap.setBehaviors(['drag']);
            //         console.log('ctrlKey выкл!');
            //     }
            // });

        }
    });
}

function updateSeceltGeo(currentCityMap = '', selectCountry = '') {

    console.log(AR_CODE_COUNTRY);
    console.log(AR_CITY_IN_COUNTRY);
    currentCountry_id = AR_CODE_COUNTRY[currentCountry].ID;

    var mapFilterGeoCity = $('.map-filter-geo-city');
    // mapFilterGeoCity.selectpicker('destroy');
    //mapFilterGeoCity.parsley('destroy');

    // if(choices != ''){
    //     choices.destroy();
    // }


    mapFilterGeoCity.empty();
    mapFilterGeoCity.append('<option value="all">Все города</option>');
    $.each(AR_CITY_IN_COUNTRY[currentCountry_id], function (index, value) {
        // if(currentCityMap == value.NAME){
        //  console.log(value);
        // }
        mapFilterGeoCity.append('<option value="' + value.NAME + '">' + value.NAME + '</option>');
    })

    if (currentCity == undefined || currentCity == '') {
        currentCityMap = 'all';
    }
    mapFilterGeoCity.find('option:contains("' + currentCityMap + '")').prop('selected', true);
    console.log('ТУТУТТУ updateSeceltGeo 2');
    //mapFilterGeoCity.selectpicker();
    // choices.init();
    // choices = new Choices("select.js-custom-select-new", {
    //     itemSelectText: "",
    //     shouldSort: false,
    //     shouldSortItems: false
    // });

    mapFilterGeoCity.customSelect('reset');

    if(!choices_event_flag){
        // choices_event_flag = true;
        // choices.passedElement.element.addEventListener('change', event => {
        //     console.log(' change choices');
        //     console.log(event.detail.value);
        //
        //     getListPoints(myMap, event.detail.value);
        //
        //     // if (event.detail.value === 'Parent choice 2') {
        //     //     child.enable();
        //     // } else {
        //     //     child.disable();
        //     // }
        // });
    }

}


function getListPoints(myMap, city_name, list_id_brend = [], list_categories = ['distributor']) {

    // console.log(city_name);
    currentCityMap = city_name;
    // console.log(AR_CITY);
    // console.log(AR_CODE_COUNTRY);
    // console.log(AR_CITY_IN_COUNTRY);
    // Получаем тип формат магазинов
    //var formatType = $("input[name='format']:checked").val();
    var formatType = $("input[name='format']").val();

    console.log("format: "+formatType);
    console.log("list: "+list_categories);

    $('.map-points-list .map-points-item').remove();
    // Получаем ID города
    var selectCity = AR_CITY[city_name];
    currentCity = selectCity;
    var currentCountry_id = '';

    // console.log('currentCountry');
    // console.log(currentCountry);

    let first_city_name;
    if (currentCountry != '' && currentCountry != 'rossiya') {
        //AR_CODE_COUNTRY
        if(city_name=='' || city_name=='all') {
            first_city_name = 'all';
        }
        // city_name = AR_CODE_COUNTRY[currentCountry].NAME;
        currentCountry_id = AR_CODE_COUNTRY[currentCountry].ID;
        selectCity = '';
    }

    if (selectCity == undefined && currentCountry == 'rossiya') {
        // Сменили страницу и выбрали Россию
        city_name = 'all';
    }
    if (city_name == 'all') {
        first_city_name = city_name;
        city_name = AR_CODE_COUNTRY[currentCountry].NAME;
        currentCountry_id = AR_CODE_COUNTRY[currentCountry].ID;
        selectCity = '';
    }
    console.log('selectCity');
    console.log(selectCity);
    console.log('city_name');
    console.log(city_name);
    console.log('currentCountry_id');
    console.log(currentCountry_id);


    var resultList = {};
    linkPointsList = [];
    groupPointsList = [];
    flag_all_point = true;

    var allCountPoint = 0;

    allCOORDSPoints = [];
    $.each(ALL_POINT, function (index, value) {
        $.each(value, function (index_point, value_point) {
            if (formatType == 'online') {
                if (value_point.INTERNET == 'online') {
                    if (!resultList[index]) {
                        resultList[index] = [];
                    }
                    resultList[index][resultList[index].length] = value_point;
                    allCountPoint++;
                }
            } else {
                if (
                    (currentCountry_id != '' && first_city_name == 'all' && value_point.COUNTRY_ID == currentCountry_id) ||
                    (currentCountry_id != '' && first_city_name != 'all' && value_point.CITY_NAME == city_name) ||
                    (selectCity != '' && value_point.PROPERTY_CITY_VALUE == selectCity.ID)
                ) {
                    if (value_point.PROPERTY_COORDS_VALUE) {
                        var flag_categories = true;
                        if (list_categories.length > 0) {
                            var flag_categories = false;
                            $.each(list_categories, function (index_categories, value_categories) {
                                if ($.inArray(value_categories, value_point.TYPE) >= 0) {
                                    flag_categories = true;
                                    return false;
                                }
                            });
                        }
                        if(flag_categories) {
                            if (!resultList[index]) {
                                resultList[index] = [];
                            }
                            resultList[index][resultList[index].length] = value_point;
                            allCountPoint++;

                            $.each(value_point.COORDS, function (index_COORDS, value_COORDS) {
                                allCOORDSPoints[allCOORDSPoints.length] = {
                                    id: value_point.ID,
                                    coords: value_COORDS,
                                    name: value_point.NAME,
                                    text: value_point.COU_NAME + ", " + value_point.CITY_NAME + ", " + value_point.PROPERTY_ADDRESS_VALUE + ", " + value_point.PROPERTY_PHONE_VALUE,
                                };
                            })

                            linkPointsList[value_point.ID] = value_point.COORDS_ID;
                        }
                    }
                }
            }

        });
    });
    createListPoints(resultList);
    // customScrollEvent();
    if (allCOORDSPoints.length > 0) {
        addPointsMap(allCOORDSPoints);
    } else {
        // Почистить карты
        // Убираем старые точки
        if(myMap.geoObjects) {
            myMap.geoObjects.removeAll();
        }
    }
    searchMapOnline($('#find-map').val());


    // Грузим список
}


function createListPoints(resultList) {
    var card_list_block = $('.map-points-list');

    // card_list_block.append('<tr><th>Название</th><th>Город</th><th>Адрес</th><th>Сайт</th></tr>');

    $(".map-points-list").animate({scrollTop: 0}, 1);

    $.each(resultList, function (index1, value1) {
        var mainId = '';
        var cityArr = [];
        $.each(value1, function (index, value) {
            if (!cityArr.includes(value.CITY_NAME)) {
                cityArr.push(value.CITY_NAME)
                mainId = value.ID;
                groupPointsList[mainId] = [];



                var templet = '<tr class="map-points-item" data-is-points="' + value.ID + '">';
                templet += '<td class="online-first-child">' + value.NAME + '</td>';
                templet += '<td>';


                // templet += '<div class="map__offices-card-text online-hide">';
                // if (value.COU_NAME) {
                //     templet += value.COU_NAME;
                // }
                // templet += '</div>';
                if (value.CITY_NAME) {
                    templet += value.CITY_NAME;
                }
                templet += '</td>';

                templet += '<td>';
                templet += '<div class="list-contacts online-hide">';
                /*if (value1.length > 1) {
                    templet += ' <div data-href="' + value.ID + '" data-company-name="' + value.NAME + '" class="shops__results-card-title-more-link js-shop-details-open">Подробнее</div>';
                }*/

                if (value.PROPERTY_ADDRESS_VALUE) {
                    var addressArr = [value.PROPERTY_ADDRESS_VALUE];
                    $.each(value1, function (indexC, valueC) {
                        if(valueC.ID!=value.ID && valueC.CITY_NAME==value.CITY_NAME && !addressArr.includes(valueC.PROPERTY_ADDRESS_VALUE)){
                            addressArr.push(valueC.PROPERTY_ADDRESS_VALUE)
                        }
                    })
                    if (addressArr.length == 1) {
                        templet += '<div class="map__offices-card-info-link">' +
                            '<svg width="14" height="14" aria-hidden="true" class="icon"><use xlink:href="/local/templates/trialli/img/s-icons.svg#location"></use></svg>'+
                            '<span>' + value.PROPERTY_ADDRESS_VALUE + '</span></div>';
                    } else {
                        templet += '<div class="map-points-all-address map__offices-card-info-link" data-href="' + value.ID + '" data-city-name="' + value.CITY_NAME + '" data-company-name="' + value.NAME + '">' +
                            '<svg width="14" height="14" aria-hidden="true" class="icon"><use xlink:href="/local/templates/trialli/img/s-icons.svg#location"></use></svg>' +
                            'Показать все адреса</div>';
                    }
                }
                if (value.PROPERTY_PHONE_VALUE) {
                    templet += '<div class="map__offices-card-info-link">' +
                        '<svg width="14" height="14" aria-hidden="true" class="icon"><use xlink:href="/local/templates/trialli/img/s-icons.svg#phone2"></use></svg>' +
                        '<span>' + value.PROPERTY_PHONE_VALUE + '</span></div>';
                }
                /*if (value1.length > 1) {
                    templet += '<div data-href="' + value.ID + '" data-company-name="' + value.NAME + '" class="shops__results-card-additional-info js-shop-details-open">Дополнительная информация</div>';
                }*/
                templet += '</td>';

                templet += '<td>';
                if (value.PROPERTY_SITE_VALUE) {
                    templet += '<a class="map__offices-card-info-link" target="_blank" rel="nofollow" href="https://' + value.PROPERTY_SITE_VALUE + '">' +
                        //     '<svg width="14" height="14" aria-hidden="true" class="icon-offices-phone"><use xlink:href="#offices-www"></use></svg>' +
                        '' + value.PROPERTY_SITE_VALUE + '</a>';
                }
                templet += '</td>';

                if(value.INTERNET=="online"){
                    templet += '<td class="block-event-map-view online-hide" >';
                }
                else{
                    templet += '<td class="block-event-map-view online-hide" ><span class="event-map-view" data-is-points="' + value.ID + '">Показать на карте</span>';
                }
                templet += '</td>';

                templet += '</tr>';
                card_list_block.append(templet);
            } else {
                groupPointsList[mainId][groupPointsList[mainId].length] = value.ID;
            }
        });
        return true;
    })
}

async function addPointsMap(MapPoints, focus_one = []) {
    const {YMapDefaultMarker} = await ymaps3.import('@yandex/ymaps3-markers@0.0.1');
    // Убираем старые точки
    if(pointsCollection){
        myMap.removeChild(pointsCollection);
    }
    pointsCollection = new ymaps3.YMapCollection();

    var myGeoObjects = [];
    var dooblePoints = [];
    var unical = '';
    for (var i = 0; i < MapPoints.length; i++) {

        coordsInit = MapPoints[i].coords;
        unical = coordsInit[0]+'.'+coordsInit[1];
        //if($.inArray( unical, dooblePoints ) != '-1'){
        if(dooblePoints[unical]){
            dooblePoints[unical] = dooblePoints[unical]+1;
        } else {
            dooblePoints[unical] = 1;
        }
    }


    const {YMapClusterer, clusterByGrid} = await ymaps3.import('@yandex/ymaps3-clusterer@0.0.1');
    const marker = (feature) =>
        new ymaps3.YMapMarker(
            {
                coordinates: feature.geometry.coordinates,
                source: 'my-source'
            },
            pin(feature).cloneNode(true)
        );
    const cluster = (coordinates, features) => {
        let clLenght = clusters.length;
        clusters[clLenght]=features;
        return new ymaps3.YMapMarker(
            {
                coordinates,
                source: 'my-source'
            },
            circle(features,clLenght).cloneNode(true)
        );
    }
    function circle(features,clLenght) {
        let count = features.length;
        const circle = document.createElement('div');
        circle.classList.add('circle');
        circle.innerHTML = `
        <div class="circle-content" data-id="${clLenght}">
            <span class="circle-text">${count}</span>
        </div>
    `;
        return circle;
    }
    function pin(feature) {
        const contentPin = document.createElement('div');
        contentPin.classList.add('map_pin');
        let name = feature.properties.name;
        let desc = feature.properties.desc;
        contentPin.innerHTML = '<img class="" src="pin.svg"/>' +
            '<div class="card-map" style="left: -166px; top: -120px;">' +
            '<button class="card-map__close">×</button>' +
            '<div class="card-map__body">' +
            `<div class="card-map__title">${name}</div>` +
            `<div class="card-map__desc">${desc}</div>` +
            '</div>' +
            '</div>';
        return contentPin;
    }

    const points = MapPoints.map((point, i) => ({
        type: 'Feature',
        id: i,
        geometry: {coordinates: [point.coords[1],point.coords[0]]},
        properties: {name: point.name,desc:point.text}
    }));

    const clusterer = new YMapClusterer({
        method: clusterByGrid({gridSize: 128}),
        features: points,
        marker,
        cluster
    });
    pointsCollection.addChild(clusterer);
    myMap.addChild(pointsCollection);
    let bounds = _getClusterBounds(clusterer._props.features);
    let x = bounds[0][0] + (bounds[1][0] - bounds[0][0]) / 2;
    let y = bounds[0][1] + (bounds[1][1] - bounds[0][1]) / 2;
    let center = [x, y];
    myMap.setLocation({
        center: center,
        zoom: getScale(bounds,myMap,true,true)
    });

    return;
    if (focus_one.length > 0) {
        setTimeout(function () {
            myMap.setCenter(focus_one, 15);
        }, 500)
    }
}





function _getClusterBounds(features) {
    var x1 = Infinity,
        x2 = 0,
        y1 = Infinity,
        y2 = 0;

    for (var i = 0; i < features.length; i++) {
        var prop = features[i];
        x1 = Math.min(prop.geometry.coordinates[0], x1);
        x2 = Math.max(prop.geometry.coordinates[0], x2);
        y1 = Math.min(prop.geometry.coordinates[1], y1);
        y2 = Math.max(prop.geometry.coordinates[1], y2);
    }
    return [[x1, y1], [x2, y2]];
}



/**
 * Получение масштаба
 * @param {[Array, Array]} bounds
 * @param {YMap} map
 * @param {Boolean} inscribe вписывать область в карту
 * @param {Boolean} floor округляем результат в меньшую сторону
 * @returns {Number}
 */
function getScale(bounds, map, inscribe, floor) {
    if (typeof inscribe === "undefined") {
        inscribe = true;
    }
    if (typeof floor === "undefined") {
        floor = false;
    }
    var pixelBounds = toGlobalPixelBounds(bounds, 0);
    // 1e-10 чтобы не было деления на 0
    var deltaX = Math.max(Math.abs(pixelBounds[1][0] - pixelBounds[0][0]), 1e-10);
    var deltaY = Math.max(Math.abs(pixelBounds[1][1] - pixelBounds[0][1]), 1e-10);
    var logX = Math.log(map.size.x / deltaX) * Math.LOG2E;
    var logY = Math.log(map.size.y / deltaY) * Math.LOG2E;
    var result = Math.min(Math.max(0, inscribe ? Math.min(logX, logY) : Math.max(logX, logY)), map.zoomRange.max);
    return floor ? Math.floor(result + 1e-10) : result;
}
function toGlobalPixelBounds(geoBounds, zoom) {
    if (typeof zoom === "undefined") {
        zoom = 0;
    }

    var lowerCorner = toGlobalPixels(geoBounds[0], zoom);
    var upperCorner = toGlobalPixels(geoBounds[1], zoom);
    var projectionCycled = [true, false];
    var worldSize = calculateWorldSize(zoom);
    var result = [lowerCorner.slice(), upperCorner.slice()];
    if (lowerCorner[0] > upperCorner[0]) {
        if (projectionCycled[0]) {
            result[0][0] = lowerCorner[0];
            result[1][0] = upperCorner[0] + worldSize;
        } else {
            result[0][0] = upperCorner[0];
            result[1][0] = lowerCorner[0];
        }
    }
    if (lowerCorner[1] > upperCorner[1]) {
        if (projectionCycled[1]) {
            result[0][1] = lowerCorner[1];
            result[1][1] = upperCorner[1] + worldSize;
        } else {
            result[0][1] = upperCorner[1];
            result[1][1] = lowerCorner[1];
        }
    }
    return result;
}

function toGlobalPixels(point, zoom) {
    var radius = 6378137;
    var equator = 2 * Math.PI * radius;
    var subequator = 1 / equator;
    var pixelsPerMeter = 256 * subequator;
    var halfEquator = equator / 2;
    var currentZoom = 0;

    if (zoom != currentZoom) {
        pixelsPerMeter = Math.pow(2, zoom + 8) * subequator;
        currentZoom = zoom;
    }

    var mercatorCoords = geoToMercator(point);
    return [
        (halfEquator + mercatorCoords[0]) * pixelsPerMeter,
        (halfEquator - mercatorCoords[1]) * pixelsPerMeter
    ];
}

function geoToMercator(geo) {
    return [
        longitudeToX(geo[0]),
        latitudeToY(geo[1])
    ];
}
;

function longitudeToX(lng) {
    var radius = 6378137;
    var c_pi180 = Math.PI / 180;
    var longitude = cycleRestrict(lng * c_pi180, -Math.PI, Math.PI);
    return radius * longitude;
}

function latitudeToY(lat) {
    var radius = 6378137;
    var e = 0.0818191908426;
    var c_pi180 = Math.PI / 180;
    var c_180pi = 180 / Math.PI;
    var epsilon = 1e-10;
    // epsilon чтобы не получить (-)Infinity
    var latitude = restrict(lat, -90 + epsilon, 90 - epsilon) * c_pi180;
    var esinLat = e * Math.sin(latitude);

    // Для широты -90 получается 0, и в результате по широте выходит -Infinity
    var tan_temp = Math.tan(Math.PI * 0.25 + latitude * 0.5);
    var pow_temp = Math.pow(Math.tan(Math.PI * 0.25 + Math.asin(esinLat) * 0.5), e);
    var U = tan_temp / pow_temp;

    return radius * Math.log(U);
}

function restrict(value, min, max) {
    return Math.max(Math.min(value, max), min);
}
function cycleRestrict(value, min, max) {
    if (value == Number.POSITIVE_INFINITY) {
        return max;
    } else if (value == Number.NEGATIVE_INFINITY) {
        return min;
    }
    return value - Math.floor((value - min) / (max - min)) * (max - min);
}
function calculateWorldSize(zoom) {
    return Math.pow(2, zoom + 8);
}
function searchMapOnline(search) {
    search = search.toLowerCase();
    var blockItems = $('.map-points-list .map-points-item');
    if(search != ''){
        blockItems.each(function(i, obj) {
            var textName = $(this).find('.online-first-child').text().toLowerCase();
            if(textName.indexOf(search) != -1){
                $(this).show();
            } else {
                $(this).hide();
            }
        });
    } else {
        blockItems.show();
    }
}


$(document).on('click', '.modal-header .close', function (event) {
    $(this).parents('.modal-where-buy').hide();
})

$(document).on('click', '.map-points-all-address', function (event) {
    event.preventDefault();
    var hash = $(this).attr('data-href');
    var company_name = $(this).attr('data-company-name');
    var city_name = $(this).attr('data-city-name');

    // Проверим есть ли такая модаль
    if ($('#' + hash).length > 0) {
        var newModal = $('#' + hash);

        //newModal.addClass("open");
        newModal.show();
    } else {
        var prop_info = {
            1: {
                name: 'Адрес',
                value: 'PROPERTY_ADDRESS_VALUE',
            },
            2: {
                name: 'Телефон',
                value: 'PROPERTY_PHONE_VALUE',
            },
            3: {
                name: 'Сайт',
                value: 'PROPERTY_SITE_VALUE',
            },
        };
        // Ищем компанию и все её данные
        if (ALL_POINT[company_name]) {
            //$("#modal-temp").clone().attr('id', hash).appendTo(".shops__modals");
            $("#modal-temp").clone().attr('id', hash).insertAfter("#modal-temp");
            var newModal = $('#' + hash);
            newModal.find('.modal-company-name').text(company_name);
            var companySite = '';
            $.each(ALL_POINT[company_name], function (index, value) {

                if (value.CITY_NAME == city_name) {

                    var newPointAdrress = '<div class="modal-company-row">';

                    $.each(prop_info, function (key, prop_value) {
                        if (prop_value.name == 'Сайт') {
                            if (companySite == '') {
                                companySite = '<a target="_blank" href="https://' + value[prop_value.value] + '">' + value[prop_value.value] + '</a>';
                            }

                            //newPointAdrress += '<div class="shops__modal-info-item"><div class="shops__modal-info-item-key">' + prop_value.name + '</div><div class="shops__modal-info-item-value"></div></div>';

                        } else if (prop_value.value != '' && prop_value.name == 'Адрес') {
                            newPointAdrress += '<div class="modal-company-address">' + city_name + ', ' + value[prop_value.value] + '</div>';
                        } else if (prop_value.value != '' && prop_value.name == 'Телефон') {
                            newPointAdrress += '<div class="modal-company-phone">' + value[prop_value.value] + '</div>';
                        } else {
                            newPointAdrress += '<div class="shops__modal-info-item"><div class="shops__modal-info-item-key">' + prop_value.name + '</div><div class="shops__modal-info-item-value"></div></div>';
                        }
                    })

                    newPointAdrress += '</div>';
                    newModal.find('.js-add-info-company').append(newPointAdrress);
                }

            });

            newModal.find('.modal-company-site').html(companySite);
            newModal.show();
        }
    }
})

