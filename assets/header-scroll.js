(function () {
  var header = document.querySelector("header.site");
  if (!header) return;

  var brand = header.querySelector("a.brand");
  var motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  var style = document.createElement("style");
  style.setAttribute("data-header-scroll", "");
  style.textContent =
    "header.site.is-scrolled{cursor:pointer}" +
    "header.site.is-scrolled a,header.site.is-scrolled button{cursor:pointer}" +
    "@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}";
  document.head.appendChild(style);

  function isScrolled() {
    return window.scrollY > 0;
  }

  function isHomePage() {
    var path = window.location.pathname;
    return path === "/" || path === "/index.html";
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: motionQuery && motionQuery.matches ? "auto" : "smooth"
    });
  }

  function syncScrolledClass() {
    if (isScrolled()) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }

  function isMenuButton(target) {
    return !!(target && target.closest && target.closest("button"));
  }

  function isOpenMenuPanel(target) {
    var menu = document.getElementById("site-menu");
    if (!menu || menu.hasAttribute("hidden")) return false;
    return !!(target && menu.contains(target));
  }

  function isBrandLink(link) {
    return !!(brand && link && (link === brand || brand.contains(link)));
  }

  function navigatesToDifferentPage(link) {
    if (!link) return false;
    var href = link.getAttribute("href");
    if (href == null || href === "" || href.charAt(0) === "#") return false;

    var url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (err) {
      return true;
    }

    if (url.protocol === "tel:" || url.protocol === "sms:" || url.protocol === "mailto:") {
      return true;
    }
    if (url.origin !== window.location.origin) return true;

    var currentPath = window.location.pathname;
    var targetPath = url.pathname;
    if (targetPath === currentPath) return false;
    if (
      (currentPath === "/" || currentPath === "/index.html") &&
      (targetPath === "/" || targetPath === "/index.html")
    ) {
      return false;
    }
    return true;
  }

  header.addEventListener("click", function (event) {
    if (!isScrolled()) return;
    if (typeof event.button === "number" && event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    var target = event.target;
    if (isMenuButton(target) || isOpenMenuPanel(target)) return;

    var link = target && target.closest ? target.closest("a") : null;
    if (link && header.contains(link)) {
      if (isBrandLink(link) && isHomePage()) {
        event.preventDefault();
        scrollToTop();
        return;
      }
      if (navigatesToDifferentPage(link)) return;
    }

    scrollToTop();
  });

  window.addEventListener("scroll", syncScrolledClass, { passive: true });
  window.addEventListener("pageshow", syncScrolledClass);
  syncScrolledClass();
})();
