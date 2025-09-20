const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    maxlength: 500
  },
  type: {
    type: String,
    required: true,
    enum: ['multiple-choice', 'true-false', 'fill-in-blank', 'essay']
  },
  options: [{
    text: String,
    isCorrect: Boolean
  }],
  correctAnswer: String, // For fill-in-blank and essay
  explanation: {
    type: String,
    required: true,
    maxlength: 1000
  },
  points: {
    type: Number,
    default: 1,
    min: 1
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard']
  },
  tags: [{
    type: String,
    trim: true
  }]
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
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
  questions: [questionSchema],
  timeLimit: {
    type: Number, // in minutes
    default: 30
  },
  passingScore: {
    type: Number,
    default: 70, // percentage
    min: 0,
    max: 100
  },
  maxAttempts: {
    type: Number,
    default: 3,
    min: 1
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  instructions: {
    type: String,
    maxlength: 1000
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: true,
    enum: ['practice', 'assessment', 'final-exam']
  }
}, {
  timestamps: true
});

// Calculate total points before saving
quizSchema.pre('save', function(next) {
  this.totalPoints = this.questions.reduce((total, question) => total + question.points, 0);
  next();
});

// Virtual for question count
quizSchema.virtual('questionCount').get(function() {
  return this.questions.length;
});

// Method to grade quiz
quizSchema.methods.gradeQuiz = function(answers) {
  let score = 0;
  let totalPoints = 0;
  const results = [];

  this.questions.forEach((question, index) => {
    totalPoints += question.points;
    const userAnswer = answers[index];
    let isCorrect = false;

    switch (question.type) {
      case 'multiple-choice':
        const selectedOption = question.options[userAnswer];
        isCorrect = selectedOption && selectedOption.isCorrect;
        break;
      case 'true-false':
        isCorrect = userAnswer === question.correctAnswer;
        break;
      case 'fill-in-blank':
        isCorrect = userAnswer && userAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
        break;
      case 'essay':
        // For essay questions, manual grading might be required
        isCorrect = userAnswer && userAnswer.length > 10; // Basic check
        break;
    }

    if (isCorrect) {
      score += question.points;
    }

    results.push({
      questionIndex: index,
      isCorrect,
      points: isCorrect ? question.points : 0,
      explanation: question.explanation
    });
  });

  const percentage = Math.round((score / totalPoints) * 100);
  const passed = percentage >= this.passingScore;

  return {
    score,
    totalPoints,
    percentage,
    passed,
    results
  };
};

module.exports = mongoose.model('Quiz', quizSchema);
