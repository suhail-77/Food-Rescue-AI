import Donation from "../model/Donation.js";
import User from "../model/User.js";
import Task from "../model/Task.js";

export const getStats = async (req, res, next) => {
  try {
    const [
      totalDonations,
      availableDonations,
      reservedDonations,
      deliveredDonations,
      totalUsers,
      totalNGOs,
      totalVolunteers,
      pendingTasks,
      completedPickups,
      kgAgg,
    ] = await Promise.all([
      Donation.countDocuments(),
      Donation.countDocuments({ status: "Available" }),
      Donation.countDocuments({ status: "Reserved" }),
      Donation.countDocuments({ status: "Delivered" }),
      User.countDocuments(),
      User.countDocuments({ role: "NGO" }),
      User.countDocuments({ role: "Volunteer" }),
      Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "Completed" }),
      Donation.aggregate([
        { $match: { status: { $in: ["Picked Up", "Delivered"] } } },
        { $group: { _id: null, totalKg: { $sum: "$quantityKg" } } },
      ]),
    ]);

    const totalFoodRescuedKg = kgAgg[0]?.totalKg || 0;
    const completionRate =
      totalDonations > 0
        ? Math.round((deliveredDonations / totalDonations) * 100)
        : 0;

    res.status(200).json({
      totalDonations,
      totalUsers,
      totalNGOs,
      totalVolunteers,
      availableDonations,
      reservedDonations,
      pendingTasks,
      completedPickups,
      totalFoodRescuedKg,
      completionRate,
    });
  } catch (err) {
    next(err);
  }
};
