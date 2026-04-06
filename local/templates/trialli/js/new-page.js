(function () {
  function fallbackCopyText(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "absolute";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(area);
    return copied;
  }

  function copyText(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function" &&
      window.isSecureContext
    ) {
      return navigator.clipboard
        .writeText(text)
        .then(function () {
          return true;
        })
        .catch(function () {
          return fallbackCopyText(text);
        });
    }

    return Promise.resolve(fallbackCopyText(text));
  }

  function initSkuCopyButtons() {
    const skuButtons = document.querySelectorAll(
      ".product-card__sku-row[data-copy-text]",
    );

    skuButtons.forEach(function (button) {
      if (button.dataset.copyBound === "1") {
        return;
      }

      button.dataset.copyBound = "1";
      button.addEventListener("click", function () {
        const text = button.dataset.copyText;

        if (!text) {
          return;
        }

        copyText(text);
      });
    });
  }

  initSkuCopyButtons();

  if (typeof Swiper === "undefined") {
    return;
  }

  function initProductCardGalleries() {
    const productCards = document.querySelectorAll(".product-card");

    productCards.forEach(function (card) {
      const visual = card.querySelector(".product-card__visual");
      const mainImage = visual && visual.querySelector(".product-card__image");
      const thumbsElement = visual && visual.querySelector(".product-card__thumbs");

      if (!visual || !mainImage || !thumbsElement) {
        return;
      }

      if (visual.querySelector(".product-card__gallery-main")) {
        return;
      }

      const thumbItems = Array.from(
        thumbsElement.querySelectorAll(".product-card__thumb"),
      );

      const slideSources = thumbItems
        .map(function (thumbItem) {
          const thumbImage =
            thumbItem.tagName === "IMG"
              ? thumbItem
              : thumbItem.querySelector("img");

          return thumbImage ? thumbImage.getAttribute("src") : null;
        })
        .filter(Boolean);

      if (!slideSources.length && mainImage.getAttribute("src")) {
        slideSources.push(mainImage.getAttribute("src"));
      }

      if (!slideSources.length) {
        return;
      }

      const mainSliderElement = document.createElement("div");
      mainSliderElement.className = "product-card__gallery-main swiper";

      const mainSliderWrapper = document.createElement("div");
      mainSliderWrapper.className = "swiper-wrapper";

      slideSources.forEach(function (src) {
        const slide = document.createElement("div");
        slide.className = "swiper-slide";

        const image = document.createElement("img");
        image.className = "product-card__image";
        image.src = src;
        image.alt = mainImage.alt;
        image.loading = "lazy";

        slide.appendChild(image);
        mainSliderWrapper.appendChild(slide);
      });

      mainSliderElement.appendChild(mainSliderWrapper);
      visual.insertBefore(mainSliderElement, thumbsElement);
      mainImage.remove();

      const thumbsWrapper = document.createElement("div");
      thumbsWrapper.className = "swiper-wrapper";

      thumbItems.forEach(function (thumbItem) {
        const thumbSlide = document.createElement("div");
        thumbSlide.className = "swiper-slide";
        thumbSlide.appendChild(thumbItem);
        thumbsWrapper.appendChild(thumbSlide);
      });

      thumbsElement.innerHTML = "";
      thumbsElement.classList.add("swiper", "product-card__thumbs-swiper");
      thumbsElement.removeAttribute("aria-hidden");
      thumbsElement.appendChild(thumbsWrapper);

      const thumbsSwiper = new Swiper(thumbsElement, {
        slidesPerView: "auto",
        spaceBetween: 8,
        watchSlidesProgress: true,
        slideToClickedSlide: true,
        allowTouchMove: false,
        nested: true,
      });

      new Swiper(mainSliderElement, {
        speed: 450,
        effect: "fade",
        fadeEffect: {
          crossFade: true,
        },
        nested: true,
        thumbs: {
          swiper: thumbsSwiper,
        },
      });
    });
  }

  initProductCardGalleries();

  const sliderConfigs = [
    {
      sliderSelector: ".weekly-products__slider",
      prevSelector: ".weekly-products__nav-btn--prev",
      nextSelector: ".weekly-products__nav-btn--next",
      hasStartFade: true,
      hasEndFade: true,
    },
    {
      sliderSelector: ".news-slider__slider",
      prevSelector: ".news-slider__nav-btn--prev",
      nextSelector: ".news-slider__nav-btn--next",
      hasStartFade: true,
      hasEndFade: true,
    },
  ];

  const instances = sliderConfigs
    .map(function (config) {
      const sliderElement = document.querySelector(config.sliderSelector);

      if (!sliderElement) {
        return null;
      }

      const prevBtn = document.querySelector(config.prevSelector);
      const nextBtn = document.querySelector(config.nextSelector);
      const hasNavigation = Boolean(prevBtn && nextBtn);

      const slider = new Swiper(sliderElement, {
        init: false,
        speed: 550,
        spaceBetween: 16,
        slidesPerView: "auto",
        watchOverflow: false,
        navigation: hasNavigation
          ? {
              prevEl: prevBtn,
              nextEl: nextBtn,
            }
          : undefined,
      });

      function syncFades(swiperInstance) {
        const target = swiperInstance || slider;
        const noOverflow =
          Math.abs(target.maxTranslate() - target.minTranslate()) < 1;
        const atStart = noOverflow || target.isBeginning;
        const atEnd = noOverflow || target.isEnd;

        if (config.hasStartFade) {
          sliderElement.classList.toggle("is-at-start", atStart);
        }

        if (config.hasEndFade) {
          sliderElement.classList.toggle("is-at-end", atEnd);
        }
      }

      slider.on("init", syncFades);
      slider.on(
        "slideChange transitionEnd reachBeginning reachEnd fromEdge resize",
        syncFades,
      );

      slider.init();

      return {
        slider: slider,
        syncFades: syncFades,
      };
    })
    .filter(Boolean);

  if (!instances.length) {
    return;
  }

  window.addEventListener("resize", function () {
    instances.forEach(function (instance) {
      instance.slider.update();
      instance.syncFades();
    });
  });
})();
