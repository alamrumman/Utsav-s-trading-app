# Trading Education Platform

A comprehensive MERN stack web application designed to educate beginners in trading. This platform provides structured courses, interactive lessons, quizzes, and progress tracking to help users learn trading from the ground up.

## 🚀 Features

### For Students
- **Comprehensive Course Library**: Learn from beginner to advanced trading concepts
- **Interactive Lessons**: Video, text, and interactive content types
- **Progress Tracking**: Monitor your learning journey with detailed analytics
- **Quizzes & Assessments**: Test your knowledge with practice quizzes
- **Certificates**: Earn certificates upon course completion
- **Bookmarks & Notes**: Save important content and take notes
- **Self-Paced Learning**: Learn at your own pace with lifetime access

### For Instructors
- **Course Creation**: Create and manage comprehensive trading courses
- **Content Management**: Upload videos, documents, and interactive content
- **Student Analytics**: Track student progress and engagement
- **Quiz Builder**: Create custom quizzes and assessments
- **Publishing Controls**: Publish/unpublish content as needed

### For Administrators
- **User Management**: Manage students, instructors, and admin accounts
- **Content Moderation**: Review and approve course content
- **Analytics Dashboard**: Platform-wide analytics and insights
- **System Configuration**: Manage platform settings and features

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Multer** - File uploads
- **Cloudinary** - Image storage
- **Nodemailer** - Email notifications

### Frontend
- **React 18** - UI library
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **React Player** - Video playback
- **React Markdown** - Markdown rendering

## 📁 Project Structure

```
trading-education-platform/
├── backend/
│   ├── models/                 # Database models
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Lesson.js
│   │   ├── Quiz.js
│   │   └── Progress.js
│   ├── routes/                 # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── courses.js
│   │   ├── lessons.js
│   │   ├── quiz.js
│   │   └── progress.js
│   ├── middleware/             # Custom middleware
│   │   └── auth.js
│   ├── server.js              # Express server
│   ├── package.json
│   └── env.example            # Environment variables template
├── frontend/
│   ├── public/                # Static files
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── Layout/
│   │   │   └── UI/
│   │   ├── contexts/          # React contexts
│   │   │   ├── AuthContext.js
│   │   │   └── ThemeContext.js
│   │   ├── pages/             # Page components
│   │   │   ├── Home.js
│   │   │   ├── Courses.js
│   │   │   ├── CourseDetail.js
│   │   │   ├── Lesson.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Profile.js
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── services/          # API services
│   │   │   └── api.js
│   │   ├── utils/             # Utility functions
│   │   │   └── helpers.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
├── package.json               # Root package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd trading-education-platform
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   
   Backend (create `backend/.env`):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/trading-education
   JWT_SECRET=your-super-secret-jwt-key-here
   CLIENT_URL=http://localhost:3000
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ADMIN_EMAIL=admin@tradingeducation.com
   ADMIN_PASSWORD=admin123
   ```

   Frontend (create `frontend/.env`):
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development servers**
   ```bash
   npm run dev
   ```

   This will start both the backend (port 5000) and frontend (port 3000) servers.

### Alternative: Run servers separately

**Backend only:**
```bash
cd backend
npm install
npm run dev
```

**Frontend only:**
```bash
cd frontend
npm install
npm start
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Course Endpoints
- `GET /api/courses` - Get all published courses
- `GET /api/courses/:id` - Get single course
- `POST /api/courses` - Create course (Instructor)
- `PUT /api/courses/:id` - Update course (Instructor)
- `DELETE /api/courses/:id` - Delete course (Instructor)
- `PUT /api/courses/:id/publish` - Publish/unpublish course

### Lesson Endpoints
- `GET /api/lessons/course/:courseId` - Get course lessons
- `GET /api/lessons/:id` - Get single lesson
- `POST /api/lessons` - Create lesson (Instructor)
- `PUT /api/lessons/:id` - Update lesson (Instructor)
- `DELETE /api/lessons/:id` - Delete lesson (Instructor)

### Quiz Endpoints
- `GET /api/quiz/:id` - Get quiz
- `POST /api/quiz` - Create quiz (Instructor)
- `POST /api/quiz/:id/submit` - Submit quiz answers
- `GET /api/quiz/:id/attempts` - Get user's quiz attempts

### Progress Endpoints
- `GET /api/progress` - Get user's learning progress
- `POST /api/progress/start-course` - Start a new course
- `PUT /api/progress/lesson/:lessonId` - Update lesson progress
- `GET /api/progress/stats` - Get learning statistics

## 🎨 Key Features Implementation

### User Authentication
- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control (Student, Instructor, Admin)
- Protected routes and middleware

### Course Management
- CRUD operations for courses and lessons
- File upload support for thumbnails and content
- Publishing workflow for content approval
- Search and filtering capabilities

### Learning Progress
- Real-time progress tracking
- Bookmark and note-taking features
- Quiz attempts and scoring
- Learning analytics and statistics

### Responsive Design
- Mobile-first approach
- Tailwind CSS for styling
- Dark/light theme support
- Accessible UI components

## 🔧 Development

### Code Style
- ESLint for code linting
- Prettier for code formatting
- Consistent naming conventions
- Component-based architecture

### Testing
- Jest for unit testing
- React Testing Library for component testing
- API endpoint testing

### Deployment
- Environment-specific configurations
- Production build optimization
- Database migration scripts
- CI/CD pipeline setup

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Express.js for the robust backend framework
- MongoDB for the flexible database
- Tailwind CSS for the utility-first CSS framework
- All the open-source contributors who made this possible

## 📞 Support

For support, email support@tradingeducation.com or join our community forum.

---

**Happy Learning! 🚀📈**
