import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Play,
  BookOpen,
  Users,
  Award,
  TrendingUp,
  Shield,
  Clock,
  CheckCircle,
  Star,
  ArrowRight,
} from "lucide-react";
import LiveMarket from "../components/LiveMarket";

const Home = () => {
  const features = [
    {
      icon: BookOpen,
      title: "Comprehensive Courses",
      description:
        "Learn from beginner to advanced with structured, easy-to-follow courses designed by trading experts.",
    },
    {
      icon: Users,
      title: "Expert Instructors",
      description:
        "Learn from experienced traders and financial professionals who have proven track records.",
    },
    {
      icon: Award,
      title: "Certificates",
      description:
        "Earn certificates upon course completion to showcase your trading knowledge and skills.",
    },
    {
      icon: Shield,
      title: "Risk Management",
      description:
        "Master the art of risk management to protect your capital and maximize your trading success.",
    },
    {
      icon: Clock,
      title: "Self-Paced Learning",
      description:
        "Learn at your own pace with lifetime access to all course materials and updates.",
    },
    {
      icon: TrendingUp,
      title: "Real Market Data",
      description:
        "Practice with real market data and scenarios to build confidence before trading live.",
    },
  ];

  const stats = [
    { number: "10,000+", label: "Students Enrolled" },
    { number: "50+", label: "Expert Instructors" },
    { number: "200+", label: "Courses Available" },
    { number: "95%", label: "Success Rate" },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Beginner Trader",
      content:
        "This platform completely changed my understanding of trading. The courses are well-structured and easy to follow.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Day Trader",
      content:
        "The risk management course saved me thousands of dollars. Highly recommended for anyone serious about trading.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Swing Trader",
      content:
        "The technical analysis courses are excellent. I finally understand how to read charts properly.",
      rating: 5,
    },
  ];

  return (
    <>
      <Helmet>
        <title>Trading Education Platform - Learn Trading from Scratch</title>
        <meta
          name="description"
          content="Master trading with our comprehensive beginner-friendly platform. Learn from experts, practice with real data, and build your trading skills step by step."
        />
      </Helmet>

      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-20"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                  Master Trading from{" "}
                  <span className="text-yellow-300">Scratch</span>
                </h1>
                <p className="text-xl text-primary-100 max-w-lg">
                  Learn trading fundamentals, advanced strategies, and risk
                  management with our comprehensive, beginner-friendly education
                  platform.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to="/courses"
                    className="btn btn-lg bg-white text-primary-600 hover:bg-gray-100 flex items-center justify-center space-x-2"
                  >
                    <BookOpen className="w-5 h-5" />
                    <span>Start Learning</span>
                  </Link>
                  <button className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600 flex items-center justify-center space-x-2">
                    <Play className="w-5 h-5" />
                    <span>Watch Demo</span>
                  </button>
                </div>
              </div>
              <div className="relative">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium">Live Market</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">NIFTY 50</span>
                        <span className="text-lg font-bold">19,500.25</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-300">Change</span>
                        <span className="text-sm text-green-400 font-medium">
                          +125.50 (+0.65%)
                        </span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-2">
                        <div className="bg-green-400 h-2 rounded-full w-3/4"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Market Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Live Market Data
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Track real-time market movements and learn from live trading
                scenarios. Practice with actual market data to build your
                confidence.
              </p>
            </div>
            <LiveMarket />
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Why Choose Our Platform?
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We provide everything you need to become a successful trader,
                from basic concepts to advanced strategies.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                What Our Students Say
              </h2>
              <p className="text-xl text-gray-600">
                Join thousands of successful traders who started their journey
                with us.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <div key={index} className="bg-gray-50 rounded-xl p-8">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 text-yellow-400 fill-current"
                      />
                    ))}
                  </div>
                  <p className="text-gray-700 mb-6 italic">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {testimonial.name}
                    </div>
                    <div className="text-gray-600 text-sm">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Your Trading Journey?
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of students who are already learning and growing
              their trading skills with our comprehensive platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn btn-lg bg-white text-primary-600 hover:bg-gray-100 flex items-center justify-center space-x-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/courses"
                className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600 flex items-center justify-center space-x-2"
              >
                <BookOpen className="w-5 h-5" />
                <span>Browse Courses</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;
