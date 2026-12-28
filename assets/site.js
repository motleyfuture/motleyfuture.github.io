(function () {
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("site-menu");
  if (toggle && menu) {
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
      if (open) menu.removeAttribute("hidden");
      else menu.setAttribute("hidden", "");
    }

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(!isOpen());
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!isOpen()) return;
      if (menu.contains(event.target) || toggle.contains(event.target)) return;
      setOpen(false);
    });

    menu.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) setOpen(false);
    });
  }

  document.addEventListener("click", function (event) {
    var el = event.target;
    var link = el && el.closest ? el.closest("a") : null;
    if (!link || typeof gtag !== "function") return;
    var href = link.getAttribute("href") || "";
    var url = link.href || href;
    var payload = { link_url: url, transport_type: "beacon" };
    if (href.indexOf("tel:") === 0) gtag("event", "click_call", payload);
    else if (href.indexOf("sms:") === 0) gtag("event", "click_sms", payload);
    else if (href.indexOf("mailto:") === 0) gtag("event", "click_email", payload);
    else if (url.indexOf("maps.google.com") !== -1) gtag("event", "click_maps", payload);
  });
})();
