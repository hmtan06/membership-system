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
    return this.read("mh_members");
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

    this.saveMembers([
      {
        id: "MH0001",
        name: "Jamie Lee",
        email: "jamie@example.com",
        password: "member123",
        phone: "+60 12-345 6789",
        age: 24,
        points: 280
      },
      {
        id: "MH0002",
        name: "Daniel Wong",
        email: "daniel@example.com",
        password: "member123",
        phone: "+60 16-222 8899",
        age: 27,
        points: 120
      },
      {
        id: "MH0003",
        name: "Sarah Lim",
        email: "sarah@example.com",
        password: "member123",
        phone: "+60 11-555 1234",
        age: 22,
        points: 560
      }
    ]);

    this.saveVouchers([
      {
        id: "VCH1001",
        title: "RM5 off your next visit",
        description: "Enjoy RM5 off your next purchase.",
        cost: 50,
        quantity: 100,
        expiry: "",
        active: true
      },
      {
        id: "VCH1002",
        title: "RM10 member voucher",
        description: "Redeem RM10 off at the counter.",
        cost: 100,
        quantity: 50,
        expiry: "",
        active: true
      },
      {
        id: "VCH1003",
        title: "Birthday treat",
        description: "A special treat for our members.",
        cost: 0,
        quantity: 30,
        expiry: "",
        active: true
      }
    ]);

    this.saveUses([]);
    localStorage.setItem("mh_seeded", "yes");
  }
};

Database.seed();
