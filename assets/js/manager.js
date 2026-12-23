<<<<<<< HEAD
(async function () {
  const user = await Auth.requireRole("manager");
  if (!user) return;
  Auth.startSessionMonitor();
  document.getElementById("logoutButton").addEventListener("click", () => Auth.logout());
  document.getElementById("voucherForm").addEventListener("submit", createVoucher);
  document.getElementById("memberSearch").addEventListener("input", renderMembers);
  document.getElementById("voucherExpiry").min = tomorrowISO();
  await renderDashboard();
  const channel = supabaseClient.channel("manager-live-dashboard")
    .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, renderDashboard)
    .on("postgres_changes", { event: "*", schema: "public", table: "point_accounts" }, renderDashboard)
    .on("postgres_changes", { event: "*", schema: "public", table: "vouchers" }, renderDashboard)
    .on("postgres_changes", { event: "*", schema: "public", table: "redemptions" }, renderDashboard)
    .subscribe();
  window.addEventListener("beforeunload", () => supabaseClient.removeChannel(channel));
})();

function tomorrowISO() { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
async function renderDashboard() {
  await Promise.all([renderMembers(), renderVouchers(), renderRedemptionRequests()]);
  const { data: accounts = [] } = await supabaseClient.from("point_accounts").select("balance");
  const { count: memberCount = 0 } = await supabaseClient.from("profiles").select("id", {count:"exact",head:true});
  const { count: voucherCount = 0 } = await supabaseClient.from("vouchers").select("id", {count:"exact",head:true}).eq("is_active",true).gt("expires_on",new Date().toISOString().slice(0,10)).gt("quantity",0);
  document.getElementById("totalMembers").textContent = memberCount ?? 0;
  document.getElementById("totalPoints").textContent = accounts.reduce((sum,a)=>sum+a.balance,0).toLocaleString();
  document.getElementById("activeVouchers").textContent = voucherCount ?? 0;
}
=======
const MANAGER_API = "/.netlify/functions/manager-api";
const MANAGER_IDLE_LIMIT = 5 * 60 * 1000;
let lastManagerActivity = Date.now();
let managerRefreshTimer = null;

(function startManagerPortal() {
  const token = sessionStorage.getItem("memberhub_manager_token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  ["click", "keydown", "mousemove", "touchstart", "scroll", "input"].forEach(type =>
    document.addEventListener(type, () => { lastManagerActivity = Date.now(); }, { passive: true })
  );

  setInterval(() => {
    if (Date.now() - lastManagerActivity >= MANAGER_IDLE_LIMIT) {
      managerLogout();
    }
  }, 1000);

  document.getElementById("logoutButton").addEventListener("click", managerLogout);
  document.getElementById("voucherForm").addEventListener("submit", createVoucher);
  document.getElementById("memberSearch").addEventListener("input", renderMembers);
  document.getElementById("voucherExpiry").min = tomorrowISO();

  renderDashboard();
  managerRefreshTimer = setInterval(renderDashboard, 15000);
})();

function managerLogout() {
  sessionStorage.removeItem("memberhub_manager_token");
  if (managerRefreshTimer) clearInterval(managerRefreshTimer);
  window.location.href = "login.html";
}

async function managerRequest(action, payload = {}) {
  const token = sessionStorage.getItem("memberhub_manager_token");
  const response = await fetch(MANAGER_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token || ""}`
    },
    body: JSON.stringify({ action, ...payload })
  });

  const result = await response.json();
  if (response.status === 401) {
    managerLogout();
    throw new Error("Your manager session has expired. Please log in again.");
  }
  if (!response.ok) throw new Error(result.error || "Manager request failed.");
  return result;
}

function tomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

async function renderDashboard() {
  try {
    const data = await managerRequest("dashboard");
    window.managerDashboardData = data;
    renderMembers();
    renderVouchers();
    renderRedemptionRequests();

    document.getElementById("totalMembers").textContent = data.members.length;
    document.getElementById("totalPoints").textContent =
      data.accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0).toLocaleString();
    document.getElementById("activeVouchers").textContent =
      data.vouchers.filter(v => v.is_active && Number(v.quantity) > 0 && v.expires_on > new Date().toISOString().slice(0,10)).length;
  } catch (error) {
    console.error("Manager dashboard error:", error);
    const body = document.getElementById("memberRows");
    if (body) body.innerHTML = `<tr><td colspan="7">${escapeHtml(error.message)}</td></tr>`;
  }
}

>>>>>>> 7251fae (1)
async function createVoucher(event) {
  event.preventDefault();
  const title = document.getElementById("voucherTitle").value.trim();
  const description = document.getElementById("voucherDescription").value.trim();
  const cost = Number(document.getElementById("voucherCost").value);
  const quantity = Number(document.getElementById("voucherQuantity").value);
  const expiryInput = document.getElementById("voucherExpiry");
  const expiry = expiryInput.value;
  expiryInput.min = tomorrowISO();
<<<<<<< HEAD
  if (!title || !description || !Number.isInteger(cost) || cost < 1 || !Number.isInteger(quantity) || quantity < 1) { showMessage("Please check the voucher details.", true); return; }
  if (!expiry || expiry < tomorrowISO()) { showMessage("Voucher expiry must be tomorrow or later.", true); return; }
  const { data: { user } } = await supabaseClient.auth.getUser();
  const { error } = await supabaseClient.from("vouchers").insert({ title, description, points_cost:cost, quantity, expires_on:expiry, created_by:user.id });
  if (error) { showMessage(error.message, true); return; }
  event.target.reset(); document.getElementById("voucherCost").value=0; document.getElementById("voucherQuantity").value=100; expiryInput.min=tomorrowISO();
  showMessage("Voucher created and published to all members.", false); await renderDashboard();
}
async function renderVouchers() {
  const body = document.getElementById("voucherRows");
  const { data: vouchers = [], error } = await supabaseClient.from("vouchers").select("id,title,description,points_cost,quantity,expires_on,is_active").order("created_at",{ascending:false});
  if (error) { body.innerHTML=`<tr><td colspan="6">${escapeHtml(error.message)}</td></tr>`; return; }
  if (!vouchers.length) { body.innerHTML='<tr><td colspan="6">No vouchers created yet.</td></tr>'; return; }
  body.innerHTML = vouchers.map(v=>`<tr><td><strong>${escapeHtml(v.title)}</strong><small class="table-subtext">${escapeHtml(v.description||"")}</small></td><td>${v.points_cost} pts</td><td>${v.quantity}</td><td>${v.expires_on}</td><td><span class="status ${v.is_active && v.quantity>0 ? "active":"inactive"}">${v.is_active && v.quantity>0 ? "Active":"Unavailable"}</span></td><td><button class="text-button" data-voucher-toggle="${v.id}" data-active="${v.is_active}">${v.is_active?"Deactivate":"Activate"}</button></td></tr>`).join("");
  body.querySelectorAll("[data-voucher-toggle]").forEach(button=>button.addEventListener("click",async()=>{
    const next = button.dataset.active !== "true";
    const {error}=await supabaseClient.from("vouchers").update({is_active:next}).eq("id",button.dataset.voucherToggle);
    if(error) alert(error.message); await renderDashboard();
  }));
}
async function renderRedemptionRequests() {
  const body=document.getElementById("redemptionRows");
  const {data:rows=[],error}=await supabaseClient.from("redemptions").select("id,status,requested_at,profiles!redemptions_user_id_fkey(member_number,full_name),vouchers!redemptions_voucher_id_fkey(title,points_cost)").eq("status","pending").order("requested_at",{ascending:true});
  if(error){body.innerHTML=`<tr><td colspan="6">${escapeHtml(error.message)}</td></tr>`;return;}
  if(!rows.length){body.innerHTML='<tr><td colspan="6">No pending redemption requests.</td></tr>';return;}
  body.innerHTML=rows.map(r=>`<tr><td><strong>${escapeHtml(r.profiles?.full_name||"Member")}</strong></td><td>MH${String(r.profiles?.member_number||"").padStart(6,"0")}</td><td>${escapeHtml(r.vouchers?.title||"Voucher")}</td><td>${r.vouchers?.points_cost??"—"} pts</td><td>${new Date(r.requested_at).toLocaleString()}</td><td><button class="text-button" data-review="approve" data-id="${r.id}">Approve</button><button class="text-button danger-text" data-review="reject" data-id="${r.id}">Reject</button></td></tr>`).join("");
  body.querySelectorAll("[data-review]").forEach(button=>button.addEventListener("click",()=>reviewRedemption(button.dataset.id,button.dataset.review)));
}
async function reviewRedemption(id,action){
  if(!confirm(action==="approve"?"Approve this request? Points will be deducted and voucher stock reduced.":"Reject this request?"))return;
  const {error}=await supabaseClient.rpc("review_voucher_redemption",{p_redemption_id:id,p_approve:action==="approve"});
  if(error)alert(error.message);else alert(action==="approve"?"Request approved.":"Request rejected.");
  await renderDashboard();
}
async function renderMembers(){
  const body=document.getElementById("memberRows");
  const query=document.getElementById("memberSearch").value.trim();
  let request=supabaseClient.from("profiles").select("id,member_number,full_name,email,phone,age,created_at,point_accounts(balance)").order("created_at",{ascending:false});
  if(query) request=request.or(`full_name.ilike.%${query}%,phone.ilike.%${query}%`);
  const {data:members=[],error}=await request;
  if(error){body.innerHTML=`<tr><td colspan="7">${escapeHtml(error.message)}</td></tr>`;return;}
  if(!members.length){body.innerHTML='<tr><td colspan="7">No members registered yet.</td></tr>';return;}
  body.innerHTML=members.map(m=>{const points=m.point_accounts?.balance??0;return `<tr><td><strong>${escapeHtml(m.full_name)}</strong><small class="table-subtext">${escapeHtml(m.email||"")}</small></td><td>MH${String(m.member_number).padStart(6,"0")}</td><td>${escapeHtml(m.phone||"—")}</td><td>${m.age}</td><td><strong>${points}</strong></td><td><span class="tier">${tierFor(points)}</span></td><td><button class="text-button" data-point="add" data-user="${m.id}">+ Add</button><button class="text-button danger-text" data-point="deduct" data-user="${m.id}">− Deduct</button></td></tr>`;}).join("");
  body.querySelectorAll("[data-point]").forEach(button=>button.addEventListener("click",()=>changePoints(button.dataset.user,button.dataset.point)));
}
async function changePoints(userId,action){
  const answer=prompt("How many points?");if(answer===null)return;
  const amount=Number(answer);if(!Number.isInteger(amount)||amount<=0){alert("Enter a positive whole number.");return;}
  const reason=prompt("Reason for this points adjustment:");if(!reason?.trim())return;
  const {error}=await supabaseClient.rpc("adjust_member_points",{p_user_id:userId,p_delta:action==="add"?amount:-amount,p_reason:reason.trim()});
  if(error)alert(error.message);await renderDashboard();
}
function tierFor(points){return points>=500?"Gold":points>=200?"Silver":"Bronze";}
function showMessage(message,isError){const el=document.getElementById("voucherMessage");el.textContent=message;el.className=isError?"message error":"message success";}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
=======

  if (!title || !description || !Number.isInteger(cost) || cost < 1 ||
      !Number.isInteger(quantity) || quantity < 1) {
    showMessage("Please check the voucher details.", true);
    return;
  }
  if (!expiry || expiry < tomorrowISO()) {
    showMessage("Voucher expiry must be tomorrow or later.", true);
    return;
  }

  try {
    await managerRequest("create-voucher", { title, description, cost, quantity, expiry });
    event.target.reset();
    document.getElementById("voucherCost").value = 1;
    document.getElementById("voucherQuantity").value = 100;
    expiryInput.min = tomorrowISO();
    showMessage("Voucher created and published to all members.", false);
    await renderDashboard();
  } catch (error) {
    showMessage(error.message, true);
  }
}

function renderVouchers() {
  const body = document.getElementById("voucherRows");
  const vouchers = window.managerDashboardData?.vouchers || [];
  if (!vouchers.length) {
    body.innerHTML = '<tr><td colspan="6">No vouchers created yet.</td></tr>';
    return;
  }
  body.innerHTML = vouchers.map(v => `<tr>
    <td><strong>${escapeHtml(v.title)}</strong><small class="table-subtext">${escapeHtml(v.description || "")}</small></td>
    <td>${v.points_cost} pts</td><td>${v.quantity}</td><td>${v.expires_on}</td>
    <td><span class="status ${v.is_active && v.quantity > 0 ? "active":"inactive"}">${v.is_active && v.quantity > 0 ? "Active":"Unavailable"}</span></td>
    <td><button class="text-button" data-voucher-toggle="${v.id}" data-active="${v.is_active}">${v.is_active ? "Deactivate":"Activate"}</button></td>
  </tr>`).join("");

  body.querySelectorAll("[data-voucher-toggle]").forEach(button =>
    button.addEventListener("click", async () => {
      try {
        await managerRequest("toggle-voucher", {
          id: button.dataset.voucherToggle,
          active: button.dataset.active !== "true"
        });
        await renderDashboard();
      } catch (error) { alert(error.message); }
    })
  );
}

function renderRedemptionRequests() {
  const body = document.getElementById("redemptionRows");
  const rows = (window.managerDashboardData?.redemptions || []).filter(r => r.status === "pending");
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="6">No pending redemption requests.</td></tr>';
    return;
  }
  body.innerHTML = rows.map(r => `<tr>
    <td><strong>${escapeHtml(r.member_name || "Member")}</strong></td>
    <td>MH${String(r.member_number || "").padStart(6,"0")}</td>
    <td>${escapeHtml(r.voucher_title || "Voucher")}</td>
    <td>${r.points_cost ?? "—"} pts</td>
    <td>${new Date(r.requested_at).toLocaleString()}</td>
    <td><button class="text-button" data-review="approve" data-id="${r.id}">Approve</button>
    <button class="text-button danger-text" data-review="reject" data-id="${r.id}">Reject</button></td>
  </tr>`).join("");

  body.querySelectorAll("[data-review]").forEach(button =>
    button.addEventListener("click", () => reviewRedemption(button.dataset.id, button.dataset.review))
  );
}

async function reviewRedemption(id, action) {
  if (!confirm(action === "approve"
    ? "Approve this request? Points will be deducted and voucher stock reduced."
    : "Reject this request?")) return;
  try {
    await managerRequest("review-redemption", { id, approve: action === "approve" });
    alert(action === "approve" ? "Request approved." : "Request rejected.");
    await renderDashboard();
  } catch (error) { alert(error.message); }
}

function renderMembers() {
  const body = document.getElementById("memberRows");
  const allMembers = window.managerDashboardData?.members || [];
  const query = document.getElementById("memberSearch").value.trim().toLowerCase();
  const members = allMembers.filter(m =>
    !query || String(m.full_name || "").toLowerCase().includes(query) ||
    String(m.phone || "").toLowerCase().includes(query) ||
    String(m.email || "").toLowerCase().includes(query)
  );

  if (!members.length) {
    body.innerHTML = '<tr><td colspan="7">No members registered yet.</td></tr>';
    return;
  }

  body.innerHTML = members.map(m => {
    const points = Number(m.balance || 0);
    return `<tr>
      <td><strong>${escapeHtml(m.full_name)}</strong><small class="table-subtext">${escapeHtml(m.email || "")}</small></td>
      <td>MH${String(m.member_number).padStart(6,"0")}</td>
      <td>${escapeHtml(m.phone || "—")}</td><td>${m.age ?? "—"}</td>
      <td><strong>${points}</strong></td><td><span class="tier">${tierFor(points)}</span></td>
      <td><button class="text-button" data-point="add" data-user="${m.id}">+ Add</button>
      <button class="text-button danger-text" data-point="deduct" data-user="${m.id}">− Deduct</button></td>
    </tr>`;
  }).join("");

  body.querySelectorAll("[data-point]").forEach(button =>
    button.addEventListener("click", () => changePoints(button.dataset.user, button.dataset.point))
  );
}

async function changePoints(userId, action) {
  const answer = prompt("How many points?");
  if (answer === null) return;
  const amount = Number(answer);
  if (!Number.isInteger(amount) || amount <= 0) {
    alert("Enter a positive whole number.");
    return;
  }
  const reason = prompt("Reason for this points adjustment:");
  if (!reason?.trim()) return;

  try {
    await managerRequest("adjust-points", {
      userId, delta: action === "add" ? amount : -amount, reason: reason.trim()
    });
    await renderDashboard();
  } catch (error) { alert(error.message); }
}

function tierFor(points) {
  return points >= 500 ? "Gold" : points >= 200 ? "Silver" : "Bronze";
}
function showMessage(message, isError) {
  const el = document.getElementById("voucherMessage");
  el.textContent = message;
  el.className = isError ? "message error" : "message success";
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])
  );
}
>>>>>>> 7251fae (1)
