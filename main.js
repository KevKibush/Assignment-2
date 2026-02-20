// ============================================================
//  Nairobi OSM Vector Layers — Assignment 1
//  Layers: School.geojson · River.geojson · Recreation.geojson
//  Run with: python -m http.server 8000
// ============================================================

// ── 1. MAP INITIALISATION ─────────────────────────────────
const map = L.map("map", {
  center: [-1.2864, 36.8172],
  zoom: 12,
  zoomControl: true,
});

// ── 2. TILE LAYERS ────────────────────────────────────────
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(map);

const cartoClair = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  { attribution: '&copy; <a href="https://carto.com/">CartoDB</a>', maxZoom: 19 }
);

const esriImagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { attribution: "Tiles &copy; Esri", maxZoom: 19 }
);

const cartoDark = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  { attribution: '&copy; <a href="https://carto.com/">CartoDB</a>', maxZoom: 19 }
);

const baseMaps = {
  "🗺 OpenStreetMap":  osm,
  "☁️ CartoDB Light":  cartoClair,
  "🌑 CartoDB Dark":   cartoDark,
  "🛰 ESRI Satellite": esriImagery,
};
L.control.layers(baseMaps, {}, { position: "topright", collapsed: false }).addTo(map);

// ── 3. COLOUR CONFIG ──────────────────────────────────────
const SCHOOL_COLOUR = {
  college:      "#e84855",
  kindergarten: "#f59e0b",
  Primary:      "#3b82f6",
  Secondary:    "#8b5cf6",
  university:   "#ec4899",
};
const RIVER_COLOUR = {
  river:  "#0ea5e9",
  stream: "#38bdf8",
  canal:  "#7dd3fc",
  drain:  "#bae6fd",
};
const RECREATION_COLOUR = {
  forest:            "#166534",
  nature_reserve:    "#15803d",
  park:              "#22c55e",
  recreation_ground: "#86efac",
};

const LAYER_ICON = { schools: "🏫", rivers: "🌊", recreation: "🌿" };

// ── 4. SENTENCE CASE HELPER ───────────────────────────────
const toSentenceCase = (str) => {
  if (!str) return "Unknown";
  return str.replace(/_/g, " ").replace(/^\w/, c => c.toUpperCase());
};

// ── 5. HIGHLIGHT MATCH IN SUGGESTION ─────────────────────
const highlight = (text, query) => {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    text.slice(0, idx) +
    `<mark>${text.slice(idx, idx + query.length)}</mark>` +
    text.slice(idx + query.length)
  );
};

// ── 6. POPUP BUILDERS ─────────────────────────────────────
const schoolPopup = (props) => `
  <div class="popup-header">
    <span class="popup-layer-badge" style="background:#e84855">📍 School</span>
    <div class="popup-name">${props.name || "Unnamed facility"}</div>
  </div>
  <div class="popup-body">
    <div class="popup-row"><strong>Category</strong><span>${toSentenceCase(props.amenity)}</span></div>
    <div class="popup-row"><strong>Geometry</strong><span>Point</span></div>
    <div class="popup-row"><strong>Source</strong><span>OpenStreetMap</span></div>
  </div>`;

const riverPopup = (props) => `
  <div class="popup-header">
    <span class="popup-layer-badge" style="background:#0ea5e9">〰 Waterway</span>
    <div class="popup-name">${props.name || "Unnamed waterway"}</div>
  </div>
  <div class="popup-body">
    <div class="popup-row"><strong>Type</strong><span>${toSentenceCase(props.fclass)}</span></div>
    <div class="popup-row"><strong>Geometry</strong><span>Line</span></div>
    <div class="popup-row"><strong>Source</strong><span>OpenStreetMap</span></div>
  </div>`;

const recreationPopup = (props) => `
  <div class="popup-header">
    <span class="popup-layer-badge" style="background:#22c55e">🌿 Recreation</span>
    <div class="popup-name">${props.name || "Unnamed area"}</div>
  </div>
  <div class="popup-body">
    <div class="popup-row"><strong>Type</strong><span>${toSentenceCase(props.fclass)}</span></div>
    <div class="popup-row"><strong>Geometry</strong><span>Polygon</span></div>
    <div class="popup-row"><strong>Source</strong><span>OpenStreetMap</span></div>
  </div>`;

// ── 7. DATA & LAYER STORAGE ───────────────────────────────
let rawSchools    = [];
let rawRivers     = [];
let rawRecreation = [];

let schoolsLayer    = null;
let riversLayer     = null;
let recreationLayer = null;

// Visibility state — tracks whether each layer is toggled ON
const layerVisible = { schools: true, rivers: true, recreation: true };

// ── 8. RENDER FUNCTIONS ───────────────────────────────────
const renderSchools = (features) => {
  if (schoolsLayer) map.removeLayer(schoolsLayer);
  schoolsLayer = L.geoJSON({ type: "FeatureCollection", features }, {
    pointToLayer: (feature, latlng) => {
      const colour = SCHOOL_COLOUR[feature.properties.amenity] || "#888";
      return L.marker(latlng, {
        icon: L.divIcon({
          className: "",
          html: `<div style="
            width:12px;height:12px;border-radius:50%;
            background:${colour};
            border:2px solid rgba(255,255,255,0.95);
            box-shadow:0 0 0 2px ${colour}44,0 2px 6px rgba(0,0,0,0.22);
          "></div>`,
          iconSize: [12, 12], iconAnchor: [6, 6], popupAnchor: [0, -8],
        }),
      });
    },
    onEachFeature: (feature, layer) => {
      layer.bindPopup(schoolPopup(feature.properties), { maxWidth: 280 });
    },
  });
  if (layerVisible.schools) schoolsLayer.addTo(map);
};

const renderRivers = (features) => {
  if (riversLayer) map.removeLayer(riversLayer);
  riversLayer = L.geoJSON({ type: "FeatureCollection", features }, {
    style: (feature) => {
      const colour = RIVER_COLOUR[feature.properties.fclass] || "#0ea5e9";
      const weight = feature.properties.fclass === "river" ? 3.5 :
                     feature.properties.fclass === "canal"  ? 3   : 2;
      return { color: colour, weight, opacity: 0.85, lineCap: "round", lineJoin: "round" };
    },
    onEachFeature: (feature, layer) => {
      layer.bindPopup(riverPopup(feature.properties), { maxWidth: 280 });
      layer.on("mouseover", function () { this.setStyle({ weight: 5, opacity: 1 }); });
      layer.on("mouseout",  function () { riversLayer.resetStyle(this); });
    },
  });
  if (layerVisible.rivers) riversLayer.addTo(map);
};

const renderRecreation = (features) => {
  if (recreationLayer) map.removeLayer(recreationLayer);
  recreationLayer = L.geoJSON({ type: "FeatureCollection", features }, {
    style: (feature) => {
      const colour = RECREATION_COLOUR[feature.properties.fclass] || "#22c55e";
      return { color: colour, weight: 1.5, opacity: 0.9, fillColor: colour, fillOpacity: 0.25 };
    },
    onEachFeature: (feature, layer) => {
      layer.bindPopup(recreationPopup(feature.properties), { maxWidth: 280 });
      layer.on("mouseover", function () { this.setStyle({ fillOpacity: 0.45, weight: 2.5 }); });
      layer.on("mouseout",  function () { recreationLayer.resetStyle(this); });
    },
  });
  if (layerVisible.recreation) recreationLayer.addTo(map);
};

// ── 9. LEGEND TOGGLE ──────────────────────────────────────
window.toggleLayer = (layer, visible) => {
  layerVisible[layer] = visible;

  // Add or remove layer from map
  const layerObj = { schools: schoolsLayer, rivers: riversLayer, recreation: recreationLayer }[layer];
  if (layerObj) {
    if (visible)  layerObj.addTo(map);
    else          map.removeLayer(layerObj);
  }

  // Dim/restore the legend group
  const group = document.getElementById(`leg-group-${layer}`);
  if (group) group.classList.toggle("dimmed", !visible);
};

// ── 10. FILTER LOGIC ──────────────────────────────────────
const getFilteredFeatures = (raw, typeField) => {
  const search = document.getElementById("search-input").value.trim().toLowerCase();
  const type   = document.getElementById("filter-type").value;
  return raw.filter(f => {
    const p = f.properties;
    if (search && !(p.name || "").toLowerCase().includes(search)) return false;
    if (type   && p[typeField] !== type) return false;
    return true;
  });
};

window.applyFilters = () => {
  const layerFilter = document.getElementById("filter-layer").value;
  const showSchools    = !layerFilter || layerFilter === "schools";
  const showRivers     = !layerFilter || layerFilter === "rivers";
  const showRecreation = !layerFilter || layerFilter === "recreation";

  if (showSchools)    renderSchools(getFilteredFeatures(rawSchools, "amenity"));
  else if (schoolsLayer)    { map.removeLayer(schoolsLayer); schoolsLayer = null; }

  if (showRivers)     renderRivers(getFilteredFeatures(rawRivers, "fclass"));
  else if (riversLayer)     { map.removeLayer(riversLayer); riversLayer = null; }

  if (showRecreation) renderRecreation(getFilteredFeatures(rawRecreation, "fclass"));
  else if (recreationLayer) { map.removeLayer(recreationLayer); recreationLayer = null; }

  // Result pill
  const fs = getFilteredFeatures(rawSchools, "amenity").length;
  const fr = getFilteredFeatures(rawRivers, "fclass").length;
  const fc = getFilteredFeatures(rawRecreation, "fclass").length;
  const shown = (showSchools ? fs : 0) + (showRivers ? fr : 0) + (showRecreation ? fc : 0);
  const grand = rawSchools.length + rawRivers.length + rawRecreation.length;
  document.getElementById("result-pill").textContent =
    shown === grand ? `Showing all ${grand} features` : `Showing ${shown} of ${grand} features`;

  hideSuggestions();
};

window.clearAll = () => {
  document.getElementById("search-input").value  = "";
  document.getElementById("filter-layer").value  = "";
  document.getElementById("filter-type").value   = "";
  document.querySelectorAll(".metric-card").forEach(c => c.classList.remove("active"));
  updateTypeDropdown("");
  applyFilters();
};

document.getElementById("search-input")
  .addEventListener("keydown", e => { if (e.key === "Enter") { applyFilters(); hideSuggestions(); } });

// ── 11. AUTOCOMPLETE SUGGESTIONS ─────────────────────────
const sugList  = document.getElementById("suggestions-list");

const hideSuggestions = () => {
  sugList.classList.remove("open");
  sugList.innerHTML = "";
};

// Build a flat list of all named features across all layers
const getAllNames = () => {
  const items = [];
  rawSchools.forEach(f => {
    if (f.properties.name) items.push({
      name: f.properties.name,
      subtype: toSentenceCase(f.properties.amenity),
      icon: "🏫",
      layer: "schools",
      feature: f,
    });
  });
  rawRivers.forEach(f => {
    if (f.properties.name) items.push({
      name: f.properties.name,
      subtype: toSentenceCase(f.properties.fclass),
      icon: "🌊",
      layer: "rivers",
      feature: f,
    });
  });
  rawRecreation.forEach(f => {
    if (f.properties.name) items.push({
      name: f.properties.name,
      subtype: toSentenceCase(f.properties.fclass),
      icon: "🌿",
      layer: "recreation",
      feature: f,
    });
  });
  return items;
};

document.getElementById("search-input").addEventListener("input", function () {
  const query = this.value.trim();
  if (!query) { hideSuggestions(); return; }

  const matches = getAllNames()
    .filter(item => item.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);

  if (!matches.length) { hideSuggestions(); return; }

  sugList.innerHTML = matches.map((item, i) =>
    `<li data-idx="${i}">
      <span class="sug-icon">${item.icon}</span>
      <span class="sug-name">${highlight(item.name, query)}</span>
      <span class="sug-type">${item.subtype}</span>
    </li>`
  ).join("");

  // Use fixed positioning from input bounding rect — avoids all parent clipping
  const rect = this.getBoundingClientRect();
  sugList.style.top   = (rect.bottom + 6) + "px";
  sugList.style.left  = rect.left + "px";
  sugList.style.width = Math.max(rect.width + 80, 320) + "px";

  sugList._matches = matches;
  sugList.classList.add("open");
});

sugList.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const idx  = parseInt(li.dataset.idx);
  const item = sugList._matches[idx];
  if (!item) return;

  // Put name into search box and apply
  document.getElementById("search-input").value = item.name;
  hideSuggestions();
  applyFilters();

  // Pan and open popup for the selected feature
  const gt = item.feature.geometry.type;
  if (gt === "Point") {
    const [lng, lat] = item.feature.geometry.coordinates;
    map.setView([lat, lng], 15);
  } else {
    // For lines/polygons, fit to the feature bounds
    const tempLayer = L.geoJSON(item.feature);
    map.fitBounds(tempLayer.getBounds(), { padding: [60, 60], maxZoom: 15 });
  }
});

// Close suggestions when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest("#search-wrapper")) hideSuggestions();
});

// ── 12. TYPE DROPDOWN ─────────────────────────────────────
const toSC = toSentenceCase;

const updateTypeDropdown = (layer) => {
  const sel = document.getElementById("filter-type");
  while (sel.options.length > 1) sel.remove(1);
  const opts =
    layer === "schools"    ? ["college","kindergarten","Primary","Secondary","university"] :
    layer === "rivers"     ? ["canal","drain","river","stream"] :
    layer === "recreation" ? ["forest","nature_reserve","park","recreation_ground"] : [];
  opts.forEach(v => {
    const o = document.createElement("option");
    o.value = v; o.textContent = toSC(v); sel.appendChild(o);
  });
  sel.value = "";
};

window.onLayerFilterChange = () => {
  updateTypeDropdown(document.getElementById("filter-layer").value);
  applyFilters();
};

// Metric card clicks
document.querySelectorAll(".metric-card[data-layer]").forEach(card => {
  card.addEventListener("click", () => {
    const sel = document.getElementById("filter-layer");
    sel.value = sel.value === card.dataset.layer ? "" : card.dataset.layer;
    updateTypeDropdown(sel.value);
    applyFilters();
  });
});

document.querySelectorAll(".metric-card[data-filter-layer]").forEach(card => {
  card.addEventListener("click", () => {
    const layerSel = document.getElementById("filter-layer");
    const typeSel  = document.getElementById("filter-type");
    layerSel.value = card.dataset.filterLayer;
    updateTypeDropdown(layerSel.value);
    typeSel.value  = typeSel.value === card.dataset.filterVal ? "" : card.dataset.filterVal;
    applyFilters();
  });
});

// ── 13. FETCH ALL THREE GEOJSON FILES ─────────────────────
const loadAll = async () => {
  try {
    const [schoolRes, riverRes, recRes] = await Promise.all([
      fetch("data/School.geojson"),
      fetch("data/River.geojson"),
      fetch("data/Recreation.geojson"),
    ]);
    const [schoolData, riverData, recData] = await Promise.all([
      schoolRes.json(), riverRes.json(), recRes.json(),
    ]);

    rawSchools    = schoolData.features    || [];
    rawRivers     = riverData.features     || [];
    rawRecreation = recData.features       || [];

    // Update metrics
    document.getElementById("m-schools").textContent    = rawSchools.length;
    document.getElementById("m-rivers").textContent     = rawRivers.length;
    document.getElementById("m-recreation").textContent = rawRecreation.length;

    const cnt = (arr, field, val) => arr.filter(f => f.properties[field] === val).length;
    document.getElementById("m-college").textContent    = cnt(rawSchools, "amenity", "college");
    document.getElementById("m-kinder").textContent     = cnt(rawSchools, "amenity", "kindergarten");
    document.getElementById("m-primary").textContent    = cnt(rawSchools, "amenity", "Primary");
    document.getElementById("m-secondary").textContent  = cnt(rawSchools, "amenity", "Secondary");
    document.getElementById("m-university").textContent = cnt(rawSchools, "amenity", "university");

    // Initial render
    renderSchools(rawSchools);
    renderRivers(rawRivers);
    renderRecreation(rawRecreation);

    // Fit map bounds
    const allLayers = [schoolsLayer, riversLayer, recreationLayer].filter(Boolean);
    if (allLayers.length) {
      map.fitBounds(L.featureGroup(allLayers).getBounds(), { padding: [40, 40] });
    }

    const grand = rawSchools.length + rawRivers.length + rawRecreation.length;
    document.getElementById("result-pill").textContent = `Showing all ${grand} features`;

  } catch (err) {
    console.error("Error loading GeoJSON:", err);
    document.getElementById("result-pill").textContent =
      "⚠ Error loading data — run: python -m http.server 8000";
  }
};

loadAll();