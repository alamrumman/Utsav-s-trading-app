import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  BookOpen, 
  CheckCircle,
  Clock,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  MessageSquare
} from 'lucide-react';
import { lessonsAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatDuration } from '../utils/helpers';

const Lesson = () => {
  const { id } = useParams();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [note, setNote] = useState('');

  const { data, isLoading, error } = useQuery(
    ['lesson', id],
    () => lessonsAPI.getLesson(id),
    {
      enabled: !!id,
    }
  );

  const lesson = data?.lesson;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading lesson..." />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Lesson Not Found</h2>
          <p className="text-gray-600 mb-4">
            The lesson you're looking for doesn't exist or has been removed.
          </p>
          <Link to="/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      </div>
    );
  }

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // In real app, this would call the bookmark API
  };

  const handleSaveNote = () => {
    // In real app, this would call the notes API
    console.log('Note saved:', note);
    setNote('');
    setShowNotes(false);
  };

  const handleCompleteLesson = () => {
    // In real app, this would call the progress API
    console.log('Lesson completed');
  };

  return (
    <>
      <Helmet>
        <title>{lesson.title} - Trading Education Platform</title>
        <meta name="description" content={lesson.description} />
      </Helmet>

      <div className="min-h-screen bg-gray-900">
        {/* Header */}
        <div className="bg-gray-800 border-b border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  to={`/courses/${lesson.course?._id}`}
                  className="text-gray-400 hover:text-white"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                  <h1 className="text-lg font-semibold text-white">{lesson.title}</h1>
                  <p className="text-sm text-gray-400">{lesson.course?.title}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleBookmark}
                  className={`p-2 rounded-lg ${
                    isBookmarked 
                      ? 'bg-yellow-600 text-white' 
                      : 'bg-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setShowNotes(!showNotes)}
                  className="p-2 rounded-lg bg-gray-700 text-gray-400 hover:text-white"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex h-screen">
          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Video Player */}
            <div className="relative bg-black flex-1">
              {lesson.type === 'video' ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-4 mx-auto">
                      <Play className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-white text-lg">Video Player</p>
                    <p className="text-gray-400 text-sm">Video URL: {lesson.content?.videoUrl || 'No video URL'}</p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8">
                  <div className="max-w-4xl">
                    <h2 className="text-2xl font-bold text-white mb-6">{lesson.title}</h2>
                    <div className="prose prose-invert max-w-none">
                      <p className="text-gray-300 text-lg leading-relaxed">
                        {lesson.content?.textContent || lesson.description}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Video Controls */}
            <div className="bg-gray-800 px-6 py-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handlePlayPause}
                  className="p-2 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                </button>
                
                <div className="flex-1 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-white h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  ></div>
                </div>
                
                <span className="text-white text-sm">
                  {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')} / 
                  {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
            {/* Lesson Info */}
            <div className="p-6 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-2">Lesson Details</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(lesson.estimatedTime)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-4 h-4" />
                  <span>{lesson.type}</span>
                </div>
              </div>
            </div>

            {/* Learning Objectives */}
            <div className="p-6 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4">Learning Objectives</h3>
              <ul className="space-y-2">
                {lesson.learningObjectives?.map((objective, index) => (
                  <li key={index} className="flex items-start space-x-2 text-sm text-gray-300">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            {lesson.resources && lesson.resources.length > 0 && (
              <div className="p-6 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4">Resources</h3>
                <div className="space-y-2">
                  {lesson.resources.map((resource, index) => (
                    <a
                      key={index}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <div className="text-white font-medium">{resource.title}</div>
                      <div className="text-gray-400 text-sm">{resource.type}</div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="p-6 mt-auto">
              <button
                onClick={handleCompleteLesson}
                className="w-full btn btn-primary mb-4"
              >
                Mark as Complete
              </button>
              
              <div className="flex space-x-2">
                <button className="flex-1 btn btn-outline text-white border-gray-600 hover:bg-gray-700">
                  <SkipBack className="w-4 h-4 mr-2" />
                  Previous
                </button>
                <button className="flex-1 btn btn-outline text-white border-gray-600 hover:bg-gray-700">
                  Next
                  <SkipForward className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notes Modal */}
        {showNotes && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Note</h3>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add your notes here..."
                className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <div className="flex space-x-3 mt-4">
                <button
                  onClick={handleSaveNote}
                  className="flex-1 btn btn-primary"
                >
                  Save Note
                </button>
                <button
                  onClick={() => setShowNotes(false)}
                  className="flex-1 btn btn-outline"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Lesson;
