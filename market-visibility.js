/* TEMPORARY Pakistan-market visibility for Azam Aviation.
   Turn off by removing this script include and the data-pk-market-only attributes.
   This is display-level geo-targeting, not security or server-side access control. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("market-check-pending");

  var style = document.createElement("style");
  style.textContent =
    "html.market-check-pending body{visibility:hidden}" +
    "[data-pk-market-only]{display:none!important}" +
    "html.market-pk [data-pk-market-only]{display:revert!important}";
  document.head.appendChild(style);

  var isVisaPage = /\/visas\.html$/i.test(window.location.pathname);

  function applyMarket(countryCode) {
    if (countryCode === "PK") {
      root.classList.add("market-pk");
    } else {
      root.classList.add("market-global");
      if (isVisaPage) {
        window.location.replace(new URL("index.html", window.location.href).href);
        return;
      }
    }
    root.classList.remove("market-check-pending");
  }

  try {
    var cached = window.sessionStorage.getItem("azamAviationMarketCountry");
    if (cached && /^[A-Z]{2}$/.test(cached)) {
      applyMarket(cached);
      return;
    }
  } catch (e) {}

  var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timeout = window.setTimeout(function () {
    if (controller) controller.abort();
  }, 4500);

  fetch("https://ipapi.co/country/", {
    method: "GET",
    cache: "no-store",
    credentials: "omit",
    signal: controller ? controller.signal : undefined
  })
    .then(function (response) {
      if (!response.ok) throw new Error("Country lookup unavailable");
      return response.text();
    })
    .then(function (countryCode) {
      window.clearTimeout(timeout);
      countryCode = countryCode.trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(countryCode)) throw new Error("Invalid country code");
      try {
        window.sessionStorage.setItem("azamAviationMarketCountry", countryCode);
      } catch (e) {}
      applyMarket(countryCode);
    })
    .catch(function () {
      window.clearTimeout(timeout);
      /* Fail open so a temporary lookup outage does not block Pakistan customers.
         During an outage, overseas visitors may also see the Pakistan-only content. */
      applyMarket("PK");
    });
})();