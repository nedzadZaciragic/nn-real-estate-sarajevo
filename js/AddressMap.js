export class AddressMap {
  constructor({ mapElement, resultsElement, statusElement }) {
    if (!mapElement || !resultsElement || !statusElement) {
      throw new Error("[AddressMap] map, results and status elements are required.");
    }
    if (typeof window.L === "undefined") {
      throw new Error("[AddressMap] Leaflet is not loaded.");
    }
    this.mapElement = mapElement;
    this.resultsElement = resultsElement;
    this.statusElement = statusElement;
    this.map = null;
    this.marker = null;
    this.selection = null;
    this.pendingQuery = "";
  }

  ensureMap() {
    if (this.map) {
      console.log("[ensureMap] Map already created.");
      return;
    }
    console.log("[ensureMap] Creating map centered on Sarajevo.");
    window.L.Icon.Default.imagePath = "assets/vendor/leaflet/images/";
    this.map = window.L.map(this.mapElement, {
      scrollWheelZoom: false,
      attributionControl: true
    }).setView([43.8563, 18.4131], 13);
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(this.map);
  }

  refresh() {
    this.ensureMap();
    console.log("[refresh] Invalidating map size.");
    window.setTimeout(() => {
      this.map.invalidateSize();
    }, 80);
  }

  getSelection() {
    return this.selection;
  }

  clearSelection() {
    console.log("[clearSelection] Clearing marked address.");
    this.selection = null;
    this.pendingQuery = "";
    this.resultsElement.hidden = true;
    this.resultsElement.replaceChildren();
    this.statusElement.textContent = "";
    if (this.marker && this.map) {
      this.map.removeLayer(this.marker);
      this.marker = null;
    }
  }

  async locate(query) {
    const address = query.trim();
    if (!address) {
      throw new Error("[locate] Address is empty.");
    }
    console.log("[locate] Searching address:", address);
    this.ensureMap();
    this.pendingQuery = address;
    this.selection = null;
    this.resultsElement.hidden = true;
    this.resultsElement.replaceChildren();
    this.statusElement.textContent = "Tražim adresu na mapi…";

    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("q", address);
    url.searchParams.set("countrycodes", "ba");
    url.searchParams.set("limit", "5");
    url.searchParams.set("addressdetails", "0");

    const response = await fetch(url, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      this.statusElement.textContent = "Pretraga adrese nije uspjela.";
      throw new Error(`[locate] Nominatim returned ${response.status}.`);
    }
    const results = await response.json();
    if (!Array.isArray(results)) {
      this.statusElement.textContent = "Pretraga adrese nije uspjela.";
      throw new Error("[locate] Nominatim response is not a list.");
    }
    if (results.length === 0) {
      this.statusElement.textContent = "Adresa nije pronađena. Provjerite ulicu i broj.";
      console.log("[locate] No results.");
      return;
    }
    if (results.length === 1) {
      this.mark(results[0], address);
      return;
    }
    this.statusElement.textContent = "Odaberite tačnu lokaciju.";
    this.renderChoices(results, address);
  }

  renderChoices(results, query) {
    console.log("[renderChoices] Showing", results.length, "matches.");
    this.resultsElement.hidden = false;
    results.forEach((result) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "address-choice";
      button.textContent = result.display_name;
      button.addEventListener("click", () => {
        this.mark(result, query);
      });
      this.resultsElement.appendChild(button);
    });
  }

  mark(result, query) {
    const lat = Number(result.lat);
    const lon = Number(result.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error("[mark] Result is missing coordinates.");
    }
    if (typeof result.display_name !== "string" || result.display_name.length === 0) {
      throw new Error("[mark] Result is missing a display name.");
    }
    console.log("[mark] Marking", lat, lon);
    this.ensureMap();
    if (this.marker) {
      this.map.removeLayer(this.marker);
    }
    this.marker = window.L.marker([lat, lon]).addTo(this.map);
    this.map.setView([lat, lon], 17);
    this.selection = {
      query,
      label: result.display_name,
      lat,
      lon
    };
    this.resultsElement.hidden = true;
    this.resultsElement.replaceChildren();
    this.statusElement.textContent = result.display_name;
    window.setTimeout(() => {
      this.map.invalidateSize();
    }, 80);
  }
}
