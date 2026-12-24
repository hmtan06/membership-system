let allMenuItems = [];
let selectedMenuCategory = "All";
let menuChannel = null;

async function loadPublicMenu() {
  const loading = document.getElementById("menuLoading");
  const empty = document.getElementById("menuEmpty");
  try {
    const { data, error } = await supabaseClient
      .from("menu_items")
      .select("id,name,description,category,price,image_url,is_available,sort_order")
      .eq("is_available", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw error;
    allMenuItems = data || [];
    loading.hidden = true;
    empty.hidden = allMenuItems.length > 0;
    renderPublicMenu();
  } catch (error) {
    console.error("Could not load public menu:", error);
    loading.textContent = "The menu could not be loaded. Please refresh the page.";
  }
}

function renderPublicMenu() {
  const categories = ["All", ...new Set(allMenuItems.map(item => item.category).filter(Boolean))];
  const filters = document.getElementById("menuCategoryFilters");
  filters.innerHTML = categories.map(category => `<button class="menu-filter ${selectedMenuCategory === category ? "active" : ""}" data-category="${escapeMenuText(category)}">${escapeMenuText(category)}</button>`).join("");
  filters.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => {
    selectedMenuCategory = button.dataset.category;
    renderPublicMenu();
  }));

  const visible = selectedMenuCategory === "All"
    ? allMenuItems
    : allMenuItems.filter(item => item.category === selectedMenuCategory);
  const grid = document.getElementById("publicMenuItems");
  grid.innerHTML = visible.map(item => `<article class="public-menu-card">
    ${item.image_url ? `<img class="public-menu-image" src="${escapeMenuText(item.image_url)}" alt="${escapeMenuText(item.name)}" loading="lazy">` : '<div class="public-menu-image menu-no-image">MemberHub</div>'}
    <div class="public-menu-card-content"><div class="public-menu-card-heading"><h2>${escapeMenuText(item.name)}</h2><strong>RM ${Number(item.price).toFixed(2)}</strong></div>
    <p>${escapeMenuText(item.description || "")}</p><span class="public-menu-category">${escapeMenuText(item.category)}</span></div>
  </article>`).join("");
  document.getElementById("menuEmpty").hidden = allMenuItems.length > 0;
}

function escapeMenuText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

loadPublicMenu();
menuChannel = supabaseClient.channel("public-menu-live")
  .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, loadPublicMenu)
  .subscribe();
window.addEventListener("beforeunload", () => {
  if (menuChannel) supabaseClient.removeChannel(menuChannel);
});
