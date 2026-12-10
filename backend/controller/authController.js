import bcrypt from "bcrypt";
import User from "../model/User.js";
import { setSessionCookie, clearSessionCookie } from "../middleware/auth.js";

const SELF_REGISTER_ROLES = ["Donor", "NGO", "Volunteer"];

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  organizationName: user.organizationName || "",
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, organizationName } = req.body;
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      name.trim().length < 2 ||
      password.length < 6
    ) {
      return res.status(400).json({
        message: "Valid name, email, and password (min 6 chars) are required",
        success: false,
      });
    }

    const assignedRole = SELF_REGISTER_ROLES.includes(role) ? role : "Donor";
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: assignedRole,
      organizationName: typeof organizationName === "string" ? organizationName.trim() : "",
    });

    setSessionCookie(res, user);
    res.status(201).json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required", success: false });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password", success: false });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password", success: false });
    }

    setSessionCookie(res, user);
    res.status(200).json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  clearSessionCookie(res);
  res.status(200).json({ success: true, message: "Logged out" });
};

export const getMe = (req, res) => {
  res.status(200).json({ success: true, user: sanitizeUser(req.user) });
};
