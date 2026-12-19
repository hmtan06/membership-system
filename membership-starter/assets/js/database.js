/*
 * Simple demo database using localStorage.
 * This is suitable for a layout prototype, not a live customer system.
 */

const Database = {
  read(key, fallback = []) {
    const saved = localStorage.getItem(key);

    if (!saved) return fallback;

    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Unable to read browser data:", error);
      return fallback;
    }
  },

  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  getMembers() {
    const members = this.read("mh_members");
    let changed = false;

    // Older records may contain only an age. Give them a one-time approximate
    // birth date so future age calculations can continue automatically.
    members.forEach((member) => {
      if (!member.birthDate && Number.isInteger(Number(member.age)) && Number(member.age) > 0) {
        const approximateBirthDate = new Date();
        approximateBirthDate.setFullYear(approximateBirthDate.getFullYear() - Number(member.age));
        member.birthDate = this.toDateInputValue(approximateBirthDate);
        changed = true;
      }

      // Keep the stored age field current whenever member records are loaded.
      if (member.birthDate) {
        const currentAge = this.getAge(member.birthDate);
        if (currentAge !== null && member.age !== currentAge) {
          member.age = currentAge;
          changed = true;
        }
      }
    });

    if (changed) this.saveMembers(members);
    return members;
  },

  getTomorrowDateInputValue() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return this.toDateInputValue(tomorrow);
  },

  getAge(birthDate) {
    if (!birthDate) return null;
    const parts = String(birthDate).split("-").map(Number);
    if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
    const [year, month, day] = parts;
    const today = new Date();
    let age = today.getFullYear() - year;
    const birthdayHasPassed = (today.getMonth() + 1 > month) ||
      (today.getMonth() + 1 === month && today.getDate() >= day);
    if (!birthdayHasPassed) age -= 1;
    return age >= 0 ? age : null;
  },

  toDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  },

  saveMembers(members) {
    this.write("mh_members", members);
  },

  getVouchers() {
    return this.read("mh_vouchers");
  },

  saveVouchers(vouchers) {
    this.write("mh_vouchers", vouchers);
  },

  getUses() {
    return this.read("mh_uses");
  },

  saveUses(uses) {
    this.write("mh_uses", uses);
  },

  getRedemptionRequests() {
    return this.read("mh_redemption_requests");
  },

  saveRedemptionRequests(requests) {
    this.write("mh_redemption_requests", requests);
  },

  getTier(points) {
    if (points >= 500) return "Gold";
    if (points >= 200) return "Silver";
    return "Bronze";
  },

  newId(prefix) {
    return prefix + Date.now().toString().slice(-7);
  },

  seed() {
    if (localStorage.getItem("mh_seeded") === "yes") return;

    this.saveMembers([]);

    this.saveVouchers([]);

    this.saveUses([]);
    this.saveRedemptionRequests([]);
    localStorage.setItem("mh_seeded", "yes");
  }
};

Database.seed();
