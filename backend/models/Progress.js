const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  lesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed'],
    default: 'not-started'
  },
  completedAt: Date,
  timeSpent: {
    type: Number, // in minutes
    default: 0
  },
  lastAccessed: {
    type: Date,
    default: Date.now
  },
  quizAttempts: [{
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    score: Number,
    totalPoints: Number,
    percentage: Number,
    passed: Boolean,
    answers: [mongoose.Schema.Types.Mixed],
    attemptedAt: {
      type: Date,
      default: Date.now
    },
    timeSpent: Number // in minutes
  }],
  notes: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  bookmarks: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    timestamp: Number, // for video lessons
    note: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Compound index for efficient queries
progressSchema.index({ user: 1, course: 1 });
progressSchema.index({ user: 1, lesson: 1 });

// Virtual for completion percentage
progressSchema.virtual('completionPercentage').get(function() {
  if (!this.course || !this.course.lessons) return 0;
  return Math.round((this.completedLessons ? this.completedLessons.length : 0) / this.course.lessons.length * 100);
});

// Method to update progress
progressSchema.methods.updateProgress = function(lessonId, status, timeSpent = 0) {
  this.lesson = lessonId;
  this.status = status;
  this.timeSpent += timeSpent;
  this.lastAccessed = new Date();
  
  if (status === 'completed') {
    this.completedAt = new Date();
  }
  
  return this.save();
};

// Method to add quiz attempt
progressSchema.methods.addQuizAttempt = function(quizId, answers, score, totalPoints, timeSpent) {
  const percentage = Math.round((score / totalPoints) * 100);
  const quiz = this.quizAttempts.find(attempt => attempt.quiz.toString() === quizId.toString());
  
  if (quiz) {
    quiz.score = score;
    quiz.totalPoints = totalPoints;
    quiz.percentage = percentage;
    quiz.passed = percentage >= 70; // Assuming 70% passing score
    quiz.answers = answers;
    quiz.attemptedAt = new Date();
    quiz.timeSpent = timeSpent;
  } else {
    this.quizAttempts.push({
      quiz: quizId,
      score,
      totalPoints,
      percentage,
      passed: percentage >= 70,
      answers,
      timeSpent
    });
  }
  
  return this.save();
};

// Method to add note
progressSchema.methods.addNote = function(lessonId, content) {
  this.notes.push({
    lesson: lessonId,
    content
  });
  return this.save();
};

// Method to add bookmark
progressSchema.methods.addBookmark = function(lessonId, timestamp, note) {
  this.bookmarks.push({
    lesson: lessonId,
    timestamp,
    note
  });
  return this.save();
};

module.exports = mongoose.model('Progress', progressSchema);
