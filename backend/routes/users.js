const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const { auth, adminAuth } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get("/profile", auth.auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate("learningProgress.currentCourse", "title thumbnail")
      .populate("learningProgress.currentLesson", "title order")
      .select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put(
  "/profile",
  auth.auth,
  [
    body("firstName")
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage("First name must be between 1 and 50 characters"),
    body("lastName")
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage("Last name must be between 1 and 50 characters"),
    body("username")
      .optional()
      .isLength({ min: 3, max: 30 })
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage(
        "Username can only contain letters, numbers, and underscores"
      ),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { firstName, lastName, username, preferences, avatar } = req.body;
      const updateData = {};

      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (username) updateData.username = username;
      if (preferences) updateData.preferences = preferences;
      if (avatar) updateData.avatar = avatar;

      const user = await User.findByIdAndUpdate(req.userId, updateData, {
        new: true,
        runValidators: true,
      }).select("-password");

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        message: "Profile updated successfully",
        user,
      });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ message: "Server error during profile update" });
    }
  }
);

// @route   GET /api/users/learning-progress
// @desc    Get user learning progress
// @access  Private
router.get("/learning-progress", auth.auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate(
        "learningProgress.completedCourses.courseId",
        "title thumbnail category difficulty"
      )
      .populate("learningProgress.currentCourse", "title thumbnail")
      .populate("learningProgress.currentLesson", "title order")
      .select("learningProgress preferences");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      progress: user.learningProgress,
      preferences: user.preferences,
    });
  } catch (error) {
    console.error("Get learning progress error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/users/learning-progress
// @desc    Update user learning progress
// @access  Private
router.put(
  "/learning-progress",
  auth.auth,
  [
    body("currentCourse")
      .optional()
      .isMongoId()
      .withMessage("Invalid course ID"),
    body("currentLesson")
      .optional()
      .isMongoId()
      .withMessage("Invalid lesson ID"),
    body("preferences.difficulty")
      .optional()
      .isIn(["beginner", "intermediate", "advanced"])
      .withMessage("Invalid difficulty level"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { currentCourse, currentLesson, preferences } = req.body;
      const updateData = {};

      if (currentCourse) {
        updateData["learningProgress.currentCourse"] = currentCourse;
      }
      if (currentLesson) {
        updateData["learningProgress.currentLesson"] = currentLesson;
      }
      if (preferences) {
        updateData.preferences = preferences;
      }

      const user = await User.findByIdAndUpdate(req.userId, updateData, {
        new: true,
        runValidators: true,
      }).select("-password");

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        message: "Learning progress updated successfully",
        user,
      });
    } catch (error) {
      console.error("Update learning progress error:", error);
      res.status(500).json({ message: "Server error during progress update" });
    }
  }
);

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get("/", auth.auth, adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.json({
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/users/:id/role
// @desc    Update user role (Admin only)
// @access  Private/Admin
router.put(
  "/:id/role",
  auth.auth,
  adminAuth,
  [
    body("role")
      .isIn(["student", "instructor", "admin"])
      .withMessage("Invalid role"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { role } = req.body;
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { role },
        { new: true, runValidators: true }
      ).select("-password");

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        message: "User role updated successfully",
        user,
      });
    } catch (error) {
      console.error("Update user role error:", error);
      res.status(500).json({ message: "Server error during role update" });
    }
  }
);

module.exports = router;
