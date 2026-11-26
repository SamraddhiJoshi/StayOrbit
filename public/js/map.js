(function () {
  const mapEl = document.getElementById("map");
  if (!mapEl) return;

  const escapeHtml = (value) => {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  const renderFallback = (message) => {
    const locationStr = [listing?.location, listing?.country]
      .filter(Boolean)
      .join(", ");
    mapEl.innerHTML = `
      <div class="so-map-fallback">
        <i class="fa-solid fa-map-location-dot fa-2x"></i>
        <div class="fw-semibold text-dark">${escapeHtml(listing?.title || "Property Location")}</div>
        ${locationStr ? `<div class="small text-dark">${escapeHtml(locationStr)}</div>` : ""}
        <div class="small text-muted">${escapeHtml(message)}</div>
      </div>
    `;
  };

  if (typeof mapboxgl === "undefined") {
    console.error("StayOrbit Mapbox error: mapboxgl library failed to load.");
    renderFallback("Mapbox GL JS library failed to load.");
    return;
  }

  const trimmedToken = typeof mapToken === "string" ? mapToken.trim() : "";
  if (!trimmedToken) {
    console.warn("StayOrbit Mapbox notice: MAP_TOKEN is not configured.");
    renderFallback("Interactive map unavailable: configure MAP_TOKEN in .env and restart the server.");
    return;
  }

  // Fallback coordinates (Indore) when geometry is unavailable or invalid
  const defaultCoordinates = [75.8577, 22.7196];
  const rawCoords = listing?.geometry?.coordinates;
  const hasValidCoords =
    Array.isArray(rawCoords) &&
    rawCoords.length === 2 &&
    Number.isFinite(Number(rawCoords[0])) &&
    Number.isFinite(Number(rawCoords[1])) &&
    Math.abs(Number(rawCoords[0])) <= 180 &&
    Math.abs(Number(rawCoords[1])) <= 90;

  const coordinates = hasValidCoords
    ? [Number(rawCoords[0]), Number(rawCoords[1])]
    : defaultCoordinates;

  let mapLoaded = false;

  try {
    mapboxgl.accessToken = trimmedToken;

    const map = new mapboxgl.Map({
      container: "map",
      style: "mapbox://styles/mapbox/streets-v12",
      center: coordinates,
      zoom: 11,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    const titleText = escapeHtml(listing?.title || "StayOrbit Property");
    const locationText = escapeHtml(
      [listing?.location, listing?.country].filter(Boolean).join(", ") ||
        "Verified StayOrbit listing area",
    );

    const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
      `<div style="font-family:'Plus Jakarta Sans',sans-serif;padding:2px 4px;">
         <strong style="font-size:14px;display:block;margin-bottom:2px;">${titleText}</strong>
         <span style="font-size:12px;color:#475569;">${locationText}</span>
       </div>`,
    );

    new mapboxgl.Marker({ color: "#e11d48" })
      .setLngLat(coordinates)
      .setPopup(popup)
      .addTo(map);

    map.on("load", () => {
      mapLoaded = true;
      map.resize();
    });

    map.on("error", (event) => {
      const errMsg = event?.error?.message || "Mapbox tile or token error";
      console.error("StayOrbit Mapbox runtime error:", errMsg);
      if (!mapLoaded) {
        try {
          map.remove();
        } catch (_) {}
        renderFallback("Unable to load Mapbox map. Please verify MAP_TOKEN in .env.");
      }
    });

    window.addEventListener("resize", () => {
      if (mapLoaded) {
        map.resize();
      }
    });
  } catch (err) {
    console.error("StayOrbit Mapbox initialization error:", err);
    renderFallback("Unable to initialize interactive map in this browser.");
  }
})();
