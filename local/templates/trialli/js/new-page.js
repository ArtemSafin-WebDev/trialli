(function () {
  const sliderElement = document.querySelector(".new-page-news__slider");
  const prevBtn = document.querySelector(".new-page-news__nav-btn--prev");
  const nextBtn = document.querySelector(".new-page-news__nav-btn--next");

  if (!sliderElement || typeof Swiper === "undefined") {
    return;
  }

  const slider = new Swiper(sliderElement, {
    init: false,
    speed: 550,
    spaceBetween: 16,
    slidesPerView: "auto",
    watchOverflow: false,
    navigation: {
      prevEl: prevBtn,
      nextEl: nextBtn,
    },
  });

  function syncFades(swiperInstance) {
    const target = swiperInstance || slider;
    const noOverflow =
      Math.abs(target.maxTranslate() - target.minTranslate()) < 1;
    const atStart = noOverflow || target.isBeginning;
    const atEnd = noOverflow || target.isEnd;

    sliderElement.classList.toggle("is-at-start", atStart);
    sliderElement.classList.toggle("is-at-end", atEnd);
  }

  slider.on("init", syncFades);
  slider.on(
    "slideChange transitionEnd reachBeginning reachEnd fromEdge resize",
    syncFades,
  );

  window.addEventListener("resize", function () {
    slider.update();
    syncFades();
  });

  slider.init();
})();
