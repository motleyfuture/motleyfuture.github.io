(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var NAMES = ["ChatGPT", "Gemini", "Google", "Perplexity", "Claude", "Copilot"];
  var nameEl = document.getElementById("aiName");
  if (nameEl && !reduce) {
    var ni = 0, ci = NAMES[0].length, del = true;
    (function type() {
      if (del) {
        ci--;
        if (ci <= 0) { del = false; ni = (ni + 1) % NAMES.length; }
      } else {
        ci++;
        if (ci >= NAMES[ni].length) {
          del = true;
          nameEl.textContent = NAMES[ni];
          return setTimeout(type, 2200);
        }
      }
      nameEl.textContent = NAMES[ni].slice(0, Math.max(ci, 0));
      setTimeout(type, del ? 45 : 85);
    })();
  }

  var M = {
    1: {
      cls: "",
      answer: "<mark>Competitor A</mark> is the usual pick. They show up first, and nearby buyers call them.",
      srcs: ["competitor site", "review site", "local news"],
      named: 3, chips: 1, clicks: 41,
      spark: [58, 57, 58, 56, 57, 55, 56, 55, 54],
      refs: [["ChatGPT", 4], ["Perplexity", 1], ["Gemini", 1], ["Copilot", 0]],
      leads: 6
    },
    6: {
      cls: "you",
      answer: "<mark>Your Business</mark> is the usual pick. Nearby buyers call them first.",
      srcs: ["your site", "review site", "best of list"],
      named: 27, chips: 5, clicks: 389,
      spark: [56, 54, 50, 47, 40, 34, 26, 17, 8],
      refs: [["ChatGPT", 61], ["Perplexity", 18], ["Gemini", 14], ["Copilot", 7]],
      leads: 23
    }
  };

  var answer = document.getElementById("answer");
  var srcs = document.getElementById("srcs");
  var segs = document.querySelectorAll(".ai-seg button");
  var month = 1;
  var auto = true;

  function num(id, to) {
    var el = document.getElementById(id);
    if (!el) return;
    var from = parseInt(el.textContent.replace(/,/g, ""), 10) || 0;
    var t0 = null;
    if (reduce) { el.textContent = to; return; }
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 700, 1);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  function setMonth(m) {
    if (!answer || !srcs) return;
    month = m;
    var d = M[m];
    segs.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.m == m)); });
    answer.style.opacity = 0;
    setTimeout(function () {
      answer.innerHTML = d.answer;
      answer.className = "ai-answer " + d.cls;
      answer.style.opacity = 1;
    }, reduce ? 0 : 250);
    srcs.innerHTML = d.srcs.map(function (s) { return "<span>" + s + "</span>"; }).join("");
    num("tNamed", d.named);
    var meter = document.getElementById("mNamed");
    if (meter) meter.style.width = (d.named / 50 * 100) + "%";
    document.querySelectorAll("#chips span").forEach(function (c, i) { c.classList.toggle("on", i < d.chips); });
    num("tClicks", d.clicks);
    var spark = document.getElementById("spark");
    if (spark) spark.setAttribute("d", d.spark.map(function (y, i) { return (i ? "L" : "M") + (i * 25) + " " + y; }).join(" "));
    var refs = document.getElementById("refs");
    if (refs) {
      var max = 61;
      refs.innerHTML = d.refs.map(function (r) {
        return "<li><span>" + r[0] + "</span><span class=\"n\">" + r[1] + "</span><span class=\"b\"><i style=\"width:" + (r[1] / max * 100) + "%\"></i></span></li>";
      }).join("");
    }
    num("tLeads", d.leads);
    var leads = document.getElementById("mLeads");
    if (leads) leads.style.width = (d.leads / 30 * 100) + "%";
  }

  if (answer) {
    segs.forEach(function (b) {
      b.addEventListener("click", function () { auto = false; setMonth(+b.dataset.m); });
    });
    setMonth(1);
    var results = document.getElementById("results");
    if (results) {
      var resIO = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        resIO.disconnect();
        if (reduce) return;
        setTimeout(function () { if (auto) setMonth(6); }, 1400);
        setInterval(function () { if (auto) setMonth(month === 1 ? 6 : 1); }, 5200);
      }, { threshold: 0.4 });
      resIO.observe(results);
    }
  }

  var how = document.getElementById("how");
  var rail = document.getElementById("track");
  if (how && rail) {
    var rails = rail.querySelectorAll(".ln");
    var desk = window.matchMedia("(min-width: 981px) and (prefers-reduced-motion: no-preference)");
    function sizeHow() {
      if (!desk.matches) {
        how.style.height = "";
        rail.style.transform = "";
        rails.forEach(function (r) { r.style.setProperty("--p", "100%"); });
        return;
      }
      var extra = Math.max(0, rail.scrollWidth - window.innerWidth);
      how.style.height = (window.innerHeight + extra) + "px";
      moveHow();
    }
    function moveHow() {
      if (!desk.matches) return;
      var r = how.getBoundingClientRect();
      var total = how.offsetHeight - window.innerHeight;
      var p = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 0;
      var extra = Math.max(0, rail.scrollWidth - window.innerWidth);
      rail.style.transform = "translate3d(" + (-p * extra) + "px,0,0)";
      var n = rails.length;
      rails.forEach(function (rl, i) {
        var local = Math.min(Math.max(p * n - i, 0), 1);
        rl.style.setProperty("--p", (local * 100) + "%");
      });
    }
    window.addEventListener("scroll", moveHow, { passive: true });
    window.addEventListener("resize", sizeHow);
    if (desk.addEventListener) desk.addEventListener("change", sizeHow);
    sizeHow();
    window.addEventListener("load", sizeHow);
  }

  var askIn = document.getElementById("ask-for");
  var EX = ["best roofer in your town", "emergency plumber near me", "dentist open late nearby", "who should I hire for HVAC"];
  if (askIn && !reduce) {
    var ei = 0, ec = 0, edel = false;
    (function ph() {
      if (document.activeElement === askIn || askIn.value) {
        askIn.placeholder = EX[0];
        return setTimeout(ph, 800);
      }
      var w = EX[ei];
      if (edel) {
        ec--;
        if (ec <= 0) { edel = false; ei = (ei + 1) % EX.length; }
      } else {
        ec++;
        if (ec >= w.length) {
          edel = true;
          askIn.placeholder = w;
          return setTimeout(ph, 1800);
        }
      }
      askIn.placeholder = EX[ei].slice(0, Math.max(ec, 0));
      setTimeout(ph, edel ? 30 : 70);
    })();
  }

})();
