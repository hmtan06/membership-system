/*
 * Manager page behaviour.
 * Manager can create vouchers, see all members and adjust points.
 */

if (Auth.requireRole("manager")) {
  renderDashboard();

  document.getElementById("logoutButton").addEventListener("click", Auth.logout);
  document.getElementById("voucherForm").addEventListener("submit", createVoucher);
  document.getElementById("memberSearch").addEventListener("input", renderMembers);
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
}

function createVoucher(event) {
  event.preventDefault();

  const title = document.getElementById("voucherTitle").value.trim();
  const description = document.getElementById("voucherDescription").value.trim();
  const cost = Number(document.getElementById("voucherCost").value);
  const quantity = Number(document.getElementById("voucherQuantity").value);
  const expiry = document.getElementById("voucherExpiry").value;

  if (!title || !description || cost < 0 || quantity < 1) {
    showMessage("Please check the voucher details.", true);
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
      <td>${member.age || "—"}</td>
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
