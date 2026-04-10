(function () {
  function initHeroSearchMobileToggle() {
    const heroSearch = document.querySelector(".new-hero-search");

    if (!heroSearch) {
      return;
    }

    const mobileTrigger = heroSearch.querySelector(
      ".new-hero-search__mobile-trigger",
    );
    const searchWrap = heroSearch.querySelector(".new-hero-search__search-wrap");
    const mobileMedia = window.matchMedia("(max-width: 599.98px)");

    if (!mobileTrigger || !searchWrap) {
      return;
    }

    function syncState(isOpen) {
      heroSearch.classList.toggle("is-mobile-search-open", isOpen);
      mobileTrigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }

    function closeSearch() {
      syncState(false);
    }

    mobileTrigger.addEventListener("click", function () {
      if (!mobileMedia.matches) {
        return;
      }

      syncState(!heroSearch.classList.contains("is-mobile-search-open"));
    });

    if (typeof mobileMedia.addEventListener === "function") {
      mobileMedia.addEventListener("change", function (event) {
        if (!event.matches) {
          closeSearch();
        }
      });
    } else if (typeof mobileMedia.addListener === "function") {
      mobileMedia.addListener(function (event) {
        if (!event.matches) {
          closeSearch();
        }
      });
    }

    closeSearch();
  }

  function initMobileHeaderSearch() {
    const headerPanel = document.querySelector(".new-header__panel");

    if (!headerPanel) {
      return;
    }

    const searchToggle = headerPanel.querySelector(
      ".new-header__icon-button--search",
    );
    const searchCancel = headerPanel.querySelector(".new-header__search-cancel");
    const searchForm = headerPanel.querySelector(".new-header__search");
    const searchInput = headerPanel.querySelector(".new-header__search-input");

    if (!searchToggle || !searchCancel || !searchForm || !searchInput) {
      return;
    }

    const mobileMedia = window.matchMedia("(max-width: 599.98px)");

    function syncPlaceholder() {
      const desktopPlaceholder = searchInput.dataset.desktopPlaceholder;
      const mobilePlaceholder = searchInput.dataset.mobilePlaceholder;
      const isSearchOpen = headerPanel.classList.contains("is-mobile-search-open");

      searchInput.placeholder =
        mobileMedia.matches && isSearchOpen && mobilePlaceholder
          ? mobilePlaceholder
          : desktopPlaceholder || searchInput.placeholder;
    }

    function closeSearch() {
      headerPanel.classList.remove("is-mobile-search-open");
      searchToggle.setAttribute("aria-expanded", "false");
      syncPlaceholder();
    }

    function openSearch() {
      if (!mobileMedia.matches) {
        return;
      }

      headerPanel.classList.add("is-mobile-search-open");
      searchToggle.setAttribute("aria-expanded", "true");
      syncPlaceholder();

      window.requestAnimationFrame(function () {
        searchInput.focus();

        if (typeof searchInput.setSelectionRange === "function") {
          const valueLength = searchInput.value.length;
          searchInput.setSelectionRange(valueLength, valueLength);
        }
      });
    }

    searchToggle.addEventListener("click", function () {
      if (headerPanel.classList.contains("is-mobile-search-open")) {
        closeSearch();
        return;
      }

      openSearch();
    });

    searchCancel.addEventListener("click", function () {
      closeSearch();
    });

    searchForm.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeSearch();
      }
    });

    if (typeof mobileMedia.addEventListener === "function") {
      mobileMedia.addEventListener("change", function (event) {
        if (!event.matches) {
          closeSearch();
        } else {
          syncPlaceholder();
        }
      });
    } else if (typeof mobileMedia.addListener === "function") {
      mobileMedia.addListener(function (event) {
        if (!event.matches) {
          closeSearch();
        } else {
          syncPlaceholder();
        }
      });
    }

    headerPanel.newPageMobileSearch = {
      open: openSearch,
      close: closeSearch,
    };

    syncPlaceholder();
  }

  function initMobileMenu() {
    const burgerButton = document.querySelector(".new-header__icon-button--burger");
    const menu = document.querySelector(".new-mobile-menu");

    if (!burgerButton || !menu) {
      return;
    }

    const closeButton = menu.querySelector(".new-mobile-menu__icon-button--close");
    const searchButton = menu.querySelector(".new-mobile-menu__icon-button--search");
    const menuLinks = menu.querySelectorAll(".new-mobile-menu__nav-link");
    const headerPanel = document.querySelector(".new-header__panel");
    const mobileSearch =
      headerPanel && headerPanel.newPageMobileSearch
        ? headerPanel.newPageMobileSearch
        : null;
    const mobileMedia = window.matchMedia("(max-width: 599.98px)");

    if (!closeButton) {
      return;
    }

    function syncState(isOpen) {
      if (isOpen) {
        menu.hidden = false;
        menu.setAttribute("aria-hidden", "false");
        burgerButton.setAttribute("aria-expanded", "true");
        document.body.classList.add("is-mobile-menu-open");
      } else {
        menu.hidden = true;
        menu.setAttribute("aria-hidden", "true");
        burgerButton.setAttribute("aria-expanded", "false");
        document.body.classList.remove("is-mobile-menu-open");
      }
    }

    function closeMenu(options) {
      const shouldRestoreFocus = !options || options.restoreFocus !== false;

      syncState(false);

      if (shouldRestoreFocus) {
        burgerButton.focus();
      }
    }

    function openMenu() {
      if (!mobileMedia.matches) {
        return;
      }

      if (mobileSearch) {
        mobileSearch.close();
      }

      syncState(true);
      closeButton.focus();
    }

    burgerButton.addEventListener("click", function () {
      if (menu.hidden) {
        openMenu();
        return;
      }

      closeMenu();
    });

    closeButton.addEventListener("click", function () {
      closeMenu();
    });

    if (searchButton) {
      searchButton.addEventListener("click", function () {
        closeMenu({ restoreFocus: false });

        if (mobileSearch) {
          mobileSearch.open();
        }
      });
    }

    menuLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu({ restoreFocus: false });
      });
    });

    menu.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    if (typeof mobileMedia.addEventListener === "function") {
      mobileMedia.addEventListener("change", function (event) {
        if (!event.matches) {
          closeMenu({ restoreFocus: false });
        }
      });
    } else if (typeof mobileMedia.addListener === "function") {
      mobileMedia.addListener(function (event) {
        if (!event.matches) {
          closeMenu({ restoreFocus: false });
        }
      });
    }

    syncState(false);
  }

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

  initHeroSearchMobileToggle();
  initMobileHeaderSearch();
  initMobileMenu();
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
        allowTouchMove: false,
        nested: true,
      });

      const mainSwiper = new Swiper(mainSliderElement, {
        speed: 450,
        effect: "fade",
        fadeEffect: {
          crossFade: true,
        },
        allowTouchMove: false,
        simulateTouch: false,
        nested: true,
        thumbs: {
          swiper: thumbsSwiper,
        },
      });

      thumbsElement.addEventListener(
        "click",
        function (event) {
          const thumbSlide = event.target.closest(".swiper-slide");

          if (!thumbSlide || !thumbsElement.contains(thumbSlide)) {
            return;
          }

          const slideIndex = thumbsSwiper.slides.indexOf(thumbSlide);

          if (slideIndex < 0 || slideIndex === mainSwiper.activeIndex) {
            return;
          }

          mainSwiper.slideTo(slideIndex);
        },
        true,
      );
    });
  }

  initProductCardGalleries();
  const catalogGridSliderElement = document.querySelector(".catalog-grid__slider");

  function initCatalogGridMobileSlider() {
    const sliderElement = catalogGridSliderElement;

    if (!sliderElement) {
      return null;
    }

    return new Swiper(sliderElement, {
      speed: 550,
      spaceBetween: 8,
      slidesPerView: "auto",
      slidesPerGroup: 2,
      watchOverflow: true,
      grid: {
        rows: 2,
        fill: "row",
      },
    });
  }

  const catalogGridMobileMedia = window.matchMedia("(max-width: 599.98px)");
  let catalogGridSlider = null;

  function syncCatalogGridSlider() {
    if (catalogGridMobileMedia.matches) {
      if (!catalogGridSlider) {
        catalogGridSlider = initCatalogGridMobileSlider();
      } else {
        catalogGridSlider.update();
      }

      return;
    }

    if (catalogGridSlider) {
      catalogGridSlider.destroy(true, true);
      catalogGridSlider = null;
    }
  }

  syncCatalogGridSlider();

  if (typeof catalogGridMobileMedia.addEventListener === "function") {
    catalogGridMobileMedia.addEventListener("change", syncCatalogGridSlider);
  } else if (typeof catalogGridMobileMedia.addListener === "function") {
    catalogGridMobileMedia.addListener(syncCatalogGridSlider);
  }

  const sliderConfigs = [
    {
      sliderSelector: ".weekly-products__slider",
      prevSelector: ".weekly-products__nav-btn--prev",
      nextSelector: ".weekly-products__nav-btn--next",
      defaultSpaceBetween: 16,
      hasStartFade: true,
      hasEndFade: true,
    },
    {
      sliderSelector: ".news-slider__slider",
      prevSelector: ".news-slider__nav-btn--prev",
      nextSelector: ".news-slider__nav-btn--next",
      defaultSpaceBetween: 16,
      mobileSpaceBetween: 8,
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
      const defaultSpaceBetween = config.defaultSpaceBetween || 16;
      const mobileSpaceBetween =
        typeof config.mobileSpaceBetween === "number"
          ? config.mobileSpaceBetween
          : defaultSpaceBetween;

      const slider = new Swiper(sliderElement, {
        init: false,
        speed: 550,
        spaceBetween: defaultSpaceBetween,
        slidesPerView: "auto",
        watchOverflow: false,
        breakpoints:
          mobileSpaceBetween !== defaultSpaceBetween
            ? {
                0: {
                  spaceBetween: mobileSpaceBetween,
                },
                600: {
                  spaceBetween: defaultSpaceBetween,
                },
              }
            : undefined,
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
    syncCatalogGridSlider();

    instances.forEach(function (instance) {
      instance.slider.update();
      instance.syncFades();
    });
  });
})();
