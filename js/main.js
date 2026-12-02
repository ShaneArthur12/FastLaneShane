(function () {
  "use strict";

  var sending = false;

  var form = document.getElementById("cna-form");
  var sendButton = document.getElementById("send");

  function scrollBehavior() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  function accessKey() {
    return String(window.WEB3FORMS_ACCESS_KEY || "").trim();
  }

  function configureForm() {
    if (accessKey()) return;
    sendButton.disabled = true;
    var banner = document.getElementById("form-alert");
    banner.hidden = false;
    banner.textContent = "This form is missing WEB3FORMS_ACCESS_KEY in js/config.js.";
  }

  function setPanelOpen(panel, open) {
    var button = panel.querySelector(".section-toggle");
    var body = panel.querySelector(".section-panel");
    button.setAttribute("aria-expanded", open ? "true" : "false");
    body.hidden = !open;
    panel.classList.toggle("is-open", open);
    if (panel.id === "trade") {
      document.getElementById("trade-fields").disabled = !open;
    }
  }

  function bindPanels() {
    document.querySelectorAll(".panel").forEach(function (panel) {
      var button = panel.querySelector(".section-toggle");
      button.addEventListener("click", function () {
        var open = button.getAttribute("aria-expanded") === "true";
        setPanelOpen(panel, !open);
      });
    });
    var removeTrade = document.getElementById("trade-remove");
    if (removeTrade) {
      removeTrade.addEventListener("click", function () {
        setPanelOpen(document.getElementById("trade"), false);
      });
    }
  }

  function bindJumps() {
    document.querySelectorAll("[data-open]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var panel = document.getElementById(link.getAttribute("data-open"));
        if (!panel) return;
        event.preventDefault();
        setPanelOpen(panel, true);
        var target = document.querySelector(link.getAttribute("href"));
        if (target) target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      });
    });
  }

  function safeHex(value, fallback) {
    return typeof value === "string" && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)
      ? value
      : fallback;
  }

  function paintStyle(car) {
    var fallback = ["#2a2e36", "#12141a"];
    var stops = Array.isArray(car.paint) && car.paint.length >= 2 ? car.paint : fallback;
    return (
      "linear-gradient(155deg, " +
      safeHex(stops[0], fallback[0]) +
      ", " +
      safeHex(stops[1], fallback[1]) +
      ")"
    );
  }

  function formatPrice(value) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
      });
    }
    return String(value == null ? "" : value);
  }

  function inquireLabel(car) {
    if (car.inquireLabel) return String(car.inquireLabel);
    var name = [car.year, car.make, car.model].filter(Boolean).join(" ");
    return car.color ? name + " — " + car.color : name;
  }

  function renderInventory() {
    var root = document.getElementById("inventory-list");
    var cars = Array.isArray(window.FEATURED_VEHICLES) ? window.FEATURED_VEHICLES : [];
    root.replaceChildren();
    if (!cars.length) {
      var empty = document.createElement("p");
      empty.className = "empty-inventory";
      empty.textContent =
        "No featured vehicles are listed right now. Tell Shane what you are looking for in the form below.";
      root.append(empty);
      return;
    }

    cars.forEach(function (car) {
      var label = inquireLabel(car);
      var article = document.createElement("article");
      article.className = "car";

      var media;
      if (car.image) {
        media = document.createElement("img");
        media.className = "car-photo";
        media.src = car.image;
        media.alt = [car.year, car.make, car.model].filter(Boolean).join(" ");
        media.width = 1024;
        media.height = 768;
        media.loading = "lazy";
        media.decoding = "async";
      } else {
        media = document.createElement("div");
        media.className = "swatch";
        media.style.background = paintStyle(car);
        media.style.color = safeHex(car.ink, "#f4f6f8");

        var finish = document.createElement("span");
        finish.className = "swatch-kicker";
        finish.textContent = "Finish";
        var colorName = document.createElement("span");
        colorName.className = "swatch-name";
        colorName.textContent = car.color || "Color on request";
        media.append(finish, colorName);
      }

      var body = document.createElement("div");
      body.className = "car-body";

      var kicker = document.createElement("p");
      kicker.className = "car-kicker";
      kicker.textContent = [car.condition || "Featured", car.year].filter(Boolean).join(" · ");

      var make = document.createElement("p");
      make.className = "car-make";
      make.textContent = car.make || "";

      var title = document.createElement("h3");
      title.className = "car-model";
      title.textContent = car.model || "Vehicle";

      var price = document.createElement("p");
      price.className = "car-price";
      price.textContent = formatPrice(car.price);

      var miles = document.createElement("p");
      miles.className = "car-miles";
      miles.textContent =
        car.milesLabel ||
        (typeof car.miles === "number" ? car.miles.toLocaleString("en-US") + " miles" : "");

      body.append(kicker, make, title, price, miles);

      if (car.headline) {
        var headline = document.createElement("p");
        headline.className = "car-headline";
        headline.textContent = car.headline;
        body.append(headline);
      }

      if (Array.isArray(car.details) && car.details.length) {
        var list = document.createElement("ul");
        list.className = "car-details";
        car.details.forEach(function (item) {
          var li = document.createElement("li");
          li.textContent = String(item);
          list.append(li);
        });
        body.append(list);
      }

      if (car.url) {
        var listing = document.createElement("a");
        listing.className = "car-link";
        listing.href = car.url;
        listing.target = "_blank";
        listing.rel = "noopener noreferrer";
        listing.textContent = "View dealer listing";
        body.append(listing);
      }

      var spacer = document.createElement("div");
      spacer.className = "car-spacer";
      spacer.setAttribute("aria-hidden", "true");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-ghost inquire";
      button.textContent = "Inquire About This Vehicle";
      button.dataset.inquire = label;
      body.append(spacer, button);

      article.append(media, body);
      root.append(article);
    });
  }

  function applyVehicle(label) {
    var input = document.getElementById("vehicle");
    input.value = label;
    setPanelOpen(document.getElementById("vehicle-section"), true);
    var banner = document.getElementById("prefill-banner");
    banner.hidden = false;
    banner.textContent =
      "Added to your note: " + label + ". Enter your name and a phone or email, then send.";
    input.closest(".field").classList.add("is-prefilled");
    window.setTimeout(function () {
      input.closest(".field").classList.remove("is-prefilled");
    }, 2400);
    document.getElementById("cna").scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  }

  function bindInquire() {
    document.getElementById("inventory-list").addEventListener("click", function (event) {
      var button = event.target.closest("[data-inquire]");
      if (!button) return;
      applyVehicle(button.dataset.inquire);
    });
    document.getElementById("vehicle").addEventListener("input", function () {
      document.getElementById("prefill-banner").hidden = true;
    });
  }

  function bindVin() {
    var vin = document.getElementById("vin");
    var vinCount = document.getElementById("vin-count");
    function updateVin() {
      vinCount.textContent = vin.value.replace(/\s+/g, "").length + "/17";
    }
    vin.addEventListener("input", updateVin);
    vin.addEventListener("blur", function () {
      vin.value = vin.value.replace(/\s+/g, "").toUpperCase();
      updateVin();
    });
  }

  function valueOf(id) {
    return document.getElementById(id).value.trim();
  }

  function isEmail(value) {
    return value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isPhone(digits) {
    return digits.length === 10 || (digits.length === 11 && digits.charAt(0) === "1");
  }

  function selectedRadio(name) {
    var checked = form.querySelector('input[type="radio"][name="' + name + '"]:checked');
    return checked ? checked.value : "";
  }

  function validate() {
    var errors = [];
    var name = valueOf("name");
    var phone = valueOf("phone");
    var email = valueOf("email");
    var phoneDigits = phone.replace(/\D/g, "");
    var phoneValid = phone !== "" && isPhone(phoneDigits);
    var emailValid = email !== "" && isEmail(email);
    var preferred = selectedRadio("Preferred Contact");

    if (name.length < 2) {
      errors.push({ id: "name", message: "Add your name so Shane knows who to ask for." });
    }
    if (phone && !phoneValid) {
      errors.push({ id: "phone", message: "Use a 10-digit phone number." });
    }
    if (email && !emailValid) {
      errors.push({ id: "email", message: "That email doesn't look complete." });
    }
    if (!phoneValid && !emailValid && !phone && !email) {
      errors.push({
        id: "phone",
        message: "Add a phone number or an email so Shane can reach you.",
      });
      errors.push({
        id: "email",
        message: "Add a phone number or an email so Shane can reach you.",
      });
    }
    if ((preferred === "Call" || preferred === "Text") && !phoneValid && !phone) {
      errors.push({ id: "phone", message: "Add a phone number so Shane can call or text." });
    }
    if (preferred === "Email" && !emailValid && !email) {
      errors.push({ id: "email", message: "Add an email address so Shane can email you." });
    }

    var zip = valueOf("zip");
    if (zip && !/^\d{5}(-\d{4})?$/.test(zip)) {
      errors.push({ id: "zip", message: "Use a 5-digit ZIP, like 46375." });
    }

    form.querySelectorAll("[data-money]").forEach(function (el) {
      if (el.disabled) return;
      var raw = el.value.trim();
      if (raw && !/\d/.test(raw)) {
        errors.push({ id: el.id, message: "Use a dollar amount, like 800." });
      }
    });

    var tradeOn = !document.getElementById("trade-fields").disabled;
    if (tradeOn) {
      var vin = valueOf("vin").replace(/\s+/g, "").toUpperCase();
      if (vin && !/^[A-Z0-9]{17}$/.test(vin)) {
        errors.push({ id: "vin", message: "A VIN is 17 letters and numbers." });
      } else if (vin && /[IOQ]/.test(vin)) {
        errors.push({
          id: "vin",
          message: "VINs don't use the letters I, O, or Q. Check the sticker.",
        });
      }
      var year = valueOf("trade-year");
      if (year && !/^(19|20)\d{2}$/.test(year)) {
        errors.push({ id: "trade-year", message: "Use a 4-digit year, like 2021." });
      }
      var miles = valueOf("trade-miles").replace(/,/g, "");
      if (miles && !/^\d{1,6}$/.test(miles)) {
        errors.push({ id: "trade-miles", message: "Enter the mileage as a number." });
      }
    }

    var seen = new Set();
    return errors.filter(function (error) {
      if (seen.has(error.id)) return false;
      seen.add(error.id);
      return true;
    });
  }

  function clearErrors() {
    document.querySelectorAll(".has-error").forEach(function (el) {
      el.classList.remove("has-error");
    });
    document.querySelectorAll(".field-error").forEach(function (el) {
      el.hidden = true;
      el.textContent = "";
    });
    form.querySelectorAll("[aria-invalid]").forEach(function (el) {
      el.removeAttribute("aria-invalid");
    });
    var banner = document.getElementById("form-alert");
    banner.hidden = true;
    banner.replaceChildren();
  }

  function focusControl(el) {
    if (!el) return;
    if (el.matches("fieldset")) {
      var radio = el.querySelector("input");
      if (radio) radio.focus({ preventScroll: true });
      return;
    }
    if (el.focus) el.focus({ preventScroll: true });
  }

  function showErrors(errors) {
    var banner = document.getElementById("form-alert");
    var title = document.createElement("p");
    title.className = "alert-title";
    title.textContent = "Check the highlighted fields.";
    var list = document.createElement("ul");
    var seenMessages = new Set();
    errors.forEach(function (error) {
      var control = document.getElementById(error.id);
      var field = control ? control.closest(".field") || control.closest("fieldset") || control : null;
      if (field) field.classList.add("has-error");
      if (control && control.matches("input, select, textarea")) {
        control.setAttribute("aria-invalid", "true");
      }
      var message = document.getElementById(error.id + "-error");
      if (message) {
        message.hidden = false;
        message.textContent = error.message;
      }
      if (!seenMessages.has(error.message)) {
        seenMessages.add(error.message);
        var item = document.createElement("li");
        item.textContent = error.message;
        list.append(item);
      }
      var section = control ? control.closest(".panel") : null;
      if (section) setPanelOpen(section, true);
    });
    banner.replaceChildren(title, list);
    banner.hidden = false;
    focusControl(document.getElementById(errors[0].id));
    banner.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
  }

  function cleanMoney(raw) {
    var trimmed = raw.trim();
    var numeric = trimmed.replace(/[$,\s]/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(numeric)) return trimmed;
    var amount = Number(numeric);
    return amount.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    });
  }

  function normalizedName() {
    return valueOf("name").replace(/[\r\n]+/g, " ").trim();
  }

  function thanksLocation(name) {
    var first = name.split(/\s+/)[0] || "";
    if (first.length > 40) first = first.slice(0, 40);
    if (!first) return "thanks.html";
    return "thanks.html?name=" + encodeURIComponent(first);
  }

  function buildPayload(name) {
    var payload = {
      access_key: accessKey(),
      subject: "New @fastlaneshane Lead — " + name,
      from_name: "FastLaneShane Landing Page",
    };

    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (el.id === "incentives-field") {
        var picked = Array.from(form.querySelectorAll(".incentive:checked")).map(function (box) {
          return box.value;
        });
        if (picked.length) payload.Incentives = picked.join(", ");
        return;
      }
      if (!el.name || el.disabled || el.matches(":disabled") || el.name === "botcheck") return;
      if ((el.type === "radio" || el.type === "checkbox") && !el.checked) return;
      if (el.type === "file" || el.type === "submit" || el.type === "button") return;

      var value = String(el.value || "").trim();
      if (el.id === "name") value = name;
      if (el.id === "vin") value = value.replace(/\s+/g, "").toUpperCase();
      if (el.hasAttribute("data-money") && value) value = cleanMoney(value);
      if (!value) return;

      payload[el.name] = value;
      if (el.id === "email") payload.replyto = value;
    });

    payload.botcheck = false;
    return payload;
  }

  function showFormAlert(message) {
    var banner = document.getElementById("form-alert");
    var text = document.createElement("p");
    text.textContent = message;
    banner.replaceChildren(text);
    banner.hidden = false;
    banner.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
  }

  function setSending(isSending) {
    sending = isSending;
    sendButton.disabled = isSending;
    sendButton.textContent = isSending ? "Sending…" : "Send to Shane";
  }

  function sendLead(payload, name) {
    var controller = new AbortController();
    var timer = window.setTimeout(function () {
      controller.abort();
    }, 15000);

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
      .then(function (response) {
        return response.json().then(
          function (data) {
            return { response: response, data: data || {} };
          },
          function () {
            return { response: response, data: {} };
          }
        );
      })
      .then(function (result) {
        if (result.response.ok && result.data.success) {
          window.location.assign(thanksLocation(name));
          return;
        }
        setSending(false);
        showFormAlert("The send didn't go through. Check your connection and try again.");
      })
      .catch(function (err) {
        setSending(false);
        if (err && err.name === "AbortError") {
          showFormAlert("The send timed out. Check your connection and try again.");
          return;
        }
        showFormAlert("The send didn't go through. Check your connection and try again.");
      })
      .finally(function () {
        window.clearTimeout(timer);
      });
  }

  function bindSubmit() {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (sending) return;
      clearErrors();
      var errors = validate();
      if (errors.length) {
        showErrors(errors);
        return;
      }
      var bot = document.getElementById("lead-botcheck");
      if (bot && bot.checked) return;

      var name = normalizedName();
      document.getElementById("name").value = name;
      if (!accessKey()) {
        showFormAlert("This form is missing WEB3FORMS_ACCESS_KEY in js/config.js.");
        return;
      }
      setSending(true);
      sendLead(buildPayload(name), name);
    });

    form.addEventListener("input", function (event) {
      var field = event.target.closest(".field, fieldset");
      if (!field) return;
      field.classList.remove("has-error");
      var message = field.querySelector(".field-error");
      if (message) {
        message.hidden = true;
        message.textContent = "";
      }
      if (event.target.matches && event.target.matches("input, select, textarea")) {
        event.target.removeAttribute("aria-invalid");
      }
    });
  }

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    if (accessKey()) setSending(false);
  });

  configureForm();
  bindPanels();
  bindJumps();
  renderInventory();
  bindInquire();
  bindVin();
  bindSubmit();
  setPanelOpen(document.getElementById("trade"), false);
})();
