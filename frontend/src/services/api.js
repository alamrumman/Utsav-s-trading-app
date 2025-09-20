import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (passwordData) => api.post('/auth/change-password', passwordData),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  getLearningProgress: () => api.get('/users/learning-progress'),
  updateLearningProgress: (progressData) => api.put('/users/learning-progress', progressData),
  getAllUsers: (params) => api.get('/users', { params }),
  updateUserRole: (userId, role) => api.put(`/users/${userId}/role`, { role }),
};

// Courses API
export const coursesAPI = {
  getCourses: (params) => api.get('/courses', { params }),
  getCourse: (id) => api.get(`/courses/${id}`),
  createCourse: (courseData) => api.post('/courses', courseData),
  updateCourse: (id, courseData) => api.put(`/courses/${id}`, courseData),
  deleteCourse: (id) => api.delete(`/courses/${id}`),
  getMyCourses: (params) => api.get('/courses/instructor/my-courses', { params }),
  publishCourse: (id, isPublished) => api.put(`/courses/${id}/publish`, { isPublished }),
};

// Lessons API
export const lessonsAPI = {
  getCourseLessons: (courseId) => api.get(`/lessons/course/${courseId}`),
  getLesson: (id) => api.get(`/lessons/${id}`),
  createLesson: (lessonData) => api.post('/lessons', lessonData),
  updateLesson: (id, lessonData) => api.put(`/lessons/${id}`, lessonData),
  deleteLesson: (id) => api.delete(`/lessons/${id}`),
  publishLesson: (id, isPublished) => api.put(`/lessons/${id}/publish`, { isPublished }),
  getNextLesson: (id) => api.get(`/lessons/${id}/next`),
  getPreviousLesson: (id) => api.get(`/lessons/${id}/previous`),
};

// Quiz API
export const quizAPI = {
  getQuiz: (id) => api.get(`/quiz/${id}`),
  createQuiz: (quizData) => api.post('/quiz', quizData),
  updateQuiz: (id, quizData) => api.put(`/quiz/${id}`, quizData),
  deleteQuiz: (id) => api.delete(`/quiz/${id}`),
  submitQuiz: (id, answers, timeSpent) => api.post(`/quiz/${id}/submit`, { answers, timeSpent }),
  getQuizAttempts: (id) => api.get(`/quiz/${id}/attempts`),
  publishQuiz: (id, isPublished) => api.put(`/quiz/${id}/publish`, { isPublished }),
};

// Progress API
export const progressAPI = {
  getProgress: () => api.get('/progress'),
  getCourseProgress: (courseId) => api.get(`/progress/course/${courseId}`),
  startCourse: (courseId) => api.post('/progress/start-course', { courseId }),
  updateLessonProgress: (lessonId, status, timeSpent) => 
    api.put(`/progress/lesson/${lessonId}`, { status, timeSpent }),
  addNote: (lessonId, content) => api.post('/progress/note', { lessonId, content }),
  addBookmark: (lessonId, timestamp, note) => 
    api.post('/progress/bookmark', { lessonId, timestamp, note }),
  getStats: () => api.get('/progress/stats'),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
