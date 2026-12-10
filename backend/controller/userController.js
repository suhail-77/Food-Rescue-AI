import bcrypt from "bcrypt";
import User, { USER_ROLES } from "../model/User.js";

export const getUsers = async (req, res, next) => {
  try {
    const projection = req.user.role === "Admin" ? "-password" : "name role organizationName";
    const users = await User.find().select(projection).sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, organizationName } = req.body;
    if (!name || !email || !password || String(password).length < 6) {
      return res.status(400).json({
        message: "name, email, and password (min 6 chars) are required",
        success: false,
      });
    }
    const validRole = USER_ROLES.includes(role) ? role : "Donor";
    const hashedPassword = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashedPassword,
      role: validRole,
      organizationName: typeof organizationName === "string" ? organizationName.trim() : "",
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationName: user.organizationName,
      createdAt: user.createdAt,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const isSelf = String(req.params.id) === String(req.user._id);
    if (req.user.role !== "Admin" && !isSelf) {
      return res.status(403).json({ message: "Not authorized to view this user", success: false });
    }
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found", success: false });
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) {
      updates.name = req.body.name.trim();
    }
    if (typeof req.body.email === "string" && req.body.email.trim()) {
      updates.email = req.body.email.trim().toLowerCase();
    }
    if (typeof req.body.organizationName === "string") {
      updates.organizationName = req.body.organizationName.trim();
    }
    if (typeof req.body.password === "string" && req.body.password.length >= 6) {
      updates.password = await bcrypt.hash(req.body.password, 10);
    }
    if (req.body.role !== undefined) {
      if (req.user.role !== "Admin") {
        return res.status(403).json({ message: "Only Admin can modify user roles", success: false });
      }
      if (!USER_ROLES.includes(req.body.role)) {
        return res.status(400).json({ message: "Invalid role", success: false });
      }
      updates.role = req.body.role;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) return res.status(404).json({ message: "User not found", success: false });
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        message: "You cannot delete your own active Admin account",
        success: false,
      });
    }

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: "User not found", success: false });

    if (target.role === "Admin") {
      const adminCount = await User.countDocuments({ role: "Admin" });
      if (adminCount <= 1) {
        return res.status(400).json({
          message: "Cannot delete the last remaining Admin account",
          success: false,
        });
      }
    }

    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Deleted successfully", success: true });
  } catch (err) {
    next(err);
  }
};
