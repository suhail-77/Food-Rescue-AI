import Donation, { DONATION_CATEGORIES } from "../model/Donation.js";
import Task from "../model/Task.js";
import User from "../model/User.js";

export const getControlledPlatformContext = async (user, message = "") => {
  const lower = message.toLowerCase();
  const [totalDonations, availableDonations, reservedDonations, completedPickups] =
    await Promise.all([
      Donation.countDocuments(),
      Donation.countDocuments({ status: "Available" }),
      Donation.countDocuments({ status: "Reserved" }),
      Task.countDocuments({ status: "Completed" }),
    ]);

  const context = {
    supportedCategories: DONATION_CATEGORIES,
    stats: {
      totalDonations,
      availableDonations,
      reservedDonations,
      completedPickups,
    },
  };

  if (
    lower.includes("available") ||
    lower.includes("donation") ||
    lower.includes("cooked") ||
    lower.includes("bakery") ||
    lower.includes("produce") ||
    lower.includes("show")
  ) {
    const filter = { status: "Available" };
    for (const cat of DONATION_CATEGORIES) {
      if (lower.includes(cat.split(" ")[0].toLowerCase())) {
        filter.category = cat;
        break;
      }
    }
    const matching = await Donation.find(filter)
      .select("foodItem category quantityKg status createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    context.matchingAvailableDonations = matching;
  }

  if (user?.role === "Admin") {
    const [totalUsers, totalNGOs, totalVolunteers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "NGO" }),
      User.countDocuments({ role: "Volunteer" }),
    ]);
    context.adminSummary = { totalUsers, totalNGOs, totalVolunteers };
  }

  return context;
};
