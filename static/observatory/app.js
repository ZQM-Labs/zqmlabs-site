/* ZQM Observatory map dashboard.
   Vendor coupling: MapLibre GL JS/CSS are loaded from the already-live
   parcel-web-map demonstrator vendor path
   (/computing/demonstrators/parcel-web-map/vendor/). If that demonstrator
   is moved or renamed, this page's map breaks until the paths in
   content/observatory.md are updated.
   Data: same-origin static snapshot files under /observatory/data/.
   Licensing for the derived snapshot is undecided; no bulk download is
   offered. RAI figures in this snapshot are demo data and are labeled
   demo wherever they appear. */
(function () {
  'use strict';

  var DATA = {
    districts: '/observatory/data/districts.geojson',
    permits: '/observatory/data/permits.geojson',
    points: '/observatory/data/permit-points.geojson',
    summary: '/observatory/data/summary.json'
  };

  var statusEl = document.getElementById('observatory-map-status');
  var mapEl = document.getElementById('observatory-map');
  if (!mapEl) return;

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && text != null && text !== '') el.textContent = text;
  }

  function fetchJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + ' returned ' + res.status);
      return res.json();
    });
  }

  /* Stats panel: refreshed from summary.json so a data refresh updates
     the figures; the static HTML carries the same values as fallback. */
  fetchJson(DATA.summary).then(function (summary) {
    var stats = summary.stats || {};
    var rai = stats.rai || {};
    var districts = summary.districts || [];
    var verified = districts.filter(function (d) {
      return d.status === 'integrated-verified';
    }).length;
    var partial = districts.filter(function (d) {
      return d.status === 'partial';
    }).length;
    var pending = districts.length - verified - partial;
    setText('obs-stat-districts',
      verified + ' verified + ' + partial + ' partial + ' + pending +
      ' pending of ' + districts.length);
    setText('obs-stat-permits', String(stats.permits_total));
    if (rai.open != null) {
      var label = rai.open + ' open (demo)';
      if (rai.age_days_median != null) {
        label += ', median age ' + rai.age_days_median + ' days (demo)';
      }
      setText('obs-stat-rai', label);
    }
    if (summary.snapshot_date) {
      setText('obs-stat-snapshot', summary.snapshot_date);
    }
    /* Freshness, computed live in the browser from the already-public
       summary.json (same-origin; no new data is published). This makes
       staleness impossible to miss: the snapshot is dated, not a live
       feed, and its age grows until a new snapshot is published. */
    var generated = summary.generated_at ? Date.parse(summary.generated_at) : NaN;
    var runs = summary.monitor_runs_recent || [];
    var lastRun = runs.length ? runs[0].finished_at : null;
    function renderFreshness() {
      var el = document.getElementById('obs-stat-freshness');
      if (!el || isNaN(generated)) return;
      var ageDays = Math.max(0, Math.floor((Date.now() - generated) / 86400000));
      el.textContent = 'Snapshot generated ' +
        String(summary.generated_at).slice(0, 10) + ' — ' + ageDays +
        (ageDays === 1 ? ' day' : ' days') +
        ' old as of your visit just now' +
        (lastRun ? '; last recorded monitor run ' + String(lastRun).slice(0, 10) : '') +
        '. Dated snapshot, not a live feed.';
    }
    renderFreshness();
    setInterval(renderFreshness, 60000);
  }).catch(function () {
    /* Static fallback figures in the HTML remain; do not blank them. */
  });

  if (typeof maplibregl === 'undefined') {
    setStatus('Map library unavailable. The permit table below lists the ' +
      'same snapshot records; map data is not collected in this view.');
    return;
  }

  var map = new maplibregl.Map({
    container: 'observatory-map',
    style: {
      version: 8,
      sources: {
        streets: {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        },
        aerial: {
          type: 'raster',
          tiles: ['https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          attribution: 'Imagery: USDA, USGS The National Map: Orthoimagery'
        }
      },
      layers: [
        { id: 'basemap-streets', type: 'raster', source: 'streets' },
        { id: 'basemap-aerial', type: 'raster', source: 'aerial',
          layout: { visibility: 'none' } }
      ]
    },
    center: [-82.36, 29.64],
    zoom: 11,
    attributionControl: true,
    cooperativeGestures: true
  });
  map.addControl(new maplibregl.NavigationControl(), 'top-right');
  map.addControl(new maplibregl.FullscreenControl(), 'top-right');

  var permitBounds = null;
  var floridaBounds = [[-87.7, 24.4], [-79.8, 31.1]];

  function fitPermits() {
    if (permitBounds) {
      map.fitBounds(permitBounds, { padding: 60, maxZoom: 14 });
    }
  }

  function districtPopup(p) {
    return '<strong>' + esc(p.name) + ' (' + esc(p.agency) + ')</strong>' +
      '<br>Integration status: ' + esc(p.integration_status) +
      '<br>Permits monitored in this snapshot: ' +
      esc(p.permits_in_database) +
      (p.integration_note ? '<br>' + esc(p.integration_note) : '') +
      '<br>Boundary source: SWFWMD public WMDBoundary service' +
      (p.retrieved_at ? ', retrieved ' + esc(String(p.retrieved_at).slice(0, 10)) : '') +
      '<br>General cartographic boundary, not a legal or survey boundary.';
  }

  function permitPopup(p) {
    var rai = '';
    if (p.open_rai_items != null) {
      rai = '<br>Open RAI items: ' + esc(p.open_rai_items) +
        (Number(p.open_rai_items) > 0
          ? ' (demo RAI data; median age 453 days as of 2026-12-14, demo)'
          : ' extracted in this snapshot');
    }
    return '<strong>' + esc(p.permit_id) + '</strong>' +
      '<br>' + esc(p.gis_site_name || p.title) +
      '<br>Status: ' + esc(p.status) +
      rai +
      '<br>Coordinate provenance: district-published project boundary ' +
      'polygon (SJRWMD EPermit_ERP public GIS; applicant-supplied ' +
      'location map, screening-grade, not a surveyed footprint); ' +
      'marker is the derived polygon centroid.' +
      (p.coordinate_retrieved_at
        ? '<br>Retrieved ' + esc(String(p.coordinate_retrieved_at).slice(0, 10)) + '.'
        : '');
  }

  /* One click, one popup. The permit point sits inside its boundary
     polygon, which sits inside a district polygon, and MapLibre fires
     a layer-scoped click handler for EVERY layer under the cursor --
     so one handler per layer stacked three popups on a permit click.
     Instead a single map click handler queries the rendered features
     once and shows only the highest-priority hit (permit point over
     permit boundary over district), in one reused Popup instance. */
  var CLICK_LAYERS = ['permit-points', 'permit-boundaries-fill',
    'districts-fill'];
  var popup = new maplibregl.Popup({ maxWidth: '320px' });

  function addHoverCursor(layerId) {
    map.on('mouseenter', layerId, function () {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', layerId, function () {
      map.getCanvas().style.cursor = '';
    });
  }

  /* Clickable layers that are currently toggled on, in priority
     order. Toggled-off layers are excluded explicitly rather than
     relying on the renderer to omit them from query results. */
  function visibleClickLayers() {
    return CLICK_LAYERS.filter(function (layerId) {
      return map.getLayer(layerId) &&
        map.getLayoutProperty(layerId, 'visibility') !== 'none';
    });
  }

  map.on('load', function () {
    Promise.all([
      fetchJson(DATA.districts),
      fetchJson(DATA.permits),
      fetchJson(DATA.points)
    ]).then(function (results) {
      var districts = results[0];
      var permits = results[1];
      var points = results[2];

      map.addSource('districts', { type: 'geojson', data: districts });
      map.addLayer({
        id: 'districts-fill', type: 'fill', source: 'districts',
        paint: {
          'fill-color': ['match', ['get', 'integration_status'],
            'integrated-verified', '#2e7d32',
            'partial', '#e6a817',
            '#8a8d91'],
          'fill-opacity': 0.22
        }
      });
      map.addLayer({
        id: 'districts-line', type: 'line', source: 'districts',
        paint: {
          'line-color': ['match', ['get', 'integration_status'],
            'integrated-verified', '#2e7d32',
            'partial', '#b57f0a',
            '#5f6266'],
          'line-width': 1.6
        }
      });

      map.addSource('permits', { type: 'geojson', data: permits });
      map.addLayer({
        id: 'permit-boundaries-fill', type: 'fill', source: 'permits',
        paint: { 'fill-color': '#1565c0', 'fill-opacity': 0.35 }
      });
      map.addLayer({
        id: 'permit-boundaries-line', type: 'line', source: 'permits',
        paint: { 'line-color': '#0d47a1', 'line-width': 2 }
      });

      map.addSource('permit-points', { type: 'geojson', data: points });
      map.addLayer({
        id: 'permit-points', type: 'circle', source: 'permit-points',
        paint: {
          'circle-radius': 7,
          'circle-color': '#c62828',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2
        }
      });

      CLICK_LAYERS.forEach(addHoverCursor);

      map.on('click', function (e) {
        var layers = visibleClickLayers();
        var features = layers.length
          ? map.queryRenderedFeatures(e.point, { layers: layers })
          : [];
        /* Highest-priority hit wins, regardless of the order the
           renderer returns the overlapping features in. */
        var feature = null;
        for (var i = 0; i < CLICK_LAYERS.length && !feature; i++) {
          for (var j = 0; j < features.length; j++) {
            if (features[j].layer &&
                features[j].layer.id === CLICK_LAYERS[i]) {
              feature = features[j];
              break;
            }
          }
        }
        popup.remove();
        if (!feature) return;
        var html;
        if (feature.layer.id === 'districts-fill') {
          html = districtPopup(feature.properties);
        } else if (feature.layer.id === 'permit-points') {
          /* Points carry a subset of properties; merge the boundary
             feature's properties when available for the full popup. */
          var p = feature.properties;
          var match = (permits.features || []).filter(function (f) {
            return f.properties && f.properties.permit_id === p.permit_id;
          })[0];
          html = permitPopup(match ? match.properties : p);
        } else {
          html = permitPopup(feature.properties);
        }
        popup.setLngLat(e.lngLat).setHTML(html).addTo(map);
      });

      var coords = (points.features || [])
        .map(function (f) { return f.geometry && f.geometry.coordinates; })
        .filter(Boolean);
      if (coords.length) {
        permitBounds = coords.reduce(function (b, c) {
          return b.extend(c);
        }, new maplibregl.LngLatBounds(coords[0], coords[0]));
        /* Initial view: fit the Gainesville permit cluster with the
           district boundaries as context (permits are sub-pixel in a
           statewide view). */
        fitPermits();
      }
      setStatus('Snapshot loaded: ' +
        (districts.features || []).length + ' district boundaries, ' +
        (permits.features || []).length +
        ' monitored permits with verified coordinates. ' +
        'RAI figures shown are demo data.');
    }).catch(function () {
      setStatus('Map data unavailable: the snapshot data files could ' +
        'not be loaded, so this view has not collected them. That is a ' +
        'loading failure, not evidence about permit activity. The ' +
        'permit table below lists the snapshot records.');
    });
  });

  function bindToggle(id, layerIds) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', function () {
      var visibility = el.checked ? 'visible' : 'none';
      layerIds.forEach(function (layerId) {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, 'visibility', visibility);
        }
      });
    });
  }
  bindToggle('obs-toggle-districts', ['districts-fill', 'districts-line']);
  bindToggle('obs-toggle-boundaries',
    ['permit-boundaries-fill', 'permit-boundaries-line']);
  bindToggle('obs-toggle-points', ['permit-points']);

  ['streets', 'aerial'].forEach(function (name) {
    var el = document.getElementById('obs-basemap-' + name);
    if (!el) return;
    el.addEventListener('change', function () {
      if (!el.checked) return;
      ['streets', 'aerial'].forEach(function (other) {
        if (map.getLayer('basemap-' + other)) {
          map.setLayoutProperty('basemap-' + other, 'visibility',
            other === name ? 'visible' : 'none');
        }
      });
    });
  });

  var fitPermitsBtn = document.getElementById('obs-fit-permits');
  if (fitPermitsBtn) fitPermitsBtn.addEventListener('click', fitPermits);
  var fitFloridaBtn = document.getElementById('obs-fit-florida');
  if (fitFloridaBtn) {
    fitFloridaBtn.addEventListener('click', function () {
      map.fitBounds(floridaBounds, { padding: 24 });
    });
  }
})();
