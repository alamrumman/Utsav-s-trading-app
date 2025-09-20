import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { 
  Play, 
  Clock, 
  Users, 
  Star, 
  BookOpen, 
  CheckCircle,
  ArrowRight,
  Download,
  Share2
} from 'lucide-react';
import { coursesAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatDuration, getCategoryDisplayName, getDifficultyColor } from '../utils/helpers';

const CourseDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [isEnrolled, setIsEnrolled] = useState(false);

  const { data, isLoading, error } = useQuery(
    ['course', id],
    () => coursesAPI.getCourse(id),
    {
      enabled: !!id,
    }
  );

  const course = data?.course;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading course..." />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Not Found</h2>
          <p className="text-gray-600 mb-4">
            The course you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      </div>
    );
  }

  const handleEnroll = () => {
    setIsEnrolled(true);
    // In real app, this would call the enrollment API
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'curriculum', label: 'Curriculum' },
    { id: 'instructor', label: 'Instructor' },
    { id: 'reviews', label: 'Reviews' },
  ];

  return (
    <>
      <Helmet>
        <title>{course.title} - Trading Education Platform</title>
        <meta name="description" content={course.shortDescription} />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        {/* Course Header */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Course Info */}
              <div className="lg:col-span-2">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="badge badge-primary">
                    {getCategoryDisplayName(course.category)}
                  </span>
                  <span className={`badge badge-${getDifficultyColor(course.difficulty)}`}>
                    {course.difficulty}
                  </span>
                  {course.isFree && (
                    <span className="badge badge-success">Free</span>
                  )}
                </div>
                
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {course.title}
                </h1>
                
                <p className="text-lg text-gray-600 mb-6">
                  {course.description}
                </p>
                
                <div className="flex items-center space-x-6 text-sm text-gray-600 mb-6">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(course.duration)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{course.totalLessons} lessons</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{course.enrollmentCount} students</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span>{course.rating?.average?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={course.instructor?.avatar || `https://ui-avatars.com/api/?name=${course.instructor?.firstName}+${course.instructor?.lastName}`}
                      alt={course.instructor?.firstName}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="text-sm text-gray-500">Instructor</p>
                      <p className="font-medium text-gray-900">
                        {course.instructor?.firstName} {course.instructor?.lastName}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Course Actions */}
              <div className="lg:col-span-1">
                <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-8">
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      {course.isFree ? 'Free' : `$${course.price}`}
                    </div>
                    <p className="text-gray-600">One-time payment</p>
                  </div>
                  
                  {isEnrolled ? (
                    <div className="space-y-3">
                      <Link
                        to={`/lesson/${course.lessons?.[0]?._id}`}
                        className="w-full btn btn-primary flex items-center justify-center space-x-2"
                      >
                        <Play className="w-4 h-4" />
                        <span>Continue Learning</span>
                      </Link>
                      <button className="w-full btn btn-outline flex items-center justify-center space-x-2">
                        <Download className="w-4 h-4" />
                        <span>Download Resources</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        onClick={handleEnroll}
                        className="w-full btn btn-primary"
                      >
                        Enroll Now
                      </button>
                      <button className="w-full btn btn-outline flex items-center justify-center space-x-2">
                        <Share2 className="w-4 h-4" />
                        <span>Share Course</span>
                      </button>
                    </div>
                  )}
                  
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h3 className="font-medium text-gray-900 mb-3">What's included:</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Lifetime access</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Certificate of completion</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Mobile and desktop access</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Downloadable resources</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Course Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Tabs */}
              <div className="border-b border-gray-200 mb-8">
                <nav className="-mb-px flex space-x-8">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.id
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      About this course
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      Learning objectives
                    </h3>
                    <ul className="space-y-2">
                      {course.learningObjectives?.map((objective, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-600">{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'curriculum' && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    Course Curriculum
                  </h3>
                  <div className="space-y-4">
                    {course.lessons?.map((lesson, index) => (
                      <div key={lesson._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-primary-600 font-medium text-sm">
                              {index + 1}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{lesson.title}</h4>
                            <p className="text-sm text-gray-600">{lesson.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>{formatDuration(lesson.estimatedTime)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'instructor' && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    About the instructor
                  </h3>
                  <div className="flex items-start space-x-6">
                    <img
                      src={course.instructor?.avatar || `https://ui-avatars.com/api/?name=${course.instructor?.firstName}+${course.instructor?.lastName}`}
                      alt={course.instructor?.firstName}
                      className="w-20 h-20 rounded-full"
                    />
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {course.instructor?.firstName} {course.instructor?.lastName}
                      </h4>
                      <p className="text-gray-600 mb-4">
                        {course.instructor?.bio || 'Experienced trading instructor with years of market experience.'}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>5 courses</span>
                        <span>1,200+ students</span>
                        <span>4.8 rating</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    Student Reviews
                  </h3>
                  <div className="space-y-6">
                    {/* Mock reviews */}
                    <div className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-gray-600 font-medium">JD</span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">John Doe</h4>
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600">
                        Excellent course! The instructor explains complex concepts in a simple way. 
                        Highly recommended for beginners.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="space-y-6">
                {/* Course Stats */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Course Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration</span>
                      <span className="font-medium">{formatDuration(course.duration)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Lessons</span>
                      <span className="font-medium">{course.totalLessons}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Students</span>
                      <span className="font-medium">{course.enrollmentCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Rating</span>
                      <span className="font-medium">{course.rating?.average?.toFixed(1) || '0.0'}/5</span>
                    </div>
                  </div>
                </div>

                {/* Related Courses */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Related Courses</h3>
                  <div className="space-y-4">
                    {/* Mock related courses */}
                    <div className="flex space-x-3">
                      <img
                        src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=100"
                        alt="Related course"
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">Advanced Trading Strategies</h4>
                        <p className="text-xs text-gray-600">$99</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CourseDetail;
