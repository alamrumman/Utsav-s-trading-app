const express = require("express");
const { body, validationResult } = require("express-validator");
const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const { auth, instructorAuth, adminAuth } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all published courses with filtering and pagination
// @access  Public
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const {
      category,
      difficulty,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
      isFree,
      isFeatured,
    } = req.query;

    // Build filter object
    const filter = { isPublished: true };

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (isFree !== undefined) filter.isFree = isFree === "true";
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === "true";

    // Search functionality
    if (search) {
      filter.$text = { $search: search };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    const courses = await Course.find(filter)
      .populate("instructor", "firstName lastName username avatar")
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Course.countDocuments(filter);

    res.json({
      courses,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET /api/courses/:id
// @desc    Get single course by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "firstName lastName username avatar bio")
      .populate("lessons", "title order type estimatedTime isPublished")
      .populate("prerequisites", "title thumbnail")
      .populate("quiz", "title questions timeLimit");

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Only show published lessons to non-instructors
    if (course.instructor._id.toString() !== req.userId) {
      course.lessons = course.lessons.filter((lesson) => lesson.isPublished);
    }

    res.json({ course });
  } catch (error) {
    console.error("Get course error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private/Instructor
router.post(
  "/",
  auth,
  instructorAuth,
  [
    body("title")
      .notEmpty()
      .trim()
      .isLength({ max: 100 })
      .withMessage("Title is required and must be less than 100 characters"),
    body("description")
      .notEmpty()
      .isLength({ max: 1000 })
      .withMessage(
        "Description is required and must be less than 1000 characters"
      ),
    body("shortDescription")
      .notEmpty()
      .isLength({ max: 200 })
      .withMessage(
        "Short description is required and must be less than 200 characters"
      ),
    body("category")
      .isIn([
        "basics",
        "technical-analysis",
        "fundamental-analysis",
        "risk-management",
        "trading-psychology",
        "advanced-strategies",
      ])
      .withMessage("Invalid category"),
    body("difficulty")
      .isIn(["beginner", "intermediate", "advanced"])
      .withMessage("Invalid difficulty level"),
    body("duration")
      .isNumeric()
      .isInt({ min: 1 })
      .withMessage("Duration must be a positive integer"),
    body("price")
      .isNumeric()
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number"),
    body("thumbnail").notEmpty().withMessage("Thumbnail is required"),
    body("learningObjectives")
      .isArray({ min: 1 })
      .withMessage("At least one learning objective is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const courseData = {
        ...req.body,
        instructor: req.userId,
      };

      const course = new Course(courseData);
      await course.save();

      const populatedCourse = await Course.findById(course._id).populate(
        "instructor",
        "firstName lastName username avatar"
      );

      res.status(201).json({
        message: "Course created successfully",
        course: populatedCourse,
      });
    } catch (error) {
      console.error("Create course error:", error);
      res.status(500).json({ message: "Server error during course creation" });
    }
  }
);

// @route   PUT /api/courses/:id
// @desc    Update a course
// @access  Private/Instructor
router.put(
  "/:id",
  auth,
  instructorAuth,
  [
    body("title")
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage("Title must be less than 100 characters"),
    body("description")
      .optional()
      .isLength({ max: 1000 })
      .withMessage("Description must be less than 1000 characters"),
    body("shortDescription")
      .optional()
      .isLength({ max: 200 })
      .withMessage("Short description must be less than 200 characters"),
    body("category")
      .optional()
      .isIn([
        "basics",
        "technical-analysis",
        "fundamental-analysis",
        "risk-management",
        "trading-psychology",
        "advanced-strategies",
      ])
      .withMessage("Invalid category"),
    body("difficulty")
      .optional()
      .isIn(["beginner", "intermediate", "advanced"])
      .withMessage("Invalid difficulty level"),
    body("duration")
      .optional()
      .isNumeric()
      .isInt({ min: 1 })
      .withMessage("Duration must be a positive integer"),
    body("price")
      .optional()
      .isNumeric()
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const course = await Course.findById(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      // Check if user is the instructor or admin
      if (
        course.instructor.toString() !== req.userId &&
        req.user.role !== "admin"
      ) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updatedCourse = await Course.findByIdAndUpdate(
        req.params.id,
        { ...req.body, lastUpdated: new Date() },
        { new: true, runValidators: true }
      ).populate("instructor", "firstName lastName username avatar");

      res.json({
        message: "Course updated successfully",
        course: updatedCourse,
      });
    } catch (error) {
      console.error("Update course error:", error);
      res.status(500).json({ message: "Server error during course update" });
    }
  }
);

// @route   DELETE /api/courses/:id
// @desc    Delete a course
// @access  Private/Instructor
router.delete("/:id", auth, instructorAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Check if user is the instructor or admin
    if (
      course.instructor.toString() !== req.userId &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Delete course error:", error);
    res.status(500).json({ message: "Server error during course deletion" });
  }
});

// @route   GET /api/courses/instructor/my-courses
// @desc    Get instructor's courses
// @access  Private/Instructor
router.get("/instructor/my-courses", auth, instructorAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const courses = await Course.find({ instructor: req.userId })
      .populate("lessons", "title order type estimatedTime isPublished")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Course.countDocuments({ instructor: req.userId });

    res.json({
      courses,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("Get instructor courses error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/courses/:id/publish
// @desc    Publish/unpublish a course
// @access  Private/Instructor
router.put("/:id/publish", auth, instructorAuth, async (req, res) => {
  try {
    const { isPublished } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Check if user is the instructor or admin
    if (
      course.instructor.toString() !== req.userId &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    course.isPublished = isPublished;
    await course.save();

    res.json({
      message: `Course ${
        isPublished ? "published" : "unpublished"
      } successfully`,
      course,
    });
  } catch (error) {
    console.error("Publish course error:", error);
    res
      .status(500)
      .json({ message: "Server error during course publish/unpublish" });
  }
});

module.exports = router;
