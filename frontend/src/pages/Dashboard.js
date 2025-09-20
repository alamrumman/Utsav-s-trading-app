import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../contexts/AuthContext';
import { 
  BookOpen, 
  Clock, 
  Award, 
  TrendingUp, 
  BarChart3,
  PlayCircle,
  CheckCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  // Mock data - in real app, this would come from API
  const stats = [
    { name: 'Courses Enrolled', value: '5', icon: BookOpen, color: 'text-blue-600' },
    { name: 'Hours Learned', value: '24', icon: Clock, color: 'text-green-600' },
    { name: 'Certificates', value: '2', icon: Award, color: 'text-yellow-600' },
    { name: 'Current Streak', value: '7 days', icon: TrendingUp, color: 'text-purple-600' },
  ];

  const recentCourses = [
    {
      id: 1,
      title: 'Trading Basics for Beginners',
      progress: 75,
      thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400',
      instructor: 'John Smith',
      nextLesson: 'Risk Management Fundamentals'
    },
    {
      id: 2,
      title: 'Technical Analysis Masterclass',
      progress: 30,
      thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400',
      instructor: 'Sarah Johnson',
      nextLesson: 'Chart Patterns and Indicators'
    },
    {
      id: 3,
      title: 'Advanced Trading Strategies',
      progress: 0,
      thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400',
      instructor: 'Mike Chen',
      nextLesson: 'Getting Started'
    }
  ];

  const recentActivity = [
    { action: 'Completed lesson', course: 'Trading Basics', time: '2 hours ago', icon: CheckCircle },
    { action: 'Started course', course: 'Technical Analysis', time: '1 day ago', icon: PlayCircle },
    { action: 'Earned certificate', course: 'Risk Management', time: '3 days ago', icon: Award },
    { action: 'Completed quiz', course: 'Trading Psychology', time: '1 week ago', icon: CheckCircle },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard - Trading Education Platform</title>
        <meta name="description" content="Your learning dashboard" />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {user?.firstName}!
                </h1>
                <p className="text-gray-600">
                  Continue your trading education journey
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Current Streak</p>
                  <p className="text-2xl font-bold text-primary-600">7 days</p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-bold text-lg">
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg bg-gray-50 ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Courses */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Continue Learning</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentCourses.map((course) => (
                      <div key={course.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{course.title}</h3>
                          <p className="text-sm text-gray-600">by {course.instructor}</p>
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                              <span>Progress</span>
                              <span>{course.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${course.progress}%` }}
                              ></div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-500 mt-2">
                            Next: {course.nextLesson}
                          </p>
                        </div>
                        <button className="btn btn-primary btn-sm">
                          Continue
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <activity.icon className="w-5 h-5 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900">
                            {activity.action}
                          </p>
                          <p className="text-sm text-gray-600">
                            {activity.course}
                          </p>
                          <p className="text-xs text-gray-500">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    <button className="w-full btn btn-primary">
                      Browse Courses
                    </button>
                    <button className="w-full btn btn-outline">
                      View Certificates
                    </button>
                    <button className="w-full btn btn-outline">
                      Update Profile
                    </button>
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

export default Dashboard;
