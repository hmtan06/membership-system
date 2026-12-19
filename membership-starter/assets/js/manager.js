/*
 * Manager page behaviour.
 * Manager can create vouchers, see all members and adjust points.
 */

if (Auth.requireRole("manager")) {
  Auth.startSessionMonitor();
  renderDashboard();

  document.getElementById("logoutButton").addEventListener("click", Auth.logout);
  document.getElementById("voucherForm").addEventListener("submit", createVoucher);
  document.getElementById("memberSearch").addEventListener("input", renderMembers);
  const expiryInput = document.getElementById("voucherExpiry");
  expiryInput.min = Database.getTomorrowDateInputValue();
}

function renderDashboard() {
  const members = Database.getMembers();
  const vouchers = Database.getVouchers();

  document.getElementById("totalMembers").textContent = members.length;
  document.getElementById("totalPoints").textContent = members
    .reduce((sum, item) => sum + Number(item.points), 0)
    .toLocaleString();
  document.getElementById("activeVouchers").textContent = vouchers
    .filter((item) => item.active && item.quantity > 0).length;

  renderVouchers();
  renderMembers();
  renderRedemptionRequests();
}

function createVoucher(event) {
  event.preventDefault();

  const title = document.getElementById("voucherTitle").value.trim();
  const description = document.getElementById("voucherDescription").value.trim();
  const cost = Number(document.getElementById("voucherCost").value);
  const quantity = Number(document.getElementById("voucherQuantity").value);
  const expiryInput = document.getElementById("voucherExpiry");
  const expiry = expiryInput.value;
  const earliestExpiry = Database.getTomorrowDateInputValue();
  expiryInput.min = earliestExpiry;

  if (!title || !description || cost < 0 || quantity < 1) {
    showMessage("Please check the voucher details.", true);
    return;
  }

  // Enforce the rule in JavaScript as well as in the date-picker UI.
  if (!expiry || expiry < earliestExpiry) {
    showMessage("Voucher expiry must be tomorrow or a later date.", true);
    expiryInput.focus();
    return;
  }

  const vouchers = Database.getVouchers();

  vouchers.push({
    id: Database.newId("VCH"),
    title,
    description,
    cost,
    quantity,
    expiry,
    active: true
  });

  Database.saveVouchers(vouchers);
  event.target.reset();
  document.getElementById("voucherCost").value = 0;
  document.getElementById("voucherQuantity").value = 100;
  expiryInput.min = Database.getTomorrowDateInputValue();

  showMessage("Voucher created and made available to members.", false);
  renderDashboard();
}

function renderVouchers() {
  const body = document.getElementById("voucherRows");
  const vouchers = Database.getVouchers();

  if (vouchers.length === 0) {
    body.innerHTML = '<tr><td colspan="6">No vouchers created yet.</td></tr>';
    return;
  }

  body.innerHTML = vouchers.map((voucher) => {
    const available = voucher.active && voucher.quantity > 0;

    return `
      <tr>
        <td><strong>${escapeHtml(voucher.title)}</strong>
          <small class="table-subtext">${escapeHtml(voucher.description)}</small>
        </td>
        <td>${voucher.cost} pts</td>
        <td>${voucher.quantity}</td>
        <td>${voucher.expiry || "—"}</td>
        <td><span class="status ${available ? "active" : "inactive"}">
          ${available ? "Active" : "Unavailable"}
        </span></td>
        <td><button class="text-button" data-voucher-toggle="${voucher.id}">
          ${voucher.active ? "Deactivate" : "Activate"}
        </button></td>
      </tr>
    `;
  }).join("");

  body.querySelectorAll("[data-voucher-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      toggleVoucher(button.dataset.voucherToggle);
    });
  });
}

function toggleVoucher(voucherId) {
  const vouchers = Database.getVouchers();
  const voucher = vouchers.find((item) => item.id === voucherId);

  if (!voucher) return;

  voucher.active = !voucher.active;
  Database.saveVouchers(vouchers);
  renderDashboard();
}

function renderRedemptionRequests() {
  const body = document.getElementById("redemptionRows");
  const requests = Database.getRedemptionRequests()
    .filter((request) => request.status === "pending")
    .sort((a, b) => new Date(a.requestedAt) - new Date(b.requestedAt));
  const members = Database.getMembers();
  const vouchers = Database.getVouchers();

  if (requests.length === 0) {
    body.innerHTML = '<tr><td colspan="6">No pending redemption requests.</td></tr>';
    return;
  }

  body.innerHTML = requests.map((request) => {
    const member = members.find((item) => item.id === request.memberId);
    const voucher = vouchers.find((item) => item.id === request.voucherId);
    return `
      <tr>
        <td><strong>${escapeHtml(member?.name || "Unknown member")}</strong>
          <small class="table-subtext">${escapeHtml(member?.email || "")}</small>
        </td>
        <td>${escapeHtml(member?.id || request.memberId)}</td>
        <td>${escapeHtml(voucher?.title || "Voucher unavailable")}</td>
        <td>${voucher ? `${voucher.cost} pts` : "—"}</td>
        <td>${new Date(request.requestedAt).toLocaleString()}</td>
        <td>
          <button class="text-button" data-redemption-action="approve" data-request="${request.id}">Approve</button>
          <button class="text-button danger-text" data-redemption-action="reject" data-request="${request.id}">Reject</button>
        </td>
      </tr>
    `;
  }).join("");

  body.querySelectorAll("[data-redemption-action]").forEach((button) => {
    button.addEventListener("click", () => {
      reviewRedemption(button.dataset.request, button.dataset.redemptionAction);
    });
  });
}

function reviewRedemption(requestId, action) {
  const requests = Database.getRedemptionRequests();
  const request = requests.find((item) => item.id === requestId && item.status === "pending");
  if (!request) {
    alert("This request has already been reviewed.");
    renderDashboard();
    return;
  }

  const members = Database.getMembers();
  const vouchers = Database.getVouchers();
  const uses = Database.getUses();
  const member = members.find((item) => item.id === request.memberId);
  const voucher = vouchers.find((item) => item.id === request.voucherId);

  if (action === "reject") {
    if (!confirm("Reject this voucher request?")) return;
    request.status = "rejected";
    request.reviewedAt = new Date().toISOString();
    Database.saveRedemptionRequests(requests);
    renderDashboard();
    alert("Voucher request rejected. No points were deducted.");
    return;
  }

  if (!member || !voucher || !voucher.active || voucher.quantity <= 0) {
    alert("Cannot approve: member or voucher is unavailable, inactive, or out of stock.");
    return;
  }

  const alreadyUsed = uses.some((use) => use.memberId === member.id && use.voucherId === voucher.id);
  if (alreadyUsed || member.points < voucher.cost) {
    alert(alreadyUsed ? "This member has already used the voucher." : "The member no longer has enough points.");
    return;
  }

  if (!confirm(`Approve ${member.name}'s request for "${voucher.title}" and deduct ${voucher.cost} points?`)) return;

  member.points -= voucher.cost;
  voucher.quantity -= 1;
  request.status = "approved";
  request.reviewedAt = new Date().toISOString();
  uses.push({
    id: Database.newId("USE"),
    memberId: member.id,
    voucherId: voucher.id,
    requestId: request.id,
    usedAt: new Date().toISOString()
  });

  Database.saveMembers(members);
  Database.saveVouchers(vouchers);
  Database.saveUses(uses);
  Database.saveRedemptionRequests(requests);
  renderDashboard();
  alert("Request approved. Points deducted and voucher marked as used.");
}

function renderMembers() {
  const body = document.getElementById("memberRows");
  const query = document.getElementById("memberSearch").value.toLowerCase();

  const members = Database.getMembers().filter((member) => {
    const text = `${member.name} ${member.email} ${member.id} ${member.phone}`;
    return text.toLowerCase().includes(query);
  });

  if (members.length === 0) {
    body.innerHTML = '<tr><td colspan="7">No matching members.</td></tr>';
    return;
  }

  body.innerHTML = members.map((member) => `
    <tr>
      <td><strong>${escapeHtml(member.name)}</strong>
        <small class="table-subtext">${escapeHtml(member.email)}</small>
      </td>
      <td>${member.id}</td>
      <td>${escapeHtml(member.phone || "—")}</td>
      <td>${Database.getAge(member.birthDate) ?? "—"}</td>
      <td><strong>${member.points}</strong></td>
      <td><span class="tier">${Database.getTier(member.points)}</span></td>
      <td>
        <button class="text-button" data-point-action="add" data-member="${member.id}">+ Add</button>
        <button class="text-button danger-text" data-point-action="deduct" data-member="${member.id}">− Deduct</button>
      </td>
    </tr>
  `).join("");

  body.querySelectorAll("[data-point-action]").forEach((button) => {
    button.addEventListener("click", () => {
      changePoints(button.dataset.member, button.dataset.pointAction);
    });
  });
}

function changePoints(memberId, action) {
  const answer = prompt("How many points?");
  if (answer === null) return;

  const amount = Number(answer);

  if (!Number.isInteger(amount) || amount <= 0) {
    alert("Enter a positive whole number.");
    return;
  }

  const members = Database.getMembers();
  const member = members.find((item) => item.id === memberId);

  if (!member) return;

  if (action === "deduct" && member.points < amount) {
    alert("This member does not have enough points.");
    return;
  }

  member.points += action === "add" ? amount : -amount;
  Database.saveMembers(members);
  renderDashboard();
}

function showMessage(message, isError) {
  const element = document.getElementById("voucherMessage");
  element.textContent = message;
  element.className = isError ? "message error" : "message success";
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return replacements[character];
  });
}

// Refresh requests automatically so new member requests appear without manual refresh.
if (Auth.getSession()?.role === "manager") {
  window.addEventListener("storage", (event) => {
    if (["mh_members", "mh_vouchers", "mh_uses", "mh_redemption_requests"].includes(event.key)) {
      renderDashboard();
    }
  });
  window.setInterval(renderDashboard, 2000);
}
