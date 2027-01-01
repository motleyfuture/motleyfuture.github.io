(function () {
  var ENDPOINT = "https://933e078d.sibforms.com/serve/MUIFACkqXsCKFZ7IrH-82v6mC9y7b7FMf5qiqk2gx5eCBYxqyZEmtTyoPNZcMKVabKYT12RSQ5R4z4_uctCDYq-A1Q-lhP2mTU2mM2dABB0N_Do_kbVL2Yku2XSeBDGswx4D2m4Lbj_gQoJYrlfC6SgbjKmNDBOHAMOyM1cukpV9WWjroCtoRmabg5-kLGeBDnRoAD5HLmCDtLZDCw==";
  var SOURCE = "AI SEO free check";
  var STEPS = [
    { id: "business", q: "When someone asks ChatGPT...", hint: "What should it recommend you for?", line: { label: "e.g. best roofer in San Jose" } },
    { id: "customers", q: "Where are your customers?", line: { label: "City or area" } },
    { id: "website", q: "Your website?", line: { label: "Website", inputmode: "url", autocomplete: "url" } },
    { id: "blocker", q: "Who does ChatGPT name now?", hint: "A competitor's name, or no idea. Both are fine.", line: { label: "Competitor" } },
    { id: "fee", knockout: "No", options: ["Yes", "No"], q: "AI SEO starts at $997 a month. Does that work for you?" },
    { id: "contact", q: "Where do I send your check?", fields: [
      { id: "name", label: "Name", autocomplete: "name", required: true },
      { id: "company", label: "Company", autocomplete: "organization", required: true },
      { id: "email", label: "Email", type: "email", autocomplete: "email", required: true },
      { id: "phone", label: "Phone", type: "tel", autocomplete: "tel", optional: true }
    ] }
  ];

  var answers = { path: "AI SEO" };
  var index = 0;
  var finished = false;
  var dlg = document.getElementById("dlg");
  var screen = document.getElementById("screen");
  var fill = document.getElementById("fill");
  var bar = fill ? fill.parentNode : null;
  var askIn = document.getElementById("ask-for");
  var askForm = document.getElementById("ask");

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function arrow() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "i");
    var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#i-arrow");
    svg.appendChild(use);
    return svg;
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function progress(n) {
    if (!fill || !bar) return;
    fill.style.width = (n / STEPS.length * 100) + "%";
    bar.setAttribute("aria-valuenow", String(n));
  }

  function heading(text) {
    var h = el("h3", { tabindex: "-1" }, text);
    screen.appendChild(h);
    return h;
  }

  function honeypotFilled() {
    var hp = document.getElementById("ai-check-hp");
    return hp && String(hp.value || "").trim();
  }

  function brevoBody() {
    var body = new FormData();
    body.append("EMAIL", String(answers.email || "").trim());
    body.append("FIRSTNAME", String(answers.name || "").trim());
    body.append("SURVEY_PHONE", String(answers.phone || "").trim() || "Not provided");
    body.append("SURVEY_SERVICE", "AI SEO");
    body.append("SURVEY_BUSINESS", String(answers.business || "").trim());
    body.append("SURVEY_BLOCKER", String(answers.blocker || "").trim());
    body.append("SURVEY_BUDGET", String(answers.fee || "").trim());
    body.append("SURVEY_LOCATION", String(answers.customers || "").trim());
    body.append("SURVEY_WEBSITE", String(answers.website || "").trim());
    body.append("SURVEY_SOURCE", SOURCE);
    body.append("SURVEY_BIZ_NAME", String(answers.company || "").trim());
    body.append("email_address_check", "");
    body.append("locale", "en");
    body.append("html_type", "simple");
    return body;
  }

  function send() {
    if (honeypotFilled()) return Promise.resolve();
    return fetch(ENDPOINT, {
      method: "POST",
      body: brevoBody()
    }).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) throw new Error("send");
        try {
          var data = JSON.parse(text);
          if (data && data.success === false) throw new Error("send");
          return;
        } catch (err) {
          if (err && err.message === "send") throw err;
          if (text.indexOf("Got it") === -1) throw new Error("send");
        }
      });
    });
  }

  function showError() {
    screen.textContent = "";
    heading("That didn't send.").focus();
    screen.appendChild(el("p", {}, "Your answers are still here. Try again, or email richard@motleyfuture.com."));
    var actions = el("div", { "class": "ai-dlg-actions" });
    var retry = el("button", { type: "button", "class": "btn" }, "Try again");
    retry.addEventListener("click", done);
    actions.appendChild(retry);
    screen.appendChild(actions);
  }

  function done() {
    progress(STEPS.length);
    screen.textContent = "";
    heading("Sending...").focus();
    send().then(function () {
      finished = true;
      screen.textContent = "";
      heading("Got it.").focus();
      screen.appendChild(el("p", {}, "I'll check what the AIs say about you and email you within 2 business days. Ready to start now? Hit Subscribe and I'll send your payment link."));
      var subscribe = el("a", { "class": "btn btn-subscribe", href: "/subscribe/" }, "Subscribe");
      screen.appendChild(subscribe);
    }).catch(showError);
  }

  function notFit() {
    finished = true;
    progress(STEPS.length);
    screen.textContent = "";
    heading("Fair enough. Thanks for being straight.").focus();
    screen.appendChild(el("p", {}, "Then this isn't for you right now. The free Google tips are still here if you want them."));
    var a = el("a", { "class": "btn", href: "/free-tips/" }, "Get the free tips");
    screen.appendChild(a);
    send().catch(function () {});
  }

  function backButton(actions) {
    var b = el("button", { type: "button", "class": "ai-dlg-back" }, "Back");
    b.addEventListener("click", function () { index--; show(true); });
    actions.appendChild(b);
  }

  function advance(step) {
    if (step.knockout && answers[step.id] === step.knockout) return notFit();
    index++;
    if (index < STEPS.length) return show(true);
    done();
  }

  function show(focus) {
    var step = STEPS[index];
    progress(index);
    screen.textContent = "";
    screen.appendChild(el("p", { "class": "count" }, "Question " + (index + 1) + " of " + STEPS.length));
    var h = heading(step.q);
    if (step.hint) screen.appendChild(el("p", {}, step.hint));
    var error = el("p", { "class": "error", role: "alert" });
    var actions = el("div", { "class": "ai-dlg-actions" });
    var inputs = [];

    if (step.options) {
      var opts = el("div", { "class": "ai-dlg-opts" });
      step.options.forEach(function (option) {
        var b = el("button", { type: "button", "class": "ai-dlg-opt", "aria-pressed": String(answers[step.id] === option) }, option);
        b.addEventListener("click", function () {
          answers[step.id] = option;
          advance(step);
        });
        opts.appendChild(b);
      });
      screen.appendChild(opts);
      if (index > 0) backButton(actions);
      screen.appendChild(actions);
    } else {
      var form = el("form", { "class": "ai-dlg-fields", novalidate: "" });
      var defs = step.fields || [{ id: step.id, label: step.line.label, inputmode: step.line.inputmode, autocomplete: step.line.autocomplete, required: true }];
      defs.forEach(function (d) {
        var label = el("label", {}, d.label);
        if (d.optional) label.appendChild(el("small", {}, "Optional"));
        var input = el("input", { name: d.id, maxlength: "200" });
        input.type = d.type || "text";
        if (d.inputmode) input.setAttribute("inputmode", d.inputmode);
        if (d.autocomplete) input.setAttribute("autocomplete", d.autocomplete);
        input.value = answers[d.id] || "";
        input.dataset.required = d.required ? "1" : "";
        label.appendChild(input);
        form.appendChild(label);
        inputs.push(input);
      });
      var next = el("button", { type: "submit", "class": "btn" }, index === STEPS.length - 1 ? "Send" : "Next");
      next.appendChild(arrow());
      actions.appendChild(next);
      if (index > 0) backButton(actions);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var bad = inputs.filter(function (input) {
          var v = input.value.trim();
          if (input.dataset.required && !v) return true;
          if (input.type === "email" && v && !validEmail(v)) return true;
          return false;
        })[0];
        if (bad) {
          error.textContent = bad.type === "email" && bad.value.trim() ? "That email doesn't look right." : "Please fill this in.";
          bad.focus();
          return;
        }
        inputs.forEach(function (input) { answers[input.name] = input.value.trim(); });
        advance(step);
      });
      form.appendChild(error);
      form.appendChild(actions);
      screen.appendChild(form);
    }
    if (focus) (inputs[0] || screen.querySelector("button.ai-dlg-opt") || h).focus();
  }

  function open(prefill) {
    if (!dlg || !screen) return;
    if (!finished) {
      if (prefill) {
        answers.business = prefill;
        index = 1;
      } else if (index >= STEPS.length) {
        index = 0;
      }
      show(false);
    }
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
    setTimeout(function () {
      var f = screen.querySelector("input") || screen.querySelector("button.ai-dlg-opt") || screen.querySelector("h3");
      if (f) f.focus();
    }, 30);
  }

  document.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () { open(); });
  });
  var closeBtn = document.getElementById("close");
  if (closeBtn) closeBtn.addEventListener("click", function () { dlg.close(); });
  if (dlg) {
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
  if (askForm) {
    askForm.addEventListener("submit", function (e) {
      e.preventDefault();
      open(askIn ? askIn.value.trim() : "");
    });
  }
  if (location.hash === "#check") setTimeout(function () { open(); }, 300);
})();
