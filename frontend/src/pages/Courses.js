import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { 
  Search, 
  Filter, 
  Star, 
  Clock, 
  Users, 
  BookOpen,
  ChevronDown,
  X
} from 'lucide-react';
import { coursesAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { cn, formatDuration, getCategoryDisplayName, getDifficultyColor } from '../utils/helpers';

const Courses = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    isFree: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, error } = useQuery(
    ['courses', filters, searchTerm],
    () => coursesAPI.getCourses({
      ...filters,
      search: searchTerm || undefined,
    }),
    {
      keepPreviousData: true,
    }
  );

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'basics', label: 'Trading Basics' },
    { value: 'technical-analysis', label: 'Technical Analysis' },
    { value: 'fundamental-analysis', label: 'Fundamental Analysis' },
    { value: 'risk-management', label: 'Risk Management' },
    { value: 'trading-psychology', label: 'Trading Psychology' },
    { value: 'advanced-strategies', label: 'Advanced Strategies' },
  ];

  const difficulties = [
    { value: '', label: 'All Levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Newest First' },
    { value: 'title', label: 'Title A-Z' },
    { value: 'rating.average', label: 'Highest Rated' },
    { value: 'enrollmentCount', label: 'Most Popular' },
    { value: 'price', label: 'Price Low to High' },
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      difficulty: '',
      isFree: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    setSearchTerm('');
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '') || searchTerm;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Courses</h2>
          <p className="text-gray-600 mb-4">
            {error.response?.data?.message || 'Something went wrong'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Courses - Trading Education Platform</title>
        <meta 
          name="description" 
          content="Browse our comprehensive collection of trading courses designed for all skill levels. Learn from expert instructors and master trading strategies." 
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Trading Courses</h1>
            <p className="text-gray-600">
              Master trading with our comprehensive course collection
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <div className="lg:w-64">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {/* Search */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search courses..."
                      className="input pl-10"
                    />
                  </div>
                </div>

                {/* Category Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="input"
                  >
                    {categories.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={filters.difficulty}
                    onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                    className="input"
                  >
                    {difficulties.map((difficulty) => (
                      <option key={difficulty.value} value={difficulty.value}>
                        {difficulty.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Free Courses Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price
                  </label>
                  <select
                    value={filters.isFree}
                    onChange={(e) => handleFilterChange('isFree', e.target.value)}
                    className="input"
                  >
                    <option value="">All Courses</option>
                    <option value="true">Free Only</option>
                    <option value="false">Paid Only</option>
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="input"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Courses Grid */}
            <div className="flex-1">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner size="lg" text="Loading courses..." />
                </div>
              ) : (
                <>
                  {/* Results Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-gray-600">
                        {data?.pagination?.total || 0} courses found
                      </p>
                    </div>
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="lg:hidden btn btn-outline btn-sm flex items-center space-x-2"
                    >
                      <Filter className="w-4 h-4" />
                      <span>Filters</span>
                    </button>
                  </div>

                  {/* Mobile Filters */}
                  {showFilters && (
                    <div className="lg:hidden mb-6 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                        <button
                          onClick={() => setShowFilters(false)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      {/* Mobile filter content would go here */}
                    </div>
                  )}

                  {/* Courses Grid */}
                  {data?.courses?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {data.courses.map((course) => (
                        <CourseCard key={course._id} course={course} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        No courses found
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Try adjusting your filters or search terms
                      </p>
                      {hasActiveFilters && (
                        <button
                          onClick={clearFilters}
                          className="btn btn-primary"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  )}

                  {/* Pagination */}
                  {data?.pagination?.pages > 1 && (
                    <div className="mt-12 flex justify-center">
                      <Pagination pagination={data.pagination} />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const CourseCard = ({ course }) => {
  return (
    <Link
      to={`/courses/${course._id}`}
      className="group bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
    >
      {/* Course Image */}
      <div className="aspect-w-16 aspect-h-9 bg-gray-200">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
        />
        {course.isFree && (
          <div className="absolute top-4 left-4">
            <span className="badge badge-success">Free</span>
          </div>
        )}
        {course.isFeatured && (
          <div className="absolute top-4 right-4">
            <span className="badge badge-warning">Featured</span>
          </div>
        )}
      </div>

      {/* Course Content */}
      <div className="p-6">
        {/* Category and Difficulty */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-primary-600 font-medium">
            {getCategoryDisplayName(course.category)}
          </span>
          <span className={cn(
            'badge badge-sm',
            `badge-${getDifficultyColor(course.difficulty)}`
          )}>
            {course.difficulty}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
          {course.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {course.shortDescription}
        </p>

        {/* Instructor */}
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-xs font-medium text-primary-600">
              {course.instructor?.firstName?.charAt(0)}{course.instructor?.lastName?.charAt(0)}
            </span>
          </div>
          <span className="text-sm text-gray-600">
            {course.instructor?.firstName} {course.instructor?.lastName}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{formatDuration(course.duration)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4" />
            <span>{course.enrollmentCount}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span>{course.rating?.average?.toFixed(1) || '0.0'}</span>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-gray-900">
            {course.isFree ? 'Free' : `$${course.price}`}
          </div>
          <div className="text-sm text-gray-500">
            {course.totalLessons} lessons
          </div>
        </div>
      </div>
    </Link>
  );
};

const Pagination = ({ pagination }) => {
  const { current, pages, total } = pagination;
  
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisible = 5;
    
    if (pages <= maxVisible) {
      for (let i = 1; i <= pages; i++) {
        pageNumbers.push(i);
      }
    } else {
      const start = Math.max(1, current - 2);
      const end = Math.min(pages, start + maxVisible - 1);
      
      for (let i = start; i <= end; i++) {
        pageNumbers.push(i);
      }
    }
    
    return pageNumbers;
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        disabled={current === 1}
        className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>
      
      {getPageNumbers().map((page) => (
        <button
          key={page}
          className={cn(
            'btn btn-sm',
            page === current ? 'btn-primary' : 'btn-outline'
          )}
        >
          {page}
        </button>
      ))}
      
      <button
        disabled={current === pages}
        className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );
};

export default Courses;
