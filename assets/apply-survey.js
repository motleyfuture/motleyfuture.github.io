(function () {
  var TOTAL = 8;
  var OPTIN_EMAIL_KEY = "mf_optin_email";
  var OPTIN_SMS_KEY = "mf_optin_sms";
  var SERVICE_GBP = "Google Business Profile Optimization one time ($497)";
  var SERVICE_MONTHLY = "Get more calls from Google every month";
  var SERVICE_GOOGLE_ADS = "Run Google Ads for me";
  var SERVICE_META_ADS = "Run Facebook and Instagram ads for me";
  var SERVICE_POSTCARD = "9x12 postcard advertising";
  var SERVICE_UNSURE = "Not sure yet, help me choose";
  var SOURCE_OTHER = "Somewhere else";

  var COMBO_LINE = "Combine two or more monthly services and save 10% on each. Code TIPS10 still takes 10% off your first month.";
  var BUDGET = {};
  BUDGET[SERVICE_GBP] = "Google Business Profile Optimization is $497 one time on its own, and free when you subscribe to Local SEO (10% off with code TIPS10 from the free tips). Does that fit your budget?";
  BUDGET[SERVICE_MONTHLY] = "Does that fit your budget?";
  BUDGET[SERVICE_GOOGLE_ADS] = "Monthly ads management starts at $497 a month, month to month, plus your ad spend paid directly to Google or Meta (10% off your first month with code TIPS10 from the free tips). Does that fit your budget?";
  BUDGET[SERVICE_META_ADS] = BUDGET[SERVICE_GOOGLE_ADS];
  BUDGET[SERVICE_POSTCARD] = "A spot on the 9x12 postcard starts at $397 a month (10% off your first month with code TIPS10 from the free tips). Does that fit your budget?";
  BUDGET[SERVICE_UNSURE] = "Does that fit your budget?";

  var BUDGET_DETAIL = {};
  BUDGET_DETAIL[SERVICE_MONTHLY] = {
    intro: "Monthly work starts at $497 a month, month to month.",
    lines: [
      { name: "Local SEO, from $497 a month:", text: "Rank & maintain your business on the Google Map Pack (This is monthly work on GBP Optimization/Maintenance + Website Optimization/Maintenance). Free Google Business Profile Optimization included." },
      { name: "SEO, from $497 a month:", text: "rank your website in Google's regular search results." },
      { name: "AI SEO, from $997 a month:", text: "get recommended when people ask ChatGPT and other AI tools. Works best on top of Local SEO or SEO." }
    ],
    tips: "Get 10% off your first month with code TIPS10 from the free tips."
  };
  BUDGET_DETAIL[SERVICE_UNSURE] = {
    intro: "Monthly work starts at $497 a month, month to month.",
    lines: [
      { name: "Google Business Profile Optimization, $497 one time:", text: "get your whole Google Business Profile set up right, one time. Free when you subscribe to Local SEO." },
      { name: "Local SEO, from $497 a month:", text: "Rank & maintain your business on the Google Map Pack (This is monthly work on GBP Optimization/Maintenance + Website Optimization/Maintenance). Free Google Business Profile Optimization included." },
      { name: "SEO, from $497 a month:", text: "rank your website in Google's regular search results." },
      { name: "AI SEO, from $997 a month:", text: "get recommended when people ask ChatGPT and other AI tools. Works best on top of Local SEO or SEO." }
    ],
    tips: "Get 10% off your first month with code TIPS10 from the free tips."
  };

  var STEPS = [
    {
      id: "SURVEY_SERVICE",
      q: "What do you want help with first?",
      options: [
        SERVICE_GBP,
        SERVICE_MONTHLY,
        SERVICE_GOOGLE_ADS,
        SERVICE_META_ADS,
        SERVICE_POSTCARD,
        SERVICE_UNSURE
      ]
    },
    {
      id: "SURVEY_BUSINESS",
      q: "What does your business do, and who are your best customers?",
      text: true,
      maxlength: 200,
      counter: true,
      label: "Your answer"
    },
    {
      id: "SURVEY_BLOCKER",
      q: "What's stopping you from getting more calls right now?",
      text: true,
      maxlength: 200,
      counter: true,
      label: "Your answer"
    },
    {
      id: "SURVEY_BUDGET",
      q: function () {
        return BUDGET[answers.SURVEY_SERVICE] || BUDGET[SERVICE_UNSURE];
      },
      options: ["Yes", "Yes, with code TIPS10", "Not right now"]
    },
    {
      id: "SURVEY_LOCATION",
      q: "What city and state is your business in?",
      text: true,
      maxlength: 200,
      label: "City and state",
      autocomplete: "address-level2"
    },
    {
      id: "SURVEY_WEBSITE",
      q: "What's your website or Google Business Profile?",
      text: true,
      maxlength: 200,
      label: "Website or Google Business Profile",
      autocomplete: "url",
      skipLabel: "I don't have a website yet",
      skipValue: "No website yet"
    },
    {
      id: "SURVEY_SOURCE",
      q: "How did you hear about us?",
      options: [
        "Google",
        "ChatGPT or another AI tool",
        "Email from Richard",
        "Chelsea contacted me",
        "A friend or another business",
        "Facebook or Instagram",
        SOURCE_OTHER
      ],
      other: true
    },
    {
      id: "contact",
      q: "Where should I send your results?",
      fields: [
        { id: "FIRSTNAME", label: "Your name", maxlength: 100, autocomplete: "given-name", required: true },
        { id: "SURVEY_BIZ_NAME", label: "Business name", maxlength: 200, autocomplete: "organization", required: true },
        { id: "EMAIL", label: "Email", type: "email", maxlength: 200, autocomplete: "email", required: true },
        { id: "SMS", label: "Phone", type: "tel", maxlength: 20, autocomplete: "tel", inputmode: "tel", required: true }
      ]
    }
  ];

  var answers = {};
  var index = -1;
  var screen = document.getElementById("screen");
  var fill = document.getElementById("apply-fill");
  var bar = fill ? fill.parentNode : null;
  var brevo = document.getElementById("brevo-apply");

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      node.setAttribute(key, attrs[key]);
    });
    if (text !== undefined) setOfferText(node, text);
    return node;
  }

  function setOfferText(node, text) {
    var source = String(text || "");
    var pattern = /10% off/ig;
    var last = 0;
    var match;
    node.textContent = "";
    while ((match = pattern.exec(source))) {
      if (match.index > last) {
        node.appendChild(document.createTextNode(source.slice(last, match.index)));
      }
      var mark = document.createElement("span");
      mark.className = "offer-highlight";
      mark.textContent = match[0];
      node.appendChild(mark);
      last = match.index + match[0].length;
    }
    if (last < source.length) {
      node.appendChild(document.createTextNode(source.slice(last)));
    }
  }

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function usPhoneDigits(value) {
    var digits = digitsOnly(value);
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    return digits;
  }

  function formatPhone(value) {
    var digits = usPhoneDigits(value).slice(0, 10);
    if (digits.length === 0) return "";
    if (digits.length < 4) return "(" + digits;
    if (digits.length < 7) return "(" + digits.slice(0, 3) + ") " + digits.slice(3);
    return "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6);
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function storedOptin(key) {
    try {
      return String(sessionStorage.getItem(key) || "").trim();
    } catch (e) {
      return "";
    }
  }

  function progress(n) {
    if (!fill || !bar) return;
    fill.style.width = (n / TOTAL * 100) + "%";
    bar.setAttribute("aria-valuenow", String(n));
  }

  function heading(text) {
    var h = el("h1", { tabindex: "-1" }, text);
    screen.appendChild(h);
    return h;
  }

  function saveVisibleAnswers() {
    if (!screen) return;
    screen.querySelectorAll("input[name]").forEach(function (input) {
      var name = input.getAttribute("name");
      if (!name) return;
      if (name === "SMS") answers.SMS = usPhoneDigits(input.value) || String(input.value || "").trim();
      else answers[name] = String(input.value || "");
    });
  }

  function backButton(actions) {
    var button = el("button", { type: "button", "class": "apply-back" }, "Back");
    button.addEventListener("click", function () {
      saveVisibleAnswers();
      index -= 1;
      show();
    });
    actions.appendChild(button);
  }

  function bindPhone(input) {
    input.addEventListener("input", function () {
      var start = input.selectionStart;
      var before = input.value;
      input.value = formatPhone(input.value);
      if (document.activeElement === input && typeof start === "number") {
        var delta = input.value.length - before.length;
        var next = Math.max(0, start + delta);
        try { input.setSelectionRange(next, next); } catch (e) {}
      }
    });
  }

  function bindCounter(input, counter, max) {
    function update() {
      counter.textContent = String(input.value.length) + " / " + max;
    }
    input.addEventListener("input", update);
    update();
  }

  function sourceValue() {
    if (answers.SURVEY_SOURCE === SOURCE_OTHER) {
      var extra = String(answers.SURVEY_SOURCE_OTHER || "").trim();
      return extra ? SOURCE_OTHER + ": " + extra : SOURCE_OTHER;
    }
    return answers.SURVEY_SOURCE || "";
  }

  function fillBrevo() {
    if (!brevo) return;
    brevo.EMAIL.value = String(answers.EMAIL || "").trim();
    brevo.FIRSTNAME.value = String(answers.FIRSTNAME || "").trim();
    brevo.SURVEY_PHONE.value = formatPhone(answers.SMS);
    brevo.SURVEY_SERVICE.value = answers.SURVEY_SERVICE || "";
    brevo.SURVEY_BUSINESS.value = answers.SURVEY_BUSINESS || "";
    brevo.SURVEY_BLOCKER.value = answers.SURVEY_BLOCKER || "";
    brevo.SURVEY_BUDGET.value = answers.SURVEY_BUDGET || "";
    brevo.SURVEY_LOCATION.value = answers.SURVEY_LOCATION || "";
    brevo.SURVEY_WEBSITE.value = answers.SURVEY_WEBSITE || "";
    brevo.SURVEY_SOURCE.value = sourceValue();
    brevo.SURVEY_BIZ_NAME.value = answers.SURVEY_BIZ_NAME || "";
    brevo.email_address_check.value = "";
    brevo.locale.value = "en";
    brevo.html_type.value = "simple";
  }

  function submitBrevo() {
    fillBrevo();
    if (!brevo) return;
    fetch(brevo.getAttribute("action"), {
      method: "POST",
      body: new FormData(brevo)
    }).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) throw new Error("send");
        try {
          var data = JSON.parse(text);
          if (data && data.success === false) throw new Error("send");
        } catch (err) {
          if (err && err.message === "send") throw err;
        }
        window.location.href = "/apply/thanks/";
      });
    }).catch(function () {
      brevo.submit();
    });
  }

  function welcome() {
    progress(0);
    screen.textContent = "";
    var h = heading("See If We Can Get Your Phone Ringing");
    screen.appendChild(el("p", { "class": "apply-lead" }, "8 quick questions, about 2 minutes. I work with local service businesses in San Jose, across the South Bay, and anywhere in the USA."));
    var actions = el("div", { "class": "apply-actions" });
    var start = el("button", { type: "button", "class": "btn" }, "Start");
    start.addEventListener("click", function () {
      index = 0;
      show();
    });
    actions.appendChild(start);
    screen.appendChild(actions);
    return h;
  }

  function showOtherField(step) {
    var wrap = el("div", { "class": "apply-fields" });
    var form = el("form", { "class": "apply-fields", novalidate: "" });
    var label = el("label", {}, "Where?");
    var input = el("input", {
      name: "SURVEY_SOURCE_OTHER",
      type: "text",
      maxlength: "180",
      required: ""
    });
    input.value = answers.SURVEY_SOURCE_OTHER || "";
    input.addEventListener("input", function () {
      answers.SURVEY_SOURCE_OTHER = input.value;
    });
    label.appendChild(input);
    form.appendChild(label);
    var error = el("p", { "class": "form-error", role: "alert" });
    error.hidden = true;
    var actions = el("div", { "class": "apply-actions" });
    var next = el("button", { type: "submit", "class": "btn" }, "Next");
    actions.appendChild(next);
    backButton(actions);
    form.appendChild(error);
    form.appendChild(actions);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = String(input.value || "").trim();
      if (!value) {
        error.hidden = false;
        error.textContent = "Please fill this in.";
        input.focus();
        return;
      }
      answers.SURVEY_SOURCE_OTHER = value.slice(0, 180);
      index += 1;
      show();
    });
    wrap.appendChild(form);
    screen.appendChild(wrap);
    input.focus();
  }

  function show() {
    if (index < 0) return welcome();
    var step = STEPS[index];
    progress(index + 1);
    screen.textContent = "";
    screen.appendChild(el("p", { "class": "apply-count" }, "Question " + (index + 1) + " of " + TOTAL));
    var budgetDetail = step.id === "SURVEY_BUDGET" ? BUDGET_DETAIL[answers.SURVEY_SERVICE] : null;
    if (budgetDetail) {
      var detail = el("div", { "class": "apply-budget" });
      detail.appendChild(el("p", {}, budgetDetail.intro));
      var list = el("ul");
      budgetDetail.lines.forEach(function (line) {
        var item = el("li");
        var name = el("strong", {}, line.name);
        item.appendChild(name);
        item.appendChild(document.createTextNode(" " + line.text));
        list.appendChild(item);
      });
      detail.appendChild(list);
      detail.appendChild(el("p", {}, budgetDetail.tips));
      detail.appendChild(el("p", {}, COMBO_LINE));
      screen.appendChild(detail);
    }
    var h = heading(typeof step.q === "function" ? step.q() : step.q);
    if (step.id === "SURVEY_BUDGET" && !budgetDetail) {
      screen.appendChild(el("p", { "class": "apply-lead" }, COMBO_LINE));
    }
    var error = el("p", { "class": "form-error", role: "alert" });
    error.hidden = true;
    var actions = el("div", { "class": "apply-actions" });
    var form = el("form", { "class": "apply-fields", novalidate: "" });
    var inputs = [];

    if (step.options) {
      var opts = el("div", { "class": "apply-opts" });
      var selected = answers[step.id];
      step.options.forEach(function (option) {
        var button = el("button", {
          type: "button",
          "class": "apply-opt",
          "aria-pressed": String(selected === option)
        }, option);
        button.addEventListener("click", function () {
          answers[step.id] = option;
          if (step.other && option === SOURCE_OTHER) {
            show();
            return;
          }
          if (step.id === "SURVEY_SOURCE") answers.SURVEY_SOURCE_OTHER = "";
          index += 1;
          show();
        });
        opts.appendChild(button);
      });
      screen.appendChild(opts);
      if (step.other && selected === SOURCE_OTHER) {
        showOtherField(step);
        return h;
      }
      backButton(actions);
      screen.appendChild(actions);
      h.focus();
      return h;
    }

    if (step.fields) {
      if (!answers.EMAIL) answers.EMAIL = storedOptin(OPTIN_EMAIL_KEY);
      if (!answers.SMS) answers.SMS = storedOptin(OPTIN_SMS_KEY);
      step.fields.forEach(function (field) {
        var label = el("label", {}, field.label);
        var input = el("input", {
          name: field.id,
          maxlength: String(field.maxlength || 200)
        });
        input.type = field.type || "text";
        if (field.inputmode) input.setAttribute("inputmode", field.inputmode);
        if (field.autocomplete) input.setAttribute("autocomplete", field.autocomplete);
        if (field.id === "SMS") {
          input.value = formatPhone(answers.SMS || "");
          bindPhone(input);
        } else {
          input.value = answers[field.id] || "";
        }
        input.addEventListener("input", function () {
          answers[field.id] = field.id === "SMS" ? usPhoneDigits(input.value) : input.value;
        });
        input.dataset.required = field.required ? "1" : "";
        label.appendChild(input);
        form.appendChild(label);
        inputs.push(input);
      });
      var send = el("button", { type: "submit", "class": "btn" }, "Send My Answers");
      actions.appendChild(send);
      backButton(actions);
      form.appendChild(error);
      form.appendChild(actions);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var firstName = String(form.FIRSTNAME.value || "").trim();
        var bizName = String(form.SURVEY_BIZ_NAME.value || "").trim();
        var email = String(form.EMAIL.value || "").trim();
        var phone = usPhoneDigits(form.SMS.value);
        if (!firstName) {
          error.hidden = false;
          error.textContent = "Please enter your name.";
          form.FIRSTNAME.focus();
          return;
        }
        if (!bizName) {
          error.hidden = false;
          error.textContent = "Please enter your business name.";
          form.SURVEY_BIZ_NAME.focus();
          return;
        }
        if (!validEmail(email)) {
          error.hidden = false;
          error.textContent = "Enter a valid email address.";
          form.EMAIL.focus();
          return;
        }
        if (phone.length !== 10) {
          error.hidden = false;
          error.textContent = "Enter a 10 digit phone number.";
          form.SMS.focus();
          return;
        }
        answers.FIRSTNAME = firstName.slice(0, 100);
        answers.SURVEY_BIZ_NAME = bizName.slice(0, 200);
        answers.EMAIL = email;
        answers.SMS = phone;
        submitBrevo();
      });
      screen.appendChild(form);
      (inputs[0] || h).focus();
      return h;
    }

    var label = el("label", {}, step.label || "Your answer");
    var input = el("input", {
      name: step.id,
      type: "text",
      maxlength: String(step.maxlength || 200)
    });
    if (step.autocomplete) input.setAttribute("autocomplete", step.autocomplete);
    input.value = answers[step.id] || "";
    input.addEventListener("input", function () {
      answers[step.id] = input.value;
    });
    label.appendChild(input);
    form.appendChild(label);
    if (step.counter) {
      var counter = el("p", { "class": "apply-counter", "aria-live": "polite" });
      form.appendChild(counter);
      bindCounter(input, counter, step.maxlength || 200);
    }
    var next = el("button", { type: "submit", "class": "btn" }, "Next");
    actions.appendChild(next);
    if (step.skipLabel) {
      var skip = el("button", { type: "button", "class": "btn btn-secondary" }, step.skipLabel);
      skip.addEventListener("click", function () {
        answers[step.id] = step.skipValue;
        index += 1;
        show();
      });
      actions.appendChild(skip);
    }
    backButton(actions);
    form.appendChild(error);
    form.appendChild(actions);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = String(input.value || "").trim();
      if (!value) {
        error.hidden = false;
        error.textContent = "Please fill this in.";
        input.focus();
        return;
      }
      answers[step.id] = value.slice(0, step.maxlength || 200);
      index += 1;
      show();
    });
    screen.appendChild(form);
    input.focus();
    return h;
  }

  if (screen) show();
})();
