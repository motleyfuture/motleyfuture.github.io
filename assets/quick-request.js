(function () {
  var PHONE = "+14087776145";
  var PHONE_DISPLAY = "(408) 777-6145";
  var EMAIL = "richard@motleyfuture.com";

  function track(name, url) {
    if (typeof gtag === "function") {
      gtag("event", name, { link_url: url, transport_type: "beacon" });
    }
  }

  function formEl() {
    return document.getElementById("quick-request");
  }

  function setIntent(value) {
    var form = formEl();
    if (!form || !value) return;
    var select = form.querySelector('[name="intent"]');
    if (!select) return;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === value) {
        select.selectedIndex = i;
        return;
      }
    }
  }

  function fieldValue(form, name) {
    var field = form.querySelector('[name="' + name + '"]');
    return field ? String(field.value || "").trim() : "";
  }

  function showError(form, message) {
    var error = form.querySelector(".quick-request-error");
    if (!error) return;
    error.hidden = !message;
    error.textContent = message || "";
  }

  function showStatus(form, message, ok) {
    var status = form.querySelector(".quick-request-status");
    if (!status) return;
    status.textContent = message || "";
    if (ok) status.classList.add("is-ok");
    else status.classList.remove("is-ok");
  }

  function buildMessage(form) {
    var name = fieldValue(form, "name");
    var business = fieldValue(form, "business");
    var contact = fieldValue(form, "contact");
    var intent = fieldValue(form, "intent");
    var note = fieldValue(form, "note");
    var lines = [
      "Quick request for Motley Future",
      "Name: " + name,
      "Business: " + business,
      "Phone or email: " + contact,
      "Request: " + intent
    ];
    if (note) lines.push("Note: " + note);
    lines.push("");
    lines.push("Text: " + PHONE_DISPLAY);
    lines.push("Email: " + EMAIL);
    return {
      name: name,
      business: business,
      contact: contact,
      intent: intent,
      note: note,
      text: lines.join("\n")
    };
  }

  function validate(form) {
    var data = buildMessage(form);
    if (!data.name) return "Please enter your name.";
    if (!data.business) return "Please enter your business name.";
    if (!data.contact) return "Please enter a phone number or email.";
    if (!data.intent) return "Please choose what you want.";
    return "";
  }

  function smsUrl(body) {
    return "sms:" + PHONE + "?&body=" + encodeURIComponent(body);
  }

  function mailUrl(subject, body) {
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function readyForm(action) {
    var form = formEl();
    if (!form) return null;
    var error = validate(form);
    if (error) {
      showError(form, error);
      showStatus(form, "");
      var firstInvalid = form.querySelector("input, select, textarea");
      if (firstInvalid) firstInvalid.focus();
      return null;
    }
    showError(form, "");
    return { form: form, data: buildMessage(form), action: action };
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target && event.target.closest ? event.target.closest("[data-request]") : null;
    if (trigger) {
      setIntent(trigger.getAttribute("data-request"));
    }

    var form = formEl();
    if (!form) return;

    if (event.target.closest && event.target.closest(".quick-request-sms")) {
      event.preventDefault();
      var smsReady = readyForm("sms");
      if (!smsReady) return;
      var smsHref = smsUrl(smsReady.data.text);
      track("click_sms", smsHref);
      window.location.href = smsHref;
      return;
    }

    if (event.target.closest && event.target.closest(".quick-request-email")) {
      event.preventDefault();
      var mailReady = readyForm("email");
      if (!mailReady) return;
      var mailHref = mailUrl(mailReady.data.intent + " from " + mailReady.data.business, mailReady.data.text);
      track("click_email", mailHref);
      window.location.href = mailHref;
      return;
    }

    if (event.target.closest && event.target.closest(".quick-request-copy")) {
      event.preventDefault();
      var copyReady = readyForm("copy");
      if (!copyReady) return;
      var button = form.querySelector(".quick-request-copy");
      copyText(copyReady.data.text).then(function () {
        if (button) button.textContent = "Copied!";
        showStatus(form, "Copied! Paste it into a text or email to " + PHONE_DISPLAY + " or " + EMAIL + ".", true);
        window.setTimeout(function () {
          if (button) button.textContent = "Copy Request to Clipboard";
        }, 2200);
      }).catch(function () {
        showStatus(form, "Copy failed. Select the note and copy it yourself, then text " + PHONE_DISPLAY + ".", false);
      });
    }
  });

  var form = formEl();
  if (form) {
    var defaultIntent = form.getAttribute("data-default-intent");
    if (defaultIntent) setIntent(defaultIntent);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var smsReady = readyForm("sms");
      if (!smsReady) return;
      var smsHref = smsUrl(smsReady.data.text);
      track("click_sms", smsHref);
      window.location.href = smsHref;
    });
  }
})();
