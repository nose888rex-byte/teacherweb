(function () {
  "use strict";

  var DWELL_MS = 5000;

  /* Menú móvil */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menú");
      });
    });
  }

  /* Filtros de galería */
  var filterButtons = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".car-card");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");

      filterButtons.forEach(function (b) {
        b.classList.remove("is-active");
      });
      btn.classList.add("is-active");

      cards.forEach(function (card) {
        var brand = card.getAttribute("data-brand");
        if (filter === "all" || brand === filter) {
          card.classList.remove("is-hidden");
        } else {
          card.classList.add("is-hidden");
        }
      });
    });
  });

  /* Hero: inclinación 3D */
  var heroTilt = document.getElementById("heroTilt");
  if (heroTilt) {
    var maxTilt = 12;

    function handleMove(e) {
      var rect = heroTilt.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = (e.clientX - cx) / (rect.width / 2);
      var dy = (e.clientY - cy) / (rect.height / 2);
      var rotY = dx * maxTilt;
      var rotX = -dy * maxTilt;
      heroTilt.style.transform =
        "perspective(1000px) rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
    }

    function resetTilt() {
      heroTilt.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    }

    heroTilt.addEventListener("mousemove", handleMove);
    heroTilt.addEventListener("mouseleave", resetTilt);
  }

  function bindThirdImageFallback(img) {
    if (!img || !img.dataset.fallbackSrc) return;
    img.addEventListener("error", function onImgErr() {
      img.removeEventListener("error", onImgErr);
      img.src = img.dataset.fallbackSrc;
    });
  }

  function setVideoWithFallback(wrap, video) {
    var local = wrap.getAttribute("data-video");
    var remote = wrap.getAttribute("data-video-remote");
    var onErr = function () {
      if (remote && video.getAttribute("src") !== remote) {
        video.setAttribute("src", remote);
        video.play().catch(function () {});
      }
      video.removeEventListener("error", onErr);
    };
    video.addEventListener("error", onErr);
    if (local) {
      video.setAttribute("src", local);
    } else if (remote) {
      video.setAttribute("src", remote);
      video.removeEventListener("error", onErr);
    }
  }

  /**
   * Hover: segunda imagen (is-hover).
   * Mantener el cursor 5 s: tercera imagen (is-dwell).
   * Clic: vídeo (data-video → data-video-remote si falla el archivo local).
   */
  function setupInteractiveMedia() {
    var blocks = document.querySelectorAll(".interactive-media");

    blocks.forEach(function (wrap) {
      var stack = wrap.querySelector(".interactive-media__stack");
      var video = wrap.querySelector(".interactive-media__video");
      var closeBtn = wrap.querySelector(".interactive-media__close");
      var img3 = wrap.querySelector(".interactive-media__img--tercera");

      if (!stack || !video) return;

      bindThirdImageFallback(img3);

      var dwellTimer = null;
      var pointerInside = false;

      function clearDwellTimer() {
        if (dwellTimer !== null) {
          clearTimeout(dwellTimer);
          dwellTimer = null;
        }
      }

      function resetPhotoState() {
        clearDwellTimer();
        wrap.classList.remove("is-hover");
        wrap.classList.remove("is-dwell");
      }

      wrap.addEventListener("mouseenter", function () {
        if (wrap.classList.contains("is-video")) return;
        pointerInside = true;
        clearDwellTimer();
        wrap.classList.remove("is-dwell");
        wrap.classList.add("is-hover");
        dwellTimer = setTimeout(function () {
          dwellTimer = null;
          if (!pointerInside || wrap.classList.contains("is-video")) return;
          wrap.classList.remove("is-hover");
          wrap.classList.add("is-dwell");
        }, DWELL_MS);
      });

      wrap.addEventListener("mouseleave", function () {
        pointerInside = false;
        if (!wrap.classList.contains("is-video")) {
          resetPhotoState();
        } else {
          clearDwellTimer();
        }
      });

      stack.addEventListener("click", function (e) {
        if (wrap.classList.contains("is-video")) return;
        if (e.target.closest(".interactive-media__close")) return;

        resetPhotoState();
        wrap.classList.add("is-video");

        setVideoWithFallback(wrap, video);
        video.play().catch(function () {});
      });

      if (closeBtn) {
        closeBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          clearDwellTimer();
          wrap.classList.remove("is-video");
          wrap.classList.remove("is-dwell");
          wrap.classList.remove("is-hover");
          video.pause();
          video.removeAttribute("src");
          video.load();

          if (wrap.matches(":hover")) {
            pointerInside = true;
            wrap.classList.add("is-hover");
            dwellTimer = setTimeout(function () {
              dwellTimer = null;
              if (!pointerInside || wrap.classList.contains("is-video")) return;
              wrap.classList.remove("is-hover");
              wrap.classList.add("is-dwell");
            }, DWELL_MS);
          } else {
            pointerInside = false;
          }
        });
      }
    });
  }

  setupInteractiveMedia();

  /* Formulario demo */
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  }
})();
