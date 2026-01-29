import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    studentId: '',
    department: '',
    level: '100'
  });

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        
        if (error) throw error;
        
        // Fetch user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        
        onAuthSuccess({ ...data.user, profile });
      } else {
        // Sign up
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
        });
        
        if (error) throw error;
        
        // Create profile
        await supabase.from('profiles').insert([{
          id: data.user.id,
          email: formData.email,
          full_name: formData.fullName,
          student_id: formData.studentId,
          department: formData.department,
          level: formData.level,
          role: 'student'
        }]);
        
        alert('Account created! Please check your email to verify.');
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-white">
      {/* Left Side - Form */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-8 lg:p-16 relative z-10">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-12">
            <div className="w-16 h-16 bg-purple-600 rounded-3xl flex items-center justify-center">
              <span className="text-white text-2xl font-bold">aw.</span>
            </div>
          </div>

          {/* Header */}
          <div className="mb-10">
            <p className="text-sm text-gray-500 mb-2">We are</p>
            <h1 className="text-4xl font-bold mb-3">
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                ICT Library
              </span>
            </h1>
            <p className="text-gray-500 text-sm">Welcome back, Please login to your account.</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-8 mb-10">
            <button
              onClick={() => setIsLogin(true)}
              className={`pb-2 text-base font-medium transition-all relative ${
                isLogin ? 'text-gray-900' : 'text-gray-400'
              }`}
            >
              Login
              {isLogin && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>
              )}
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`pb-2 text-base font-medium transition-all relative ${
                !isLogin ? 'text-gray-900' : 'text-gray-400'
              }`}
            >
              Sign up
              {!isLogin && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>
              )}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-6">
            {/* Sign Up Fields */}
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    placeholder="John Doe"
                    className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-2">Student ID</label>
                  <input
                    type="text"
                    required
                    value={formData.studentId}
                    onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                    placeholder="STU123456"
                    className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Department</label>
                    <select
                      required
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 bg-white"
                    >
                      <option value="">Select</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Medicine">Medicine</option>
                      <option value="Law">Law</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Level</label>
                    <select
                      required
                      value={formData.level}
                      onChange={(e) => setFormData({...formData, level: e.target.value})}
                      className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 bg-white"
                    >
                      <option value="100">100</option>
                      <option value="200">200</option>
                      <option value="300">300</option>
                      <option value="400">400</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm text-gray-600 mb-2">Your Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="hello@university.edu"
                className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 placeholder-gray-400"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-600 mb-2">Password</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••••••••••"
                className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900"
              />
            </div>

            {/* Remember Me & Forgot Password - Only show on login */}
            {isLogin && (
              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-purple-600"
                  />
                  <span className="text-sm text-gray-700">Remember Me</span>
                </label>
                <button type="button" className="text-sm text-gray-500 hover:text-purple-600 transition">
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-purple-600 text-white py-3.5 rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50 shadow-sm"
              >
                {loading ? 'Processing...' : isLogin ? 'Login' : 'Sign up'}
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-lg font-medium hover:bg-gray-200 transition"
              >
                {isLogin ? 'Sign up' : 'Login'}
              </button>
            </div>

            {/* Demo credentials */}
            {isLogin && (
              <p className="text-center text-xs text-gray-400 mt-4">
                Demo: admin@library.edu / password123
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Curved Wave Divider */}
      <div className="hidden lg:block absolute left-[40%] top-0 bottom-0 w-32 z-20 pointer-events-none">
        <svg viewBox="0 0 100 800" className="w-full h-full" preserveAspectRatio="none">
          <path
            d="M 0 0 Q 50 200 0 400 T 0 800 L 100 800 L 100 0 Z"
            fill="white"
            className="drop-shadow-lg"
          />
        </svg>
      </div>

      {/* Right Side - Background Image Area */}
      <div className="hidden lg:block lg:flex-1 relative overflow-hidden">
        {/* 
          ADD YOUR BACKGROUND IMAGE HERE 
          Put your image in: public/images/bg1.png
          Then uncomment the image below:
        */}
        <img 
          src="/images/bg1.png"
          alt="Library Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Overlay gradient (optional - adjust opacity as needed) */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/80 via-purple-600/80 to-blue-500/80"></div>
        
        {/* Services Menu - Right side */}
        
        
        {/* Main Text Content - Center */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="text-center text-white px-8">
            <h2 className="text-7xl font-bold leading-tight">
              <span className="block">Think</span>
              <span className="block">Outside</span>
              <span className="block">The Box.</span>
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
}