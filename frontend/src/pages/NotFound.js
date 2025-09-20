import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Home, ArrowLeft, Search } from 'lucide-react';

const NotFound = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | Trading Education Platform</title>
        <meta name="description" content="The page you're looking for doesn't exist." />
      </Helmet>

      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="text-center">
            {/* 404 Illustration */}
            <div className="mx-auto h-64 w-64 bg-gray-100 rounded-full flex items-center justify-center mb-8">
              <div className="text-center">
                <div className="text-6xl font-bold text-gray-400 mb-2">404</div>
                <div className="text-lg text-gray-500">Page Not Found</div>
              </div>
            </div>

            {/* Error Message */}
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Oops! Page not found
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
              The page you're looking for doesn't exist or has been moved. 
              Let's get you back on track with your trading education.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/"
                className="btn btn-primary flex items-center justify-center space-x-2"
              >
                <Home className="w-4 h-4" />
                <span>Go Home</span>
              </Link>
              
              <button
                onClick={() => window.history.back()}
                className="btn btn-outline flex items-center justify-center space-x-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Go Back</span>
              </button>
              
              <Link
                to="/courses"
                className="btn btn-secondary flex items-center justify-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>Browse Courses</span>
              </Link>
            </div>

            {/* Help Text */}
            <div className="mt-12 text-center">
              <p className="text-sm text-gray-500 mb-4">
                Still can't find what you're looking for?
              </p>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Check the URL for typos</p>
                <p>• Try searching for courses instead</p>
                <p>• Contact support if the problem persists</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;
