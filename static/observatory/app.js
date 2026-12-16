/* ZQM Observatory public map shell.
   Source-derived map features are intentionally withheld pending
   source-specific rights, privacy, and publication review. */
(function () {
  'use strict';
  var statusEl = document.getElementById('observatory-map-status');
  var mapEl = document.getElementById('observatory-map');
  if (!mapEl) return;
  function setStatus(message) {
    if (statusEl) statusEl.textContent = message;
  }
  var map;
  try {
    if (typeof maplibregl === 'undefined' ||
        typeof maplibregl.supported !== 'function' ||
        !maplibregl.supported()) {
      throw new Error('Map rendering is unsupported.');
    }
    map = new maplibregl.Map({
      container: 'observatory-map',
      style: {
        version: 8,
        sources: {
          streets: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }
        },
        layers: [{ id: 'basemap-streets', type: 'raster', source: 'streets' }]
      },
      center: [-82.0, 28.0],
      zoom: 6,
      attributionControl: true,
      cooperativeGestures: true
    });
  } catch (error) {
    setStatus('Interactive map could not be initialized. No permit or district dataset is published in this demonstration.');
    mapEl.setAttribute('role', 'img');
    mapEl.setAttribute('aria-label', 'Interactive map could not be initialized. No permit or district dataset is published.');
    return;
  }
  try {
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.FullscreenControl(), 'top-right');
  } catch (error) {
    setStatus('Interactive map controls could not be initialized. No permit or district dataset is published in this demonstration.');
    mapEl.setAttribute('role', 'img');
    mapEl.setAttribute('aria-label', 'Interactive map controls unavailable. No permit or district dataset is published.');
    return;
  }
  map.on('error', function () {
    setStatus('The basemap or map service is unavailable. No permit or district dataset is published in this demonstration.');
    mapEl.setAttribute('role', 'img');
    mapEl.setAttribute('aria-label', 'Basemap unavailable. No permit or district dataset is published.');
  });
  map.on('load', function () {
    setStatus('Demonstration map shell loaded. Permit and district features are withheld pending source-rights, privacy, and publication review. No activity or coverage conclusion can be drawn from this empty map.');
  });
  var fit = document.getElementById('obs-fit-florida');
  if (fit) fit.addEventListener('click', function () {
    map.fitBounds([[-87.7, 24.4], [-79.8, 31.1]], { padding: 24 });
  });
  var streets = document.getElementById('obs-basemap-streets');
  if (streets) streets.checked = true;
  var aerial = document.getElementById('obs-basemap-aerial');
  if (aerial) aerial.disabled = true;
  ['obs-toggle-districts', 'obs-toggle-boundaries', 'obs-toggle-points',
   'obs-fit-permits', 'obs-basemap-aerial'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.disabled = true;
  });
})();
