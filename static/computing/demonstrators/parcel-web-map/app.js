(function () {
  "use strict";
  var status = document.getElementById("map-status");
  var container = document.getElementById("map");
  if (!container) return;
  function report(message) { if (status) status.textContent = message; }
  try {
    if (typeof maplibregl === "undefined" || !maplibregl.supported()) {
      throw new Error("MapLibre is unavailable or unsupported.");
    }
    var map = new maplibregl.Map({
      container: container,
      style: {
        version: 8,
        sources: {
          streets: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors"
          }
        },
        layers: [{ id: "streets", type: "raster", source: "streets" }]
      },
      center: [-81.0, 29.0],
      zoom: 8,
      cooperativeGestures: true
    });
    map.addControl(new maplibregl.NavigationControl(), "top-right");
    map.on("load", function () {
      report("Map interface demonstration loaded. No source-derived parcel, wetland, or flood features are published.");
    });
    map.on("error", function () {
      report("The basemap is unavailable. No source-derived parcel, wetland, or flood features are published.");
    });
    var fit = document.getElementById("fit-florida");
    if (fit) fit.addEventListener("click", function () {
      map.fitBounds([[-87.7, 24.4], [-79.8, 31.1]], { padding: 24 });
    });
  } catch (error) {
    report("Interactive map unavailable. No source-derived parcel, wetland, or flood features are published.");
    container.setAttribute("role", "img");
    container.setAttribute("aria-label", "Map unavailable; source-derived parcel, wetland, and flood features are withheld.");
  }
})();
