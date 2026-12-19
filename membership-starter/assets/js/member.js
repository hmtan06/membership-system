/*
 * Member page behaviour.
 * The signed-in member only receives their own profile information.
 */

const member = Auth.requireRole("member");

if (member) {
  Auth.startSessionMonitor();
  renderMemberPage(member);

  document.getElementById("logoutButton").addEventListener("click", () => {
    Auth.logout();
  });
}

function renderMemberPage(currentMember) {
  document.getElementById("headerName").textContent = currentMember.name;
  document.getElementById("welcomeName").textContent = `Hello, ${currentMember.name}`;
  document.getElementById("memberTier").textContent =
    Database.getTier(currentMember.points).toUpperCase();
  document.getElementById("memberPoints").textContent = currentMember.points;
  document.getElementById("memberId").textContent = currentMember.id;

  document.getElementById("detailName").textContent = currentMember.name;
  document.getElementById("detailEmail").textContent = currentMember.email;
  document.getElementById("detailPhone").textContent =
    currentMember.phone || "Not provided";
  const currentAge = Database.getAge(currentMember.birthDate);
  document.getElementById("detailAge").textContent =
    currentAge === null ? "Not provided" : String(currentAge);

  renderVouchers(currentMember);
}

function renderVouchers(currentMember) {
  const container = document.getElementById("voucherList");
  const vouchers = Database.getVouchers().filter((voucher) => {
    return voucher.active && voucher.quantity > 0;
  });
  const uses = Database.getUses();
  const requests = Database.getRedemptionRequests();

  if (vouchers.length === 0) {
    container.innerHTML = '<p class="empty-state">No active vouchers right now.</p>';
    return;
  }

  container.innerHTML = vouchers.map((voucher) => {
    const alreadyUsed = uses.some((use) => {
      return use.memberId === currentMember.id && use.voucherId === voucher.id;
    });
    const pendingRequest = requests.find((request) => {
      return request.memberId === currentMember.id && request.voucherId === voucher.id && request.status === "pending";
    });
    const hasEnoughPoints = currentMember.points >= voucher.cost;
    const disabled = alreadyUsed || Boolean(pendingRequest) || !hasEnoughPoints;

    let buttonText = "Request to use";
    let statusText = "Manager approval required before this voucher can be used.";
    let statusClass = "";

    if (alreadyUsed) {
      buttonText = "Already used";
      statusText = "This voucher has been approved and used.";
      statusClass = "success";
    } else if (pendingRequest) {
      buttonText = "Request pending";
      statusText = "Waiting for the manager to verify your request.";
      statusClass = "pending";
    } else if (!hasEnoughPoints) {
      buttonText = `Need ${voucher.cost - currentMember.points} more points`;
      statusText = "You do not have enough points for this voucher.";
    }

    return `
      <article class="voucher-card">
        <div class="voucher-meta">
          <span>MEMBER REWARD</span>
          <strong>${voucher.cost} pts</strong>
        </div>
        <h3>${escapeHtml(voucher.title)}</h3>
        <p>${escapeHtml(voucher.description)}</p>
        <p class="voucher-status ${statusClass}">${statusText}</p>
        <div class="voucher-footer">
          <small>${voucher.expiry ? `Expires ${voucher.expiry}` : "No expiry date"}</small>
          <button class="button ${disabled ? "button-disabled" : ""}"
                  data-voucher-id="${voucher.id}" ${disabled ? "disabled" : ""}>
            ${buttonText}
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-voucher-id]").forEach((button) => {
    button.addEventListener("click", () => {
      requestVoucher(currentMember.id, button.dataset.voucherId);
    });
  });
}

function requestVoucher(memberId, voucherId) {
  const members = Database.getMembers();
  const vouchers = Database.getVouchers();
  const requests = Database.getRedemptionRequests();
  const uses = Database.getUses();

  const currentMember = members.find((item) => item.id === memberId);
  const voucher = vouchers.find((item) => item.id === voucherId);

  if (!currentMember || !voucher || !voucher.active || voucher.quantity <= 0) {
    alert("This voucher is no longer available.");
    return;
  }

  const alreadyUsed = uses.some((use) => use.memberId === memberId && use.voucherId === voucherId);
  const pending = requests.some((request) => {
    return request.memberId === memberId && request.voucherId === voucherId && request.status === "pending";
  });

  if (alreadyUsed || pending) {
    alert(alreadyUsed ? "You have already used this voucher." : "Your request is already waiting for manager approval.");
    return;
  }

  if (currentMember.points < voucher.cost) {
    alert("You do not have enough points.");
    return;
  }

  if (!confirm(`Send a request to use "${voucher.title}"? No points will be deducted until the manager approves it.`)) {
    return;
  }

  requests.push({
    id: Database.newId("REQ"),
    memberId,
    voucherId,
    status: "pending",
    requestedAt: new Date().toISOString(),
    reviewedAt: null
  });

  Database.saveRedemptionRequests(requests);
  renderMemberPage(currentMember);
  alert("Your request has been sent. Please wait for the manager's approval before using the voucher.");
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

// Keep the member page current when the manager approves a request or updates points.
if (member) {
  window.addEventListener("storage", (event) => {
    if (["mh_members", "mh_vouchers", "mh_uses", "mh_redemption_requests"].includes(event.key)) {
      const refreshedMember = Database.getMembers().find((item) => item.id === member.id);
      if (refreshedMember) renderMemberPage(refreshedMember);
    }
  });
  window.setInterval(() => {
    const refreshedMember = Database.getMembers().find((item) => item.id === member.id);
    if (refreshedMember) renderMemberPage(refreshedMember);
  }, 3000);
}
