(function () {
  "use strict";

  var MAX_PHOTOS = 8;
  var MAX_TOTAL_BYTES = 8.5 * 1024 * 1024;
  var photos = [];
  var photoChain = Promise.resolve();
  var photosBusy = false;
  var sending = false;
  var temporarilyDisabled = [];

  var form = document.getElementById("cna-form");
  var sendButton = document.getElementById("send");

  function scrollBehavior() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  function leadTarget() {
    return String(window.ADVISOR_EMAIL || "").trim();
  }

  function configureForm() {
    var target = leadTarget();
    if (!target) {
      sendButton.disabled = true;
      var banner = document.getElementById("form-alert");
      banner.hidden = false;
      banner.textContent = "This form is missing ADVISOR_EMAIL in js/config.js.";
      return;
    }
    form.action = "https://formsubmit.co/" + target;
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

      var swatch = document.createElement("div");
      swatch.className = "swatch";
      swatch.style.background = paintStyle(car);
      swatch.style.color = safeHex(car.ink, "#f4f6f8");

      var finish = document.createElement("span");
      finish.className = "swatch-kicker";
      finish.textContent = "Finish";
      var colorName = document.createElement("span");
      colorName.className = "swatch-name";
      colorName.textContent = car.color || "Color on request";
      swatch.append(finish, colorName);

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

      var spacer = document.createElement("div");
      spacer.className = "car-spacer";
      spacer.setAttribute("aria-hidden", "true");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-ghost inquire";
      button.textContent = "Inquire About This Vehicle";
      button.dataset.inquire = label;
      body.append(spacer, button);

      article.append(swatch, body);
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

  function formatBytes(bytes) {
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function setPhotoStatus(message) {
    var el = document.getElementById("photo-status");
    if (message) {
      el.textContent = message;
      return;
    }
    if (photosBusy) {
      el.textContent = "Resizing photos on your phone…";
      return;
    }
    if (!photos.length) {
      el.textContent = "";
      return;
    }
    var bytes = photos.reduce(function (sum, photo) {
      return sum + photo.file.size;
    }, 0);
    el.textContent =
      photos.length +
      (photos.length === 1 ? " photo ready · about " : " photos ready · about ") +
      formatBytes(bytes) +
      " after resizing";
  }

  function renderThumbs() {
    var list = document.getElementById("thumbs");
    list.replaceChildren();
    photos.forEach(function (photo, index) {
      var item = document.createElement("li");
      item.className = "thumb";
      var img = document.createElement("img");
      img.src = photo.url;
      img.alt = "Trade photo " + (index + 1);
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "thumb-remove";
      remove.setAttribute("aria-label", "Remove photo " + (index + 1));
      remove.textContent = "×";
      remove.addEventListener("click", function () {
        removePhoto(photo.id);
      });
      item.append(img, remove);
      list.append(item);
    });
    setPhotoStatus();
  }

  function syncPhotoInput() {
    var input = document.getElementById("trade-photos");
    var transfer = new DataTransfer();
    photos.forEach(function (photo) {
      transfer.items.add(photo.file);
    });
    input.files = transfer.files;
  }

  function removePhoto(id) {
    var index = photos.findIndex(function (photo) {
      return photo.id === id;
    });
    if (index === -1) return;
    URL.revokeObjectURL(photos[index].url);
    photos.splice(index, 1);
    syncPhotoInput();
    renderThumbs();
  }

  function renderBitmap(bitmap, maxEdge, quality) {
    var scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    var width = Math.max(1, Math.round(bitmap.width * scale));
    var height = Math.max(1, Math.round(bitmap.height * scale));
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    return new Promise(function (resolve, reject) {
      canvas.toBlob(
        function (blob) {
          if (!blob) reject(new Error("encode"));
          else resolve(blob);
        },
        "image/jpeg",
        quality
      );
    });
  }

  async function compressImage(file, index) {
    var bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch (err) {
      bitmap = await createImageBitmap(file);
    }
    try {
      var blob = await renderBitmap(bitmap, 1600, 0.72);
      if (blob.size > 700 * 1024) blob = await renderBitmap(bitmap, 1280, 0.62);
      if (blob.size > 700 * 1024) blob = await renderBitmap(bitmap, 1024, 0.55);
      var base = file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32);
      return new File([blob], (base || "trade-photo") + "-" + index + ".jpg", {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    } finally {
      if (bitmap.close) bitmap.close();
    }
  }

  async function ingestPhotos(fileList) {
    var incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    var notes = [];
    photosBusy = true;
    setPhotoStatus();
    for (var i = 0; i < incoming.length; i += 1) {
      var file = incoming[i];
      if (photos.length >= MAX_PHOTOS) {
        notes.push("8 photos is the limit for one email.");
        break;
      }
      if (!file.type || file.type.indexOf("image/") !== 0) {
        notes.push(file.name + " is not an image, so it was skipped.");
        continue;
      }
      if (file.size > 30 * 1024 * 1024) {
        notes.push(file.name + " is too large to resize here.");
        continue;
      }
      try {
        var compressed = await compressImage(file, photos.length + 1);
        photos.push({
          id: Date.now().toString(36) + photos.length,
          file: compressed,
          url: URL.createObjectURL(compressed),
        });
      } catch (err) {
        notes.push("Couldn't read " + file.name + ". Try a JPG.");
      }
    }
    photosBusy = false;
    syncPhotoInput();
    renderThumbs();
    if (notes.length) setPhotoStatus(notes.join(" "));
  }

  function bindPhotos() {
    var input = document.getElementById("trade-photos");
    input.addEventListener("change", function () {
      var picked = Array.from(input.files || []);
      photoChain = photoChain
        .then(function () {
          return ingestPhotos(picked);
        })
        .catch(function () {
          photosBusy = false;
          setPhotoStatus("Couldn't resize those photos. Try a JPG.");
        });
    });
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
      var bytes = photos.reduce(function (sum, photo) {
        return sum + photo.file.size;
      }, 0);
      if (bytes > MAX_TOTAL_BYTES) {
        errors.push({
          id: "trade-photos",
          message: "Those photos are still over the email limit. Remove one or two.",
        });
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

  function restoreDisabledFields() {
    temporarilyDisabled.splice(0).forEach(function (el) {
      el.disabled = false;
    });
  }

  function preparePayload() {
    form.querySelectorAll('input[type="text"], input[type="tel"], input[type="email"], textarea').forEach(
      function (el) {
        if (el.disabled || el.name === "_honey") return;
        el.value = el.value.trim();
      }
    );

    var name = valueOf("name").replace(/[\r\n]+/g, " ");
    document.getElementById("name").value = name;
    document.getElementById("lead-subject").value = "New @fastlaneshane Lead — " + name;

    var email = valueOf("email");
    var reply = document.getElementById("lead-replyto");
    if (email) {
      reply.disabled = false;
      reply.value = email;
    } else {
      reply.value = "";
      reply.disabled = true;
    }

    var next = new URL("thanks.html", window.location.href);
    var first = name.split(/\s+/)[0];
    if (first) next.searchParams.set("name", first.slice(0, 40));
    document.getElementById("lead-next").value = next.href;

    var picked = Array.from(form.querySelectorAll(".incentive:checked")).map(function (el) {
      return el.value;
    });
    var incentives = document.getElementById("incentives-field");
    if (picked.length) {
      incentives.disabled = false;
      incentives.value = picked.join(", ");
    } else {
      incentives.value = "";
      incentives.disabled = true;
    }

    form.querySelectorAll("[data-money]").forEach(function (el) {
      if (el.disabled) return;
      if (el.value.trim()) el.value = cleanMoney(el.value);
    });

    var vin = document.getElementById("vin");
    if (!vin.disabled && vin.value) vin.value = vin.value.replace(/\s+/g, "").toUpperCase();

    form.querySelectorAll("[data-omit-empty]").forEach(function (el) {
      if (el.disabled) return;
      if (!String(el.value || "").trim()) {
        el.disabled = true;
        temporarilyDisabled.push(el);
      }
    });
  }

  function setSending(isSending) {
    sending = isSending;
    sendButton.disabled = isSending;
    sendButton.textContent = isSending ? "Sending…" : "Send to Shane";
  }

  function bindSubmit() {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (sending) return;
      setSending(true);
      photoChain
        .then(function () {
          clearErrors();
          var errors = validate();
          if (errors.length) {
            setSending(false);
            showErrors(errors);
            return;
          }
          if (form.action.indexOf("formsubmit.co") === -1) {
            setSending(false);
            showErrors([
              {
                id: "name",
                message: "Couldn't send this from the page. Message Shane on TikTok @fastlaneshane.",
              },
            ]);
            return;
          }
          preparePayload();
          window.setTimeout(function () {
            if (!sending) return;
            restoreDisabledFields();
            setSending(false);
            showErrors([
              {
                id: "name",
                message: "The send didn't go through. Check your connection and try again.",
              },
            ]);
          }, 60000);
          form.submit();
        })
        .catch(function () {
          setSending(false);
          showErrors([
            {
              id: "trade-photos",
              message: "Couldn't prepare the photos. Remove them and try again, or send without photos.",
            },
          ]);
        });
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
    restoreDisabledFields();
    if (leadTarget()) setSending(false);
  });

  configureForm();
  bindPanels();
  bindJumps();
  renderInventory();
  bindInquire();
  bindPhotos();
  bindSubmit();
  setPanelOpen(document.getElementById("trade"), false);
})();
