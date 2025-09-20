const express = require('express');
const { body, validationResult } = require('express-validator');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/quiz/:id
// @desc    Get quiz by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('course', 'title')
      .populate('lesson', 'title');

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Only show published quizzes to non-instructors
    if (!quiz.isPublished && req.user?.role !== 'instructor' && req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Quiz not available' });
    }

    res.json({ quiz });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/quiz
// @desc    Create a new quiz
// @access  Private/Instructor
router.post('/', auth, [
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
  body('questions')
    .isArray({ min: 1 })
    .withMessage('At least one question is required'),
  body('timeLimit')
    .optional()
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Time limit must be a positive integer'),
  body('passingScore')
    .optional()
    .isNumeric()
    .isInt({ min: 0, max: 100 })
    .withMessage('Passing score must be between 0 and 100'),
  body('category')
    .isIn(['practice', 'assessment', 'final-exam'])
    .withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is instructor or admin
    if (!['instructor', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Instructor privileges required.' });
    }

    const quiz = new Quiz(req.body);
    await quiz.save();

    res.status(201).json({
      message: 'Quiz created successfully',
      quiz
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ message: 'Server error during quiz creation' });
  }
});

// @route   PUT /api/quiz/:id
// @desc    Update a quiz
// @access  Private/Instructor
router.put('/:id', auth, [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title must be less than 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('questions')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one question is required'),
  body('timeLimit')
    .optional()
    .isNumeric()
    .isInt({ min: 1 })
    .withMessage('Time limit must be a positive integer'),
  body('passingScore')
    .optional()
    .isNumeric()
    .isInt({ min: 0, max: 100 })
    .withMessage('Passing score must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is instructor or admin
    if (!['instructor', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Instructor privileges required.' });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Quiz updated successfully',
      quiz: updatedQuiz
    });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({ message: 'Server error during quiz update' });
  }
});

// @route   DELETE /api/quiz/:id
// @desc    Delete a quiz
// @access  Private/Instructor
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is instructor or admin
    if (!['instructor', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Instructor privileges required.' });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    await Quiz.findByIdAndDelete(req.params.id);

    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ message: 'Server error during quiz deletion' });
  }
});

// @route   POST /api/quiz/:id/submit
// @desc    Submit quiz answers
// @access  Private
router.post('/:id/submit', auth, [
  body('answers')
    .isArray()
    .withMessage('Answers must be an array'),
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

    const { answers, timeSpent = 0 } = req.body;

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (!quiz.isPublished) {
      return res.status(403).json({ message: 'Quiz not available' });
    }

    // Check if user has exceeded max attempts
    const existingProgress = await Progress.findOne({
      user: req.userId,
      course: quiz.course
    });

    const userQuizAttempts = existingProgress?.quizAttempts.filter(
      attempt => attempt.quiz.toString() === quiz._id.toString()
    ) || [];

    if (userQuizAttempts.length >= quiz.maxAttempts) {
      return res.status(400).json({ 
        message: `Maximum attempts (${quiz.maxAttempts}) exceeded for this quiz` 
      });
    }

    // Grade the quiz
    const result = quiz.gradeQuiz(answers);

    // Save progress
    if (existingProgress) {
      await existingProgress.addQuizAttempt(
        quiz._id,
        answers,
        result.score,
        result.totalPoints,
        timeSpent
      );
    } else {
      const newProgress = new Progress({
        user: req.userId,
        course: quiz.course,
        quizAttempts: [{
          quiz: quiz._id,
          score: result.score,
          totalPoints: result.totalPoints,
          percentage: result.percentage,
          passed: result.passed,
          answers,
          timeSpent
        }]
      });
      await newProgress.save();
    }

    res.json({
      message: 'Quiz submitted successfully',
      result: {
        score: result.score,
        totalPoints: result.totalPoints,
        percentage: result.percentage,
        passed: result.passed,
        attemptsUsed: userQuizAttempts.length + 1,
        maxAttempts: quiz.maxAttempts
      },
      detailedResults: result.results
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Server error during quiz submission' });
  }
});

// @route   GET /api/quiz/:id/attempts
// @desc    Get user's quiz attempts
// @access  Private
router.get('/:id/attempts', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const progress = await Progress.findOne({
      user: req.userId,
      course: quiz.course
    });

    if (!progress) {
      return res.json({ attempts: [] });
    }

    const attempts = progress.quizAttempts.filter(
      attempt => attempt.quiz.toString() === quiz._id.toString()
    );

    res.json({ attempts });
  } catch (error) {
    console.error('Get quiz attempts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/quiz/:id/publish
// @desc    Publish/unpublish a quiz
// @access  Private/Instructor
router.put('/:id/publish', auth, async (req, res) => {
  try {
    // Check if user is instructor or admin
    if (!['instructor', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Instructor privileges required.' });
    }

    const { isPublished } = req.body;
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    quiz.isPublished = isPublished;
    await quiz.save();

    res.json({
      message: `Quiz ${isPublished ? 'published' : 'unpublished'} successfully`,
      quiz
    });
  } catch (error) {
    console.error('Publish quiz error:', error);
    res.status(500).json({ message: 'Server error during quiz publish/unpublish' });
  }
});

module.exports = router;
