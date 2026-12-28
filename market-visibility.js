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
    } else {
      throw new Error("No cached market");
    }
  } catch (e) {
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
  }
})();

/* Rotating airline spotlight.
   These are airline discovery highlights, not live fares or paid airline advertisements.
   Replace/add entries only when approved airline promotions or affiliate feeds are available. */
(function () {
  "use strict";
  var airlines = [
    { name: "Emirates", region: "United Arab Emirates", message: "Explore international flight options with Emirates." },
    { name: "Qatar Airways", region: "Qatar", message: "Discover worldwide connections with Qatar Airways." },
    { name: "Turkish Airlines", region: "Türkiye", message: "Explore international journeys with Turkish Airlines." },
    { name: "Etihad Airways", region: "United Arab Emirates", message: "Find flight options with Etihad Airways." },
    { name: "Singapore Airlines", region: "Singapore", message: "Explore journeys across Asia and beyond with Singapore Airlines." },
    { name: "Malaysia Airlines", region: "Malaysia", message: "Discover international travel options with Malaysia Airlines." },
    { name: "British Airways", region: "United Kingdom", message: "Explore worldwide flight connections with British Airways." },
    { name: "Thai Airways", region: "Thailand", message: "Discover travel options across Asia with Thai Airways." }
  ];

  function startSpotlight() {
    var card = document.querySelector(".promo-card.airline-promo");
    if (!card) return;

    var kicker = card.querySelector(".promo-kicker");
    var heading = card.querySelector("h2");
    var paragraph = card.querySelector("p");
    var status = card.querySelector(".promo-status");
    if (!kicker || !heading || !paragraph || !status) return;

    var index = 0;
    function showAirline() {
      var airline = airlines[index];
      kicker.textContent = "Airline spotlight · " + airline.region;
      heading.textContent = airline.name;
      paragraph.textContent = airline.message;
      status.textContent = "Request flight details";
      status.setAttribute("role", "link");
      status.setAttribute("tabindex", "0");
      status.setAttribute("aria-label", "Request flight details for " + airline.name);
      status.style.cursor = "pointer";
      status.onclick = function () { window.location.href = "airline-tickets.html"; };
      status.onkeydown = function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.location.href = "airline-tickets.html";
        }
      };
      index = (index + 1) % airlines.length;
    }

    showAirline();
    window.setInterval(showAirline, 6500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startSpotlight);
  } else {
    startSpotlight();
  }
})();