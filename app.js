(() => {
  const STORAGE_KEY = "stackholder-items-v1";
  const $ = (selector) => document.querySelector(selector);
  const grid = $("#items-grid");
  const dialog = $("#item-dialog");
  const form = $("#item-form");
  let items = readItems();
  let currentView = "all";
  let activePlace = "";
  let sortMode = "recent";
  let toastTimer;

  function readItems() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(stored) ? stored.filter((item) => item && item.id && item.name) : [];
    } catch {
      return [];
    }
  }

  function saveItems() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch {
      showToast("Could not save. Check this browser’s storage settings.");
      return false;
    }
  }

  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function iconFor(name) {
    const value = name.toLowerCase();
    if (/book|notebook|paper|document|file/.test(value)) return ["▤", "blue"];
    if (/key|tool|screw|hardware|charger|cable/.test(value)) return ["⌁", "warm"];
    if (/photo|album|camera|memory/.test(value)) return ["▧", "lavender"];
    if (/medicine|first aid|bandage/.test(value)) return ["✚", "warm"];
    if (/plant|garden|seed/.test(value)) return ["❋", "mint"];
    if (/toy|game|card/.test(value)) return ["✳", "lavender"];
    return ["◈", "mint"];
  }

  function renderPlaces() {
    const places = [...new Set(items.map((item) => item.place.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    $("#place-nav").innerHTML = places.map((place) => `<button class="nav-item ${activePlace === place ? "active" : ""}" data-place="${escapeText(place)}"><span class="place-dot"></span>${escapeText(place)}<span class="nav-count">${items.filter((item) => item.place.toLowerCase() === place.toLowerCase()).length}</span></button>`).join("");
    $("#place-options").innerHTML = places.map((place) => `<option value="${escapeText(place)}"></option>`).join("");
  }

  function getVisibleItems() {
    const query = $("#search").value.trim().toLowerCase();
    let result = items.filter((item) => {
      const placeMatches = !activePlace || item.place.toLowerCase() === activePlace.toLowerCase();
      const queryMatches = !query || [item.name, item.place, item.area, item.location, item.notes].some((value) => String(value || "").toLowerCase().includes(query));
      return placeMatches && queryMatches;
    });
    if (currentView === "recent") result = result.filter((item) => Date.now() - new Date(item.updatedAt || item.createdAt).getTime() < 1000 * 60 * 60 * 24 * 30);
    result.sort((a, b) => sortMode === "name" ? a.name.localeCompare(b.name) : new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
    return result;
  }

  function render() {
    renderPlaces();
    $("#nav-count").textContent = items.length;
    const title = activePlace || (currentView === "recent" ? "Recently added" : "All items");
    $("#breadcrumb-current").textContent = title;
    $("#results-title").textContent = activePlace ? `Things in ${activePlace}` : currentView === "recent" ? "Recently added" : "Everything you’re keeping";
    $("#results-subtitle").textContent = activePlace ? "Everything you’ve saved in this place." : "Your things, right where you left them.";
    $("#sort-button").innerHTML = `${sortMode === "recent" ? "Recently added" : "Name A–Z"} <span>⌄</span>`;
    const visible = getVisibleItems();
    $("#result-count").textContent = `${visible.length} ${visible.length === 1 ? "item" : "items"}`;
    grid.innerHTML = visible.map((item) => {
      const [icon, tone] = iconFor(item.name);
      const area = item.area ? `${escapeText(item.area)} · ` : "";
      const spot = item.location ? `<span class="location-spot">· ${escapeText(item.location)}</span>` : "";
      return `<article class="item-card" data-id="${escapeText(item.id)}" tabindex="0" aria-label="${escapeText(item.name)}, ${escapeText([item.place, item.area, item.location].filter(Boolean).join(", "))}">
        <div class="card-top"><span class="category-icon" data-tone="${tone}">${icon}</span><button class="item-menu" type="button" title="Edit ${escapeText(item.name)}" aria-label="Edit ${escapeText(item.name)}" data-edit="${escapeText(item.id)}">···</button></div>
        <h3 class="item-name">${escapeText(item.name)}</h3><p class="item-notes">${escapeText(item.notes || (item.area ? `In ${item.area}` : "Saved for when you need it."))}</p><div class="card-divider"></div>
        <div class="location-row"><span class="location-pin">⌖</span><span class="location-text">${area}${escapeText(item.place)}</span>${spot}</div></article>`;
    }).join("");
    const isEmpty = visible.length === 0;
    grid.hidden = isEmpty;
    $("#empty-state").hidden = !isEmpty;
    if (isEmpty) {
      const searching = Boolean($("#search").value.trim());
      $("#empty-title").textContent = searching ? "No matches this time" : items.length ? "Nothing to show here" : "Nothing tucked away yet";
      $("#empty-copy").textContent = searching ? "Try another name, room, place, or note." : items.length ? "Try another place or add something new." : "Add your first item and you’ll always know where to find it.";
      $("#empty-add").hidden = searching;
    }
  }

  function openForm(item) {
    form.reset();
    $("#item-id").value = item?.id || "";
    $("#item-name").value = item?.name || "";
    $("#item-place").value = item?.place || "";
    $("#item-area").value = item?.area || "";
    $("#item-location").value = item?.location || "";
    $("#item-notes").value = item?.notes || "";
    $("#dialog-title").textContent = item ? "Update your item" : "Where’s that thing?";
    $("#dialog-kicker").innerHTML = `<span class="eyebrow-line"></span> ${item ? "EDIT YOUR ITEM" : "ADD TO YOUR SPACE"}`;
    $("#save-label").textContent = item ? "Save changes" : "Save item";
    $("#delete-item").hidden = !item;
    dialog.showModal();
    setTimeout(() => $("#item-name").focus(), 30);
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  $("#add-item").addEventListener("click", () => openForm());
  $("#empty-add").addEventListener("click", () => openForm());
  $("#add-place-filter").addEventListener("click", () => openForm());
  $("#dialog-close").addEventListener("click", () => dialog.close());
  $("#cancel-dialog").addEventListener("click", () => dialog.close());
  $("#search").addEventListener("input", render);
  $("#sort-button").addEventListener("click", () => { sortMode = sortMode === "recent" ? "name" : "recent"; render(); });
  $("#place-nav").addEventListener("click", (event) => {
    const button = event.target.closest("[data-place]");
    if (!button) return;
    activePlace = activePlace === button.dataset.place ? "" : button.dataset.place;
    currentView = "all";
    document.querySelectorAll(".side-nav>.nav-item").forEach((node) => node.classList.remove("active"));
    render();
  });
  document.querySelectorAll(".side-nav>[data-view]").forEach((button) => button.addEventListener("click", () => {
    currentView = button.dataset.view;
    activePlace = "";
    document.querySelectorAll(".side-nav>[data-view]").forEach((node) => node.classList.toggle("active", node === button));
    render();
  }));
  grid.addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit]");
    const card = event.target.closest("[data-id]");
    if (edit || card) openForm(items.find((item) => item.id === (edit?.dataset.edit || card.dataset.id)));
  });
  grid.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".item-card")) { event.preventDefault(); openForm(items.find((item) => item.id === event.target.dataset.id)); }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = $("#item-id").value;
    const existing = items.find((item) => item.id === id);
    const now = new Date().toISOString();
    const value = { id: id || crypto.randomUUID(), name: $("#item-name").value.trim(), place: $("#item-place").value.trim(), area: $("#item-area").value.trim(), location: $("#item-location").value.trim(), notes: $("#item-notes").value.trim(), createdAt: existing?.createdAt || now, updatedAt: now };
    if (!value.name || !value.place) return;
    items = existing ? items.map((item) => item.id === id ? value : item) : [value, ...items];
    if (!saveItems()) return;
    dialog.close();
    render();
    showToast(existing ? "Item updated." : "Item saved. You’ll know where to find it.");
  });
  $("#delete-item").addEventListener("click", () => {
    const id = $("#item-id").value;
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    items = items.filter((entry) => entry.id !== id);
    saveItems();
    dialog.close();
    render();
    showToast("Item removed.");
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#search").focus(); }
  });
  render();
})();
