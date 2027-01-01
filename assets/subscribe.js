(function () {
  var ENDPOINT = "https://933e078d.sibforms.com/serve/MUIFACkqXsCKFZ7IrH-82v6mC9y7b7FMf5qiqk2gx5eCBYxqyZEmtTyoPNZcMKVabKYT12RSQ5R4z4_uctCDYq-A1Q-lhP2mTU2mM2dABB0N_Do_kbVL2Yku2XSeBDGswx4D2m4Lbj_gQoJYrlfC6SgbjKmNDBOHAMOyM1cukpV9WWjroCtoRmabg5-kLGeBDnRoAD5HLmCDtLZDCw==";
  var form = document.getElementById("subscribe-form");
  var thanks = document.getElementById("subscribe-thanks");
  var summary = document.getElementById("subscribe-summary");
  var monthlyTotalEl = document.getElementById("subscribe-monthly-total");
  var comboTotalEl = document.getElementById("subscribe-combo-total");
  var saveEl = document.getElementById("subscribe-save");
  var onetimeEl = document.getElementById("subscribe-onetime");
  var firstMonthEl = document.getElementById("subscribe-first-month");
  var firstChargeEl = document.getElementById("subscribe-first-charge");
  var fromMonthEl = document.getElementById("subscribe-from-month");
  var codeInput = document.getElementById("subscribe-code");
  var codeStatus = document.getElementById("subscribe-code-status");
  if (!form) return;

  var gbpInput = form.querySelector('input[data-gbp="1"]');
  var localSeoInput = form.querySelector('input[data-local-seo="1"]');
  var gbpPriceEl = document.getElementById("subscribe-gbp-price");
  var gbpChosenAlone = false;
  var GBP_FREE_LABEL = "Google Business Profile Optimization (free with Local SEO)";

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

  function localSeoOn() {
    return !!(localSeoInput && localSeoInput.checked);
  }

  function gbpIncludedFree() {
    return localSeoOn() && !!(gbpInput && gbpInput.checked);
  }

  function selectedServices() {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="service"]:checked'));
  }

  function monthlySelected() {
    return selectedServices().filter(function (input) {
      return input.getAttribute("data-monthly") === "1";
    });
  }

  function monthlyCount() {
    return monthlySelected().length;
  }

  function priceOf(input) {
    if (gbpIncludedFree() && input === gbpInput) return 0;
    return Number(input.getAttribute("data-price") || 0);
  }

  function money(amount) {
    var rounded = Math.round(amount * 100) / 100;
    return "$" + (rounded % 1 === 0 ? String(rounded) : rounded.toFixed(2));
  }

  function serviceLabel(input) {
    if (gbpIncludedFree() && input === gbpInput) return GBP_FREE_LABEL;
    return input.value;
  }

  function syncGbpOffer() {
    if (!gbpInput) return;
    if (localSeoOn()) {
      gbpInput.checked = true;
      if (gbpPriceEl) {
        gbpPriceEl.innerHTML = "<s>$497</s> Included free with Local SEO";
      }
    } else {
      gbpInput.checked = gbpChosenAlone;
      if (gbpPriceEl) gbpPriceEl.textContent = "$497 one time";
    }
  }

  function discountCode() {
    return codeInput ? String(codeInput.value || "").trim().toUpperCase() : "";
  }

  function tipsApplied() {
    return discountCode() === "TIPS10";
  }

  function setCodeStatus(message) {
    if (!codeStatus) return;
    if (message) {
      codeStatus.hidden = false;
      codeStatus.textContent = message;
    } else {
      codeStatus.hidden = true;
      codeStatus.textContent = "";
    }
  }

  function hideTipsLines() {
    if (firstMonthEl) {
      firstMonthEl.hidden = true;
      firstMonthEl.textContent = "";
    }
    if (firstChargeEl) {
      firstChargeEl.hidden = true;
      firstChargeEl.textContent = "";
    }
    if (fromMonthEl) {
      fromMonthEl.hidden = true;
      fromMonthEl.textContent = "";
    }
  }

  function updateCombo() {
    if (!summary) return;
    var selected = selectedServices();
    var monthly = monthlySelected();
    var monthlyTotal = monthly.reduce(function (sum, input) { return sum + priceOf(input); }, 0);
    var onetime = selected.filter(function (input) {
      return input.getAttribute("data-monthly") !== "1";
    }).reduce(function (sum, input) { return sum + priceOf(input); }, 0);
    var comboOn = monthly.length >= 2;
    var discounted = comboOn ? monthlyTotal * 0.9 : monthlyTotal;
    var saved = monthlyTotal - discounted;
    var code = discountCode();
    var tipsOn = code === "TIPS10";
    var firstMonthMonthly = tipsOn ? discounted * 0.9 : discounted;
    var onetimeAfterTips = tipsOn ? onetime * 0.9 : onetime;
    var firstPayment = firstMonthMonthly + onetimeAfterTips;

    summary.hidden = selected.length === 0;
    if (monthlyTotalEl) {
      monthlyTotalEl.textContent = monthly.length ? "Monthly total: " + money(monthlyTotal) + " a month" : "";
      monthlyTotalEl.hidden = monthly.length === 0;
    }
    if (comboTotalEl) {
      comboTotalEl.hidden = !comboOn;
      comboTotalEl.textContent = comboOn ? "Combo total: " + money(discounted) + " a month" : "";
    }
    if (saveEl) {
      saveEl.hidden = !comboOn;
      saveEl.textContent = "";
      if (comboOn) {
        var strong = document.createElement("strong");
        strong.textContent = "You save " + money(saved) + " a month";
        saveEl.appendChild(strong);
      }
    }
    if (onetimeEl) {
      onetimeEl.hidden = onetime === 0;
      onetimeEl.textContent = onetime ? "One time: " + money(onetime) : "";
    }

    if (!code) {
      setCodeStatus("");
      hideTipsLines();
    } else if (!tipsOn) {
      setCodeStatus("That code isn't valid.");
      hideTipsLines();
    } else {
      setCodeStatus("TIPS10 applied: 10% off your first month");
      if (monthly.length && onetime) {
        if (firstMonthEl) {
          firstMonthEl.hidden = false;
          firstMonthEl.textContent = "First month with TIPS10: " + money(firstMonthMonthly);
        }
        if (firstChargeEl) {
          firstChargeEl.hidden = false;
          firstChargeEl.textContent = "First payment with TIPS10, including one-time: " + money(firstPayment);
        }
        if (fromMonthEl) {
          fromMonthEl.hidden = false;
          fromMonthEl.textContent = "From month two: " + money(discounted) + " a month";
        }
      } else if (monthly.length) {
        if (firstMonthEl) {
          firstMonthEl.hidden = false;
          firstMonthEl.textContent = "First month with TIPS10: " + money(firstMonthMonthly);
        }
        if (fromMonthEl) {
          fromMonthEl.hidden = false;
          fromMonthEl.textContent = "From month two: " + money(discounted) + " a month";
        }
      } else if (onetime) {
        if (firstMonthEl) {
          firstMonthEl.hidden = false;
          firstMonthEl.textContent = "One time with TIPS10: " + money(onetimeAfterTips);
        }
      } else {
        hideTipsLines();
      }
    }
  }

  function setError(message) {
    var error = form.querySelector(".form-error");
    if (!error) return;
    if (message) {
      error.hidden = false;
      error.textContent = message;
    } else {
      error.hidden = true;
      error.textContent = "";
    }
  }

  form.SMS.addEventListener("input", function () {
    var start = form.SMS.selectionStart;
    var before = form.SMS.value;
    form.SMS.value = formatPhone(form.SMS.value);
    if (document.activeElement === form.SMS && typeof start === "number") {
      var delta = form.SMS.value.length - before.length;
      var next = Math.max(0, start + delta);
      try { form.SMS.setSelectionRange(next, next); } catch (e) {}
    }
  });

  form.querySelectorAll('input[name="service"]').forEach(function (input) {
    input.addEventListener("change", function () {
      if (input === gbpInput && !localSeoOn()) {
        gbpChosenAlone = gbpInput.checked;
      }
      if (input === gbpInput && localSeoOn()) {
        gbpInput.checked = true;
      }
      if (input === localSeoInput) syncGbpOffer();
      updateCombo();
    });
  });
  if (codeInput) {
    codeInput.addEventListener("input", updateCombo);
    try {
      var params = new URLSearchParams(window.location.search);
      var urlCode = String(params.get("code") || "").trim();
      if (urlCode.toUpperCase() === "TIPS10") {
        codeInput.value = "TIPS10";
      }
    } catch (e) {}
  }
  syncGbpOffer();
  updateCombo();

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var services = selectedServices();
    var email = String(form.EMAIL.value || "").trim();
    var phone = usPhoneDigits(form.SMS.value);
    if (!services.length) {
      setError("Pick at least one service.");
      return;
    }
    if (!validEmail(email)) {
      setError("Enter a valid email address.");
      form.EMAIL.focus();
      return;
    }
    if (phone.length !== 10) {
      setError("Enter a 10 digit phone number.");
      form.SMS.focus();
      return;
    }
    if (!form.sms_consent || !form.sms_consent.checked) {
      setError("Please check the box so I can text you about your subscription.");
      return;
    }
    if (form.email_address_check && String(form.email_address_check.value || "").trim()) {
      setError("Something went wrong. Please try again.");
      return;
    }
    setError("");
    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;

    var body = new FormData();
    body.append("EMAIL", email);
    body.append("FIRSTNAME", "");
    body.append("SURVEY_PHONE", formatPhone(phone));
    body.append("SURVEY_SERVICE", services.map(serviceLabel).join("; "));
    body.append("SURVEY_BUSINESS", "");
    body.append("SURVEY_BLOCKER", "");
    var comboText = monthlyCount() >= 2 ? "Combining two or more monthly services saves you 10% on each." : "";
    var codeText = tipsApplied() ? "Discount code: TIPS10" : "";
    body.append("SURVEY_BUDGET", [comboText, codeText].filter(Boolean).join(" "));
    body.append("SURVEY_LOCATION", "");
    body.append("SURVEY_WEBSITE", "");
    body.append("SURVEY_SOURCE", "Subscribe page");
    body.append("SURVEY_BIZ_NAME", "");
    body.append("email_address_check", "");
    body.append("locale", "en");
    body.append("html_type", "simple");

    fetch(ENDPOINT, {
      method: "POST",
      body: body
    }).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) throw new Error("send");
        try {
          var data = JSON.parse(text);
          if (data && data.success === false) throw new Error("send");
        } catch (err) {
          if (err && err.message === "send") throw err;
          if (text.indexOf("Got it") === -1) throw new Error("send");
        }
        form.hidden = true;
        if (thanks) {
          thanks.hidden = false;
          thanks.focus();
        }
      });
    }).catch(function () {
      if (button) button.disabled = false;
      setError("That didn't send. Try again, or email richard@motleyfuture.com.");
    });
  });
})();
