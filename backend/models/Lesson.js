const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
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
  order: {
    type: Number,
    required: true,
    min: 1
  },
  type: {
    type: String,
    required: true,
    enum: ['video', 'text', 'interactive', 'quiz', 'assignment']
  },
  content: {
    videoUrl: String,
    videoDuration: Number, // in seconds
    textContent: String,
    interactiveContent: mongoose.Schema.Types.Mixed,
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    }
  },
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['pdf', 'link', 'image', 'video', 'document']
    }
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  estimatedTime: {
    type: Number, // in minutes
    required: true
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['beginner', 'intermediate', 'advanced']
  },
  tags: [{
    type: String,
    trim: true
  }],
  learningObjectives: [{
    type: String,
    required: true
  }],
  notes: String, // Instructor notes
  isFree: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for course and order
lessonSchema.index({ course: 1, order: 1 });

// Virtual for next lesson
lessonSchema.virtual('nextLesson').get(function() {
  return this.constructor.findOne({
    course: this.course,
    order: { $gt: this.order }
  }).sort({ order: 1 });
});

// Virtual for previous lesson
lessonSchema.virtual('previousLesson').get(function() {
  return this.constructor.findOne({
    course: this.course,
    order: { $lt: this.order }
  }).sort({ order: -1 });
});

module.exports = mongoose.model('Lesson', lessonSchema);
