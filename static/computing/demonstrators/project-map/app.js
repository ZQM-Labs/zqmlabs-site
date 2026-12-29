(function () {
  "use strict";
  var status = document.getElementById("map-status");
  var container = document.getElementById("map");
  if (!container) return;
  function report(message) { if (status) status.textContent = message; }
  try {
    var map = L.map(container, { scrollWheelZoom: false }).setView([29.0, -81.0], 9);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors"
    }).addTo(map);
    map.on("load", function () {
      report("Map interface demonstration loaded. Park and beach-access records are withheld pending source-rights and provenance review.");
    });
    report("Basemap only. No park or beach-access locations are published.");
  } catch (error) {
    report("Interactive map unavailable. No park or beach-access locations are published.");
    container.setAttribute("role", "img");
    container.setAttribute("aria-label", "Map unavailable; park and beach-access data are withheld.");
  }
})();
