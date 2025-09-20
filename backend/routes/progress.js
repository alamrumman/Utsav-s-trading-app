const express = require('express');
const { body, validationResult } = require('express-validator');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/progress
// @desc    Get user's learning progress
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.userId })
      .populate('course', 'title thumbnail category difficulty duration')
      .populate('lesson', 'title order type')
      .populate('quizAttempts.quiz', 'title category')
      .sort({ updatedAt: -1 });

    res.json({ progress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/progress/course/:courseId
// @desc    Get user's progress for a specific course
// @access  Private
router.get('/course/:courseId', auth, async (req, res) => {
  try {
    const progress = await Progress.findOne({
      user: req.userId,
      course: req.params.courseId
    })
    .populate('course', 'title thumbnail category difficulty duration lessons')
    .populate('lesson', 'title order type estimatedTime')
    .populate('quizAttempts.quiz', 'title category timeLimit maxAttempts')
    .populate('notes.lesson', 'title order')
    .populate('bookmarks.lesson', 'title order');

    if (!progress) {
      return res.status(404).json({ message: 'No progress found for this course' });
    }

    res.json({ progress });
  } catch (error) {
    console.error('Get course progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/progress/start-course
// @desc    Start a new course
// @access  Private
router.post('/start-course', auth, [
  body('courseId')
    .isMongoId()
    .withMessage('Valid course ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { courseId } = req.body;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user already has progress for this course
    const existingProgress = await Progress.findOne({
      user: req.userId,
      course: courseId
    });

    if (existingProgress) {
      return res.status(400).json({ message: 'Course already started' });
    }

    // Get first lesson
    const firstLesson = await Lesson.findOne({
      course: courseId,
      isPublished: true
    }).sort({ order: 1 });

    // Create new progress
    const progress = new Progress({
      user: req.userId,
      course: courseId,
      lesson: firstLesson?._id,
      status: 'in-progress'
    });

    await progress.save();

    // Update user's current course
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.userId, {
      'learningProgress.currentCourse': courseId,
      'learningProgress.currentLesson': firstLesson?._id
    });

    const populatedProgress = await Progress.findById(progress._id)
      .populate('course', 'title thumbnail category difficulty')
      .populate('lesson', 'title order type');

    res.status(201).json({
      message: 'Course started successfully',
      progress: populatedProgress
    });
  } catch (error) {
    console.error('Start course error:', error);
    res.status(500).json({ message: 'Server error during course start' });
  }
});

// @route   PUT /api/progress/lesson/:lessonId
// @desc    Update lesson progress
// @access  Private
router.put('/lesson/:lessonId', auth, [
  body('status')
    .isIn(['in-progress', 'completed'])
    .withMessage('Status must be either in-progress or completed'),
  body('timeSpent')
    .optional()
    .isNumeric()
    .isInt({ min: 0 })
    .withMessage('Time spent must be a non-negative integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, timeSpent = 0 } = req.body;
    const lessonId = req.params.lessonId;

    // Get lesson and course info
    const lesson = await Lesson.findById(lessonId)
      .populate('course', 'instructor');
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Find or create progress for this course
    let progress = await Progress.findOne({
      user: req.userId,
      course: lesson.course._id
    });

    if (!progress) {
      progress = new Progress({
        user: req.userId,
        course: lesson.course._id,
        lesson: lessonId,
        status: 'in-progress'
      });
    } else {
      progress.lesson = lessonId;
      progress.status = status;
      progress.timeSpent += timeSpent;
      progress.lastAccessed = new Date();
      
      if (status === 'completed') {
        progress.completedAt = new Date();
      }
    }

    await progress.save();

    // Update user's current lesson
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.userId, {
      'learningProgress.currentLesson': lessonId
    });

    // If lesson is completed, get next lesson
    let nextLesson = null;
    if (status === 'completed') {
      nextLesson = await Lesson.findOne({
        course: lesson.course._id,
        order: { $gt: lesson.order },
        isPublished: true
      }).sort({ order: 1 });
    }

    res.json({
      message: 'Lesson progress updated successfully',
      progress,
      nextLesson
    });
  } catch (error) {
    console.error('Update lesson progress error:', error);
    res.status(500).json({ message: 'Server error during progress update' });
  }
});

// @route   POST /api/progress/note
// @desc    Add a note to a lesson
// @access  Private
router.post('/note', auth, [
  body('lessonId')
    .isMongoId()
    .withMessage('Valid lesson ID is required'),
  body('content')
    .notEmpty()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Note content is required and must be less than 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { lessonId, content } = req.body;

    // Get lesson to find course
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Find or create progress
    let progress = await Progress.findOne({
      user: req.userId,
      course: lesson.course
    });

    if (!progress) {
      progress = new Progress({
        user: req.userId,
        course: lesson.course
      });
    }

    await progress.addNote(lessonId, content);

    res.json({
      message: 'Note added successfully',
      progress
    });
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ message: 'Server error during note addition' });
  }
});

// @route   POST /api/progress/bookmark
// @desc    Add a bookmark to a lesson
// @access  Private
router.post('/bookmark', auth, [
  body('lessonId')
    .isMongoId()
    .withMessage('Valid lesson ID is required'),
  body('timestamp')
    .optional()
    .isNumeric()
    .isInt({ min: 0 })
    .withMessage('Timestamp must be a non-negative integer'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Bookmark note must be less than 200 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { lessonId, timestamp = 0, note = '' } = req.body;

    // Get lesson to find course
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Find or create progress
    let progress = await Progress.findOne({
      user: req.userId,
      course: lesson.course
    });

    if (!progress) {
      progress = new Progress({
        user: req.userId,
        course: lesson.course
      });
    }

    await progress.addBookmark(lessonId, timestamp, note);

    res.json({
      message: 'Bookmark added successfully',
      progress
    });
  } catch (error) {
    console.error('Add bookmark error:', error);
    res.status(500).json({ message: 'Server error during bookmark addition' });
  }
});

// @route   GET /api/progress/stats
// @desc    Get user's learning statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.userId })
      .populate('course', 'title category difficulty duration')
      .populate('quizAttempts.quiz', 'title category');

    const stats = {
      totalCoursesStarted: progress.length,
      totalTimeSpent: progress.reduce((total, p) => total + p.timeSpent, 0),
      completedCourses: progress.filter(p => p.status === 'completed').length,
      totalQuizAttempts: progress.reduce((total, p) => total + p.quizAttempts.length, 0),
      passedQuizzes: progress.reduce((total, p) => 
        total + p.quizAttempts.filter(attempt => attempt.passed).length, 0
      ),
      totalNotes: progress.reduce((total, p) => total + p.notes.length, 0),
      totalBookmarks: progress.reduce((total, p) => total + p.bookmarks.length, 0),
      categoryProgress: {},
      difficultyProgress: {}
    };

    // Calculate progress by category and difficulty
    progress.forEach(p => {
      const category = p.course.category;
      const difficulty = p.course.difficulty;
      
      if (!stats.categoryProgress[category]) {
        stats.categoryProgress[category] = { started: 0, completed: 0 };
      }
      if (!stats.difficultyProgress[difficulty]) {
        stats.difficultyProgress[difficulty] = { started: 0, completed: 0 };
      }
      
      stats.categoryProgress[category].started++;
      stats.difficultyProgress[difficulty].started++;
      
      if (p.status === 'completed') {
        stats.categoryProgress[category].completed++;
        stats.difficultyProgress[difficulty].completed++;
      }
    });

    res.json({ stats });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
