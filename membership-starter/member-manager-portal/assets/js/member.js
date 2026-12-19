/*
 * Member page behaviour.
 * The signed-in member only receives their own profile information.
 */

const member = Auth.requireRole("member");

if (member) {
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
  document.getElementById("detailAge").textContent =
    currentMember.age ? String(currentMember.age) : "Not provided";

  renderVouchers(currentMember);
}

function renderVouchers(currentMember) {
  const container = document.getElementById("voucherList");
  const vouchers = Database.getVouchers().filter((voucher) => {
    return voucher.active && voucher.quantity > 0;
  });
  const uses = Database.getUses();

  if (vouchers.length === 0) {
    container.innerHTML = '<p class="empty-state">No active vouchers right now.</p>';
    return;
  }

  container.innerHTML = vouchers.map((voucher) => {
    const alreadyUsed = uses.some((use) => {
      return use.memberId === currentMember.id && use.voucherId === voucher.id;
    });

    const hasEnoughPoints = currentMember.points >= voucher.cost;
    const disabled = alreadyUsed || !hasEnoughPoints;

    let buttonText = "Use voucher";

    if (alreadyUsed) {
      buttonText = "Already used";
    } else if (!hasEnoughPoints) {
      buttonText = `Need ${voucher.cost - currentMember.points} more points`;
    }

    return `
      <article class="voucher-card">
        <div class="voucher-meta">
          <span>MEMBER REWARD</span>
          <strong>${voucher.cost} pts</strong>
        </div>
        <h3>${escapeHtml(voucher.title)}</h3>
        <p>${escapeHtml(voucher.description)}</p>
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
      useVoucher(currentMember.id, button.dataset.voucherId);
    });
  });
}

function useVoucher(memberId, voucherId) {
  const members = Database.getMembers();
  const vouchers = Database.getVouchers();
  const uses = Database.getUses();

  const currentMember = members.find((item) => item.id === memberId);
  const voucher = vouchers.find((item) => item.id === voucherId);

  if (!currentMember || !voucher || !voucher.active || voucher.quantity <= 0) {
    alert("This voucher is no longer available.");
    return;
  }

  const alreadyUsed = uses.some((use) => {
    return use.memberId === memberId && use.voucherId === voucherId;
  });

  if (alreadyUsed) {
    alert("You have already used this voucher.");
    return;
  }

  if (currentMember.points < voucher.cost) {
    alert("You do not have enough points.");
    return;
  }

  if (!confirm(`Use "${voucher.title}" for ${voucher.cost} points?`)) {
    return;
  }

  currentMember.points -= voucher.cost;
  voucher.quantity -= 1;

  uses.push({
    id: Database.newId("USE"),
    memberId,
    voucherId,
    usedAt: new Date().toISOString()
  });

  Database.saveMembers(members);
  Database.saveVouchers(vouchers);
  Database.saveUses(uses);

  renderMemberPage(currentMember);
  alert("Voucher used. Please show this confirmation to the cashier.");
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
