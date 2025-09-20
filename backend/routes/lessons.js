const express = require('express');
const { body, validationResult } = require('express-validator');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const { auth, instructorAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/lessons/course/:courseId
// @desc    Get all lessons for a course
// @access  Public
router.get('/course/:courseId', async (req, res) => {
  try {
    const lessons = await Lesson.find({ 
      course: req.params.courseId,
      isPublished: true 
    })
    .sort({ order: 1 })
    .select('title description order type estimatedTime difficulty isFree');

    res.json({ lessons });
  } catch (error) {
    console.error('Get course lessons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/lessons/:id
// @desc    Get single lesson by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id)
      .populate('course', 'title instructor')
      .populate('prerequisites', 'title order');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if lesson is published or user is instructor
    if (!lesson.isPublished && lesson.course.instructor.toString() !== req.userId) {
      return res.status(403).json({ message: 'Lesson not available' });
    }

    res.json({ lesson });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/lessons
// @desc    Create a new lesson
// @access  Private/Instructor
router.post('/', auth, instructorAuth, [
  body('title')
    .notEmpty()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title is required and must be less than 100 characters'),
  body('description')
    .notEmpty()
    .isLength({ max: 500 })
    .withMessage('Description is required and must be less than 500 characters'),
  body('course')
    .isMongoId()
    .withMessage('Valid course ID is required'),
  body('order')
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Order must be a positive integer'),
  body('type')
    .isIn(['video', 'text', 'interactive', 'quiz', 'assignment'])
    .withMessage('Invalid lesson type'),
  body('estimatedTime')
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Estimated time must be a positive integer'),
  body('difficulty')
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty level'),
  body('learningObjectives')
    .isArray({ min: 1 })
    .withMessage('At least one learning objective is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if course exists and user is the instructor
    const course = await Course.findById(req.body.course);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const lesson = new Lesson(req.body);
    await lesson.save();

    // Add lesson to course
    course.lessons.push(lesson._id);
    await course.save();

    const populatedLesson = await Lesson.findById(lesson._id)
      .populate('course', 'title instructor');

    res.status(201).json({
      message: 'Lesson created successfully',
      lesson: populatedLesson
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ message: 'Server error during lesson creation' });
  }
});

// @route   PUT /api/lessons/:id
// @desc    Update a lesson
// @access  Private/Instructor
router.put('/:id', auth, instructorAuth, [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title must be less than 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('order')
    .optional()
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Order must be a positive integer'),
  body('type')
    .optional()
    .isIn(['video', 'text', 'interactive', 'quiz', 'assignment'])
    .withMessage('Invalid lesson type'),
  body('estimatedTime')
    .optional()
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Estimated time must be a positive integer'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty level')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const lesson = await Lesson.findById(req.params.id)
      .populate('course', 'instructor');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user is the instructor
    if (lesson.course.instructor.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('course', 'title instructor');

    res.json({
      message: 'Lesson updated successfully',
      lesson: updatedLesson
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ message: 'Server error during lesson update' });
  }
});

// @route   DELETE /api/lessons/:id
// @desc    Delete a lesson
// @access  Private/Instructor
router.delete('/:id', auth, instructorAuth, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id)
      .populate('course', 'instructor');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user is the instructor
    if (lesson.course.instructor.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Remove lesson from course
    await Course.findByIdAndUpdate(
      lesson.course._id,
      { $pull: { lessons: lesson._id } }
    );

    await Lesson.findByIdAndDelete(req.params.id);

    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ message: 'Server error during lesson deletion' });
  }
});

// @route   PUT /api/lessons/:id/publish
// @desc    Publish/unpublish a lesson
// @access  Private/Instructor
router.put('/:id/publish', auth, instructorAuth, async (req, res) => {
  try {
    const { isPublished } = req.body;
    const lesson = await Lesson.findById(req.params.id)
      .populate('course', 'instructor');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check if user is the instructor
    if (lesson.course.instructor.toString() !== req.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    lesson.isPublished = isPublished;
    await lesson.save();

    res.json({
      message: `Lesson ${isPublished ? 'published' : 'unpublished'} successfully`,
      lesson
    });
  } catch (error) {
    console.error('Publish lesson error:', error);
    res.status(500).json({ message: 'Server error during lesson publish/unpublish' });
  }
});

// @route   GET /api/lessons/:id/next
// @desc    Get next lesson in course
// @access  Public
router.get('/:id/next', async (req, res) => {
  try {
    const currentLesson = await Lesson.findById(req.params.id);
    if (!currentLesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    const nextLesson = await Lesson.findOne({
      course: currentLesson.course,
      order: { $gt: currentLesson.order },
      isPublished: true
    }).sort({ order: 1 });

    res.json({ nextLesson });
  } catch (error) {
    console.error('Get next lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/lessons/:id/previous
// @desc    Get previous lesson in course
// @access  Public
router.get('/:id/previous', async (req, res) => {
  try {
    const currentLesson = await Lesson.findById(req.params.id);
    if (!currentLesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    const previousLesson = await Lesson.findOne({
      course: currentLesson.course,
      order: { $lt: currentLesson.order },
      isPublished: true
    }).sort({ order: -1 });

    res.json({ previousLesson });
  } catch (error) {
    console.error('Get previous lesson error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
