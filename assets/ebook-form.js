/* Live Brevo Free Tips form. Change this URL if the form endpoint is replaced. */
const EBOOK_FORM_ENDPOINT = "https://933e078d.sibforms.com/serve/MUIFAD2kQS9j_ezaMPUZCriWBalVsv2aNVDyJICOleRn4bp39wFjpH8m4vNouBKhJ_GqHd3w1-h0lrXDCVHTxxdZ4q6k1AYgSbUwrUt9Iua7hWoYXkcHoOZ1Y6DIcon9bCRLhTae-KWzZQKm7ahVV-DjW2797YtHkr4BdprOPUqesNIIh941dZq5kIdQrGHYxbibVRAnl2lztueHbw==";
const EBOOK_PDF = "/free-tips/motley-future-free-google-tips-ebook.pdf?v=20270101d";
const OPTIN_EMAIL_KEY = "mf_optin_email";
const OPTIN_SMS_KEY = "mf_optin_sms";

(function () {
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

  function setError(form, message) {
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

  function bindPhone(input) {
    if (!input) return;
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

  function validate(form) {
    var email = String(form.EMAIL.value || "").trim();
    var phone = usPhoneDigits(form.SMS.value);
    if (!validEmail(email)) return "Enter a valid email address.";
    if (phone.length < 10) return "Enter a 10 digit phone number.";
    if (phone.length !== 10) return "Enter a 10 digit phone number.";
    if (!form.sms_consent || !form.sms_consent.checked) return "Please agree to get the free guide link by text.";
    if (form.email_address_check && String(form.email_address_check.value || "").trim()) return "Something went wrong. Please try again.";
    return "";
  }

  function saveOptin(form) {
    try {
      sessionStorage.setItem(OPTIN_EMAIL_KEY, String(form.EMAIL.value || "").trim());
      sessionStorage.setItem(OPTIN_SMS_KEY, usPhoneDigits(form.SMS.value));
    } catch (e) {}
  }

  function showSuccess(form) {
    var success = document.createElement("div");
    success.className = "form-success";
    success.setAttribute("role", "status");
    success.innerHTML = '<p>Your guide is ready. Your code: TIPS10. Enter it when you subscribe for 10% off your first month.</p><a class="btn" href="' + EBOOK_PDF + '">Open the free guide</a><a class="btn btn-subscribe" href="/subscribe/?code=TIPS10">Subscribe</a>';
    form.replaceWith(success);
  }

  function brevoBody(form) {
    var body = new FormData();
    body.append("EMAIL", String(form.EMAIL.value || "").trim());
    body.append("SMS__COUNTRY_CODE", "+1");
    body.append("SMS", usPhoneDigits(form.SMS.value));
    body.append("email_address_check", "");
    body.append("locale", "en");
    body.append("html_type", "simple");
    return body;
  }

  function submitForm(form) {
    var problem = validate(form);
    if (problem) {
      setError(form, problem);
      return;
    }
    setError(form, "");
    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;

    fetch(EBOOK_FORM_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      body: brevoBody(form)
    }).then(function () {
      saveOptin(form);
      showSuccess(form);
    }).catch(function () {
      if (button) button.disabled = false;
      setError(form, "Something went wrong. Please try again, or email richard@motleyfuture.com.");
    });
  }

  document.querySelectorAll("form.ebook-form").forEach(function (form) {
    form.action = EBOOK_FORM_ENDPOINT;
    form.method = "POST";
    bindPhone(form.SMS);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitForm(form);
    });
  });
})();
