import { jest } from "@jest/globals";
import bcrypt from "bcrypt";
import request from "supertest";

process.env.SESSION_SECRET = "test-session-secret-for-jest-only";

const users = [];
const donations = [];
const tasks = [];

const makeId = () => Math.random().toString(16).slice(2).padEnd(24, "0").slice(0, 24);

const wrap = (val) => {
  const q = {
    select: () => q,
    populate: () => q,
    sort: () => q,
    skip: () => q,
    limit: () => q,
    lean: () => q,
    then: (res, rej) => Promise.resolve(val).then(res, rej),
  };
  return q;
};

jest.unstable_mockModule("../model/User.js", () => ({
  USER_ROLES: ["Donor", "NGO", "Volunteer", "Admin"],
  default: {
    find: () => wrap([...users]),
    findOne: (f = {}) => wrap(users.find((u) => Object.entries(f).every(([k, v]) => u[k] === v)) || null),
    findById: (id) => wrap(users.find((u) => String(u._id) === String(id)) || null),
    countDocuments: async (f = {}) =>
      users.filter((u) => Object.entries(f).every(([k, v]) => u[k] === v)).length,
    create: async (doc) => {
      if (users.some((u) => u.email === doc.email)) {
        const err = new Error("Duplicate email");
        err.code = 11000;
        throw err;
      }
      const item = { _id: makeId(), createdAt: new Date(), ...doc };
      users.push(item);
      return item;
    },
    findByIdAndUpdate: (id, data) => {
      const i = users.findIndex((u) => String(u._id) === String(id));
      if (i === -1) return wrap(null);
      users[i] = { ...users[i], ...data };
      return wrap(users[i]);
    },
    findByIdAndDelete: (id) => {
      const i = users.findIndex((u) => String(u._id) === String(id));
      return wrap(i === -1 ? null : users.splice(i, 1)[0]);
    },
  },
}));

jest.unstable_mockModule("../model/Donation.js", () => ({
  DONATION_CATEGORIES: ["Cooked Meals", "Bakery & Bread", "Fresh Produce", "Packaged Dry Goods"],
  DONATION_STATUSES: [
    "Available",
    "Reserved",
    "Pickup Scheduled",
    "Picked Up",
    "Delivered",
    "Expired",
    "Cancelled",
  ],
  default: {
    find: (f = {}) =>
      wrap(donations.filter((d) => Object.entries(f).every(([k, v]) => d[k] === v))),
    findById: (id) => wrap(donations.find((d) => String(d._id) === String(id)) || null),
    countDocuments: async (f = {}) =>
      donations.filter((d) => Object.entries(f).every(([k, v]) => d[k] === v)).length,
    create: async (doc) => {
      const item = { _id: makeId(), createdAt: new Date(), ...doc };
      donations.push(item);
      return item;
    },
    findOneAndUpdate: (f, data) => {
      const i = donations.findIndex((d) =>
        Object.entries(f).every(([k, v]) => String(d[k]) === String(v))
      );
      if (i === -1) return wrap(null);
      donations[i] = { ...donations[i], ...data };
      return wrap(donations[i]);
    },
    findByIdAndUpdate: (id, data) => {
      const i = donations.findIndex((d) => String(d._id) === String(id));
      if (i === -1) return wrap(null);
      donations[i] = { ...donations[i], ...data };
      return wrap(donations[i]);
    },
    findByIdAndDelete: (id) => {
      const i = donations.findIndex((d) => String(d._id) === String(id));
      return wrap(i === -1 ? null : donations.splice(i, 1)[0]);
    },
  },
}));

jest.unstable_mockModule("../model/Task.js", () => ({
  TASK_STATUSES: ["Pending", "In Progress", "Completed"],
  default: {
    find: () => wrap([...tasks]),
    findById: (id) => wrap(tasks.find((t) => String(t._id) === String(id)) || null),
    countDocuments: async (f = {}) =>
      tasks.filter((t) => Object.entries(f).every(([k, v]) => t[k] === v)).length,
    create: async (doc) => {
      const item = { _id: makeId(), createdAt: new Date(), ...doc };
      tasks.push(item);
      return item;
    },
    findByIdAndUpdate: (id, data) => {
      const i = tasks.findIndex((t) => String(t._id) === String(id));
      if (i === -1) return wrap(null);
      tasks[i] = { ...tasks[i], ...data };
      return wrap(tasks[i]);
    },
    findByIdAndDelete: (id) => {
      const i = tasks.findIndex((t) => String(t._id) === String(id));
      return wrap(i === -1 ? null : tasks.splice(i, 1)[0]);
    },
  },
}));

const { default: app } = await import("../app.js");

describe("Hyperlocal Food Rescue API", () => {
  beforeEach(() => {
    users.length = 0;
    donations.length = 0;
    tasks.length = 0;
  });

  test("1. Auth prevents public Admin registration, validates tokens, and handles logout", async () => {
    const agent = request.agent(app);

    const reg = await agent.post("/api/auth/register").send({
      name: "Arjun",
      email: "arjun@example.com",
      password: "Password123",
      role: "Admin",
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.role).toBe("Donor");

    const dup = await request(app).post("/api/auth/register").send({
      name: "Dup",
      email: "arjun@example.com",
      password: "Password123",
    });
    expect(dup.status).toBe(409);

    const tampered = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "hfr_session=tampered.token");
    expect(tampered.status).toBe(401);

    await agent.post("/api/auth/logout");
    const afterLogout = await agent.get("/api/auth/me");
    expect(afterLogout.status).toBe(401);
  });

  test("2. Donations enforce ownership, atomic reservation, partial updates, and status rules", async () => {
    const donor = request.agent(app);
    await donor.post("/api/auth/register").send({
      name: "Donor One",
      email: "donor@example.com",
      password: "Password123",
      role: "Donor",
    });

    const otherDonor = request.agent(app);
    await otherDonor.post("/api/auth/register").send({
      name: "Donor Two",
      email: "donor2@example.com",
      password: "Password123",
      role: "Donor",
    });

    const ngo = request.agent(app);
    await ngo.post("/api/auth/register").send({
      name: "Hope NGO",
      email: "ngo@example.com",
      password: "Password123",
      role: "NGO",
    });

    const created = await donor.post("/api/donations").send({
      foodItem: "Fresh Apples",
      category: "Fresh Produce",
      quantityKg: 10,
      pickupAddress: "12 Market Rd",
    });
    expect(created.status).toBe(201);

    // Partial update by non-owner is forbidden
    const forbiddenEdit = await otherDonor.put(`/api/donations/${created.body._id}`).send({
      quantityKg: 20,
    });
    expect(forbiddenEdit.status).toBe(403);

    // Partial update by owner preserves omitted fields
    const partialEdit = await donor.put(`/api/donations/${created.body._id}`).send({
      quantityKg: 15,
    });
    expect(partialEdit.status).toBe(200);
    expect(partialEdit.body.foodItem).toBe("Fresh Apples");
    expect(partialEdit.body.quantityKg).toBe(15);

    // Invalid status transition is rejected
    const badStatus = await donor.put(`/api/donations/${created.body._id}`).send({
      status: "Delivered",
    });
    expect(badStatus.status).toBe(400);

    // Atomic NGO reserve + duplicate conflict
    const reserved = await ngo.post(`/api/donations/${created.body._id}/reserve`);
    expect(reserved.status).toBe(200);
    expect(reserved.body.status).toBe("Reserved");

    const dupReserve = await ngo.post(`/api/donations/${created.body._id}/reserve`);
    expect(dupReserve.status).toBe(409);
  });

  test("3. Users enforce Admin RBAC, privacy, and last-Admin deletion protection", async () => {
    const hash = await bcrypt.hash("AdminPass123", 10);
    const adminId = makeId();
    users.push({
      _id: adminId,
      name: "Admin",
      email: "admin@example.com",
      password: hash,
      role: "Admin",
    });

    const admin = request.agent(app);
    await admin.post("/api/auth/login").send({
      email: "admin@example.com",
      password: "AdminPass123",
    });

    // Cannot delete self / last Admin
    const selfDelete = await admin.delete(`/api/users/${adminId}`);
    expect(selfDelete.status).toBe(400);

    const created = await admin.post("/api/users").send({
      name: "Ravi",
      email: "ravi@example.com",
      password: "Password123",
      role: "Volunteer",
    });
    expect(created.status).toBe(201);

    const donor = request.agent(app);
    await donor.post("/api/auth/register").send({
      name: "Donor",
      email: "d@example.com",
      password: "Password123",
      role: "Donor",
    });

    const privateLookup = await donor.get(`/api/users/${created.body._id}`);
    expect(privateLookup.status).toBe(403);
  });

  test("4. Tasks, RescueAI contract, health, and API 404 behave consistently", async () => {
    const donor = request.agent(app);
    await donor.post("/api/auth/register").send({
      name: "Donor",
      email: "donor3@example.com",
      password: "Password123",
      role: "Donor",
    });

    const badFile = await donor
      .post("/api/tasks")
      .field("title", "Bad file")
      .attach("attachment", Buffer.from("txt"), { filename: "a.txt", contentType: "text/plain" });
    expect(badFile.status).toBe(400);

    const task = await donor.post("/api/tasks").send({
      title: "Pick up bread crates",
      pickupLocation: "Main Street",
    });
    expect(task.status).toBe(201);

    const completed = await donor.put(`/api/tasks/${task.body._id}`).send({ status: "Completed" });
    expect(completed.status).toBe(200);
    expect(completed.body.status).toBe("Completed");

    const improve = await donor.post("/api/ai/improve-donation").send({
      foodItem: "Sourdough Bread",
      quantityKg: 12,
    });
    expect(improve.status).toBe(200);
    expect(improve.body.suggestion.suggestedCategory).toBe("Bakery & Bread");
    expect(typeof improve.body.suggestion.suggestedDescription).toBe("string");
    expect(Array.isArray(improve.body.suggestion.missingDetails)).toBe(true);

    const chat = await donor.post("/api/ai/chat").send({ message: "How do I donate food?" });
    expect(chat.status).toBe(200);
    expect(chat.body.mode).toBe("fallback");

    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body.status).toBe("ok");

    const notFoundApi = await request(app).get("/api/does-not-exist");
    expect(notFoundApi.status).toBe(404);
  });
});
