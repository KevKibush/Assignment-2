# Assignment 2 — OSM Vector Layers Web Map

**Student:** Kevin Kibush  
**GitHub:** [KevKibush](https://github.com/KevKibush)  
**Live Map:** https://kevkibush.github.io/assignment1  

---

## Overview

An interactive web map built with **Leaflet.js** that visualises three real-world OpenStreetMap (OSM) vector datasets for Kenya. The map demonstrates point, line, and polygon layer types with custom symbology, popups, legend toggles, and a live autocomplete search system.

---

## Datasets

| Layer | Type | Source | Categories |
|---|---|---|---|
| Schools | Points (🏫) | OpenStreetMap | College, Kindergarten, Primary, Secondary, University |
| Rivers | Lines (🌊) | OpenStreetMap | Canal, Drain, River, Stream |
| Recreation | Polygons (🌿) | OpenStreetMap | Forest, Nature Reserve, Park, Recreation Ground |

---

## Features

- **3 GeoJSON vector layers** — Points, Lines, Polygons loaded from local files
- **4 tile service layers** — OpenStreetMap, CartoDB Light, CartoDB Dark, ESRI Satellite
- **Legend with toggle switches** — show/hide each layer independently
- **Live autocomplete search** — triggers on first character typed, searches across all 3 layers simultaneously with icon + subtype hints
- **Metrics bar** — counts for each layer with clickable school sub-type cards for quick filtering
- **Filter bar** — search + layer dropdown + type dropdown (AND logic)
- **Custom markers** — 12px colour-coded circles per school type; styled lines by river type; filled polygons by recreation type
- **Popups** — formatted in sentence case showing feature category, geometry type, and source
- **Hover effects** — line thickening and polygon opacity increase on hover

---

## Symbology

**Schools (Points)**
| Type | Colour |
|---|---|
| College | 🔴 Red |
| Kindergarten | 🟡 Amber |
| Primary | 🔵 Blue |
| Secondary | 🟣 Purple |
| University | 🩷 Pink |

**Rivers (Lines)** — dark → light blue (River → Drain)

**Recreation (Polygons)** — dark → light green (Forest → Recreation Ground)

---

## File Structure

```
assignment1/
├── index.html          # Main HTML structure
├── main.js             # Map logic, filtering, autocomplete
├── style.css           # All styles
└── data/
    ├── School.geojson
    ├── River.geojson
    └── Recreation.geojson
```

---

## How to Run Locally

Requires a Python local server (due to local GeoJSON files):

```bash
cd assignment1
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

---

## Technologies Used

- [Leaflet.js](https://leafletjs.com/) v1.9.4
- OpenStreetMap tiles
- CartoDB basemaps
- ESRI World Imagery
- Plus Jakarta Sans (Google Fonts)
- Vanilla JavaScript (Fetch API)
