(async function () {
  const user = await Auth.requireRole("member");
  if (!user) return;
  Auth.startSessionMonitor();
  const { data: profile, error: profileError } = await supabaseClient.from("profiles").select("id,member_number,full_name,phone,date_of_birth,created_at").eq("id", user.id).single();
  if (profileError) { alert(profileError.message); return; }
  const { data: account } = await supabaseClient.from("point_accounts").select("balance").eq("user_id", user.id).single();
  document.getElementById("logoutButton").addEventListener("click", () => Auth.logout());
  await renderMemberPage(profile, account?.balance ?? 0);
  const channel = supabaseClient.channel(`member-${user.id}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "point_accounts", filter: `user_id=eq.${user.id}` }, async () => refresh())
    .on("postgres_changes", { event: "*", schema: "public", table: "redemptions", filter: `user_id=eq.${user.id}` }, async () => refresh())
    .on("postgres_changes", { event: "*", schema: "public", table: "vouchers" }, async () => refresh())
    .subscribe();
  async function refresh() {
    const { data: a } = await supabaseClient.from("point_accounts").select("balance").eq("user_id", user.id).single();
    await renderMemberPage(profile, a?.balance ?? 0);
  }
  window.addEventListener("beforeunload", () => supabaseClient.removeChannel(channel));
})();

async function renderMemberPage(profile, points) {
  document.getElementById("headerName").textContent = profile.full_name;
  document.getElementById("welcomeName").textContent = `Hello, ${profile.full_name}`;
  document.getElementById("memberTier").textContent = tierFor(points).toUpperCase();
  document.getElementById("memberPoints").textContent = points;
  document.getElementById("memberId").textContent = `MH${String(profile.member_number).padStart(6, "0")}`;
  document.getElementById("detailName").textContent = profile.full_name;
  document.getElementById("detailEmail").textContent = (await supabaseClient.auth.getUser()).data.user.email;
  document.getElementById("detailPhone").textContent = profile.phone || "Not provided";
  document.getElementById("detailAge").textContent = calculateAge(profile.date_of_birth);

  const { data: vouchers = [] } = await supabaseClient.from("vouchers").select("id,title,description,points_cost,quantity,expires_on,is_active").eq("is_active", true).gt("expires_on", new Date().toISOString().slice(0, 10)).gt("quantity", 0).order("created_at", { ascending: false });
  const { data: redemptions = [] } = await supabaseClient.from("redemptions").select("id,voucher_id,status").eq("user_id", profile.id);
  const container = document.getElementById("voucherList");
  if (!vouchers.length) { container.innerHTML = '<p class="empty-state">No active vouchers right now.</p>'; return; }
  container.innerHTML = vouchers.map(v => {
    const request = redemptions.find(r => r.voucher_id === v.id && r.status === "pending");
    const used = redemptions.some(r => r.voucher_id === v.id && r.status === "approved");
    const enough = points >= v.points_cost;
    const disabled = request || used || !enough;
    const status = used ? "Already redeemed" : request ? "Waiting for manager approval" : !enough ? `Need ${v.points_cost - points} more points` : "Manager approval required before use.";
    return `<article class="voucher-card"><div class="voucher-meta"><span>MEMBER REWARD</span><strong>${v.points_cost} pts</strong></div><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.description || "")}</p><p class="voucher-status">${status}</p><div class="voucher-footer"><small>Expires ${v.expires_on}</small><button class="button ${disabled ? "button-disabled" : ""}" data-voucher-id="${v.id}" ${disabled ? "disabled" : ""}>${used ? "Used" : request ? "Request pending" : "Request to use"}</button></div></article>`;
  }).join("");
  container.querySelectorAll("[data-voucher-id]").forEach(button => button.addEventListener("click", async () => {
    if (!confirm("Send a redemption request? No points will be deducted until the manager approves it.")) return;
    const { error } = await supabaseClient.rpc("request_voucher_redemption", { p_voucher_id: button.dataset.voucherId });
    if (error) alert(error.message); else alert("Your request has been sent to the manager.");
    const { data: a } = await supabaseClient.from("point_accounts").select("balance").eq("user_id", profile.id).single();
    await renderMemberPage(profile, a?.balance ?? points);
  }));
}
function tierFor(points) { return points >= 500 ? "Gold" : points >= 200 ? "Silver" : "Bronze"; }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
