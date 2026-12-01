(function () {
  "use strict";
  var params = new URLSearchParams(window.location.search);
  var name = (params.get("name") || "").trim();
  var safe = /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]{0,39}$/u.test(name);
  if (!safe) return;
  var heading = document.getElementById("thanks-heading");
  if (heading) heading.textContent = "Shane has your request, " + name + ".";
})();
