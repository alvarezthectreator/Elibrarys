import { useState } from 'react';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('Processing...');
    
    // Add your Supabase auth logic here
    setTimeout(() => {
      setMessage(isLogin ? 'Login successful!' : 'Success! Check your email to confirm your account.');
      setIsLoading(false);
    }, 1500);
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
                Abstract World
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
          <div className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm text-gray-600 mb-2">Your Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@abhishekp.design"
                className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 placeholder-gray-400"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-600 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900"
              />
            </div>

            {/* Role - Only show on signup */}
            {!isLogin && (
              <div>
                <label className="block text-sm text-gray-600 mb-2">I am a</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-0 py-3 border-b border-gray-300 focus:border-purple-600 outline-none transition text-gray-900 bg-white"
                >
                  <option value="student">Student</option>
                  <option value="lecturer">Lecturer</option>
                </select>
              </div>
            )}

            {/* Remember Me & Forgot Password */}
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
              <button className="text-sm text-gray-500 hover:text-purple-600 transition">
                Forgot Password?
              </button>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 bg-purple-600 text-white py-3.5 rounded-lg font-medium hover:bg-purple-700 transition disabled:opacity-50 shadow-sm"
              >
                {isLoading ? 'Processing...' : isLogin ? 'Login' : 'Sign up'}
              </button>
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-lg font-medium hover:bg-gray-200 transition"
              >
                {isLogin ? 'Sign up' : 'Login'}
              </button>
            </div>

            {/* Message */}
            {message && (
              <div className={`p-4 rounded-lg text-sm ${
                message.includes('Error')
                  ? 'bg-red-50 text-red-700'
                  : 'bg-green-50 text-green-700'
              }`}>
                {message}
              </div>
            )}
          </div>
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

      {/* Right Side - Abstract Background */}
      <div className="hidden lg:block lg:flex-1 relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to bottom right, #60a5fa, #a855f7, #9333ea)'
        }}></div>
        
        {/* Abstract Fluid Shapes */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Large Purple Blob - Top Left */}
          <div className="absolute rounded-full" style={{
            top: '-80px',
            left: '-80px',
            width: '384px',
            height: '384px',
            backgroundColor: '#9333ea',
            opacity: 0.8,
            filter: 'blur(96px)'
          }}></div>
          
          {/* Cyan Blob - Top Right */}
          <div className="absolute rounded-full" style={{
            top: '0',
            right: '80px',
            width: '320px',
            height: '320px',
            backgroundColor: '#22d3ee',
            opacity: 0.7,
            filter: 'blur(64px)'
          }}></div>
          
          {/* Large Cyan Blob - Center */}
          <div className="absolute rounded-full" style={{
            top: '25%',
            right: '25%',
            width: '500px',
            height: '500px',
            backgroundColor: '#67e8f9',
            opacity: 0.6,
            filter: 'blur(96px)'
          }}></div>
          
          {/* Purple Blob - Bottom Left */}
          <div className="absolute rounded-full" style={{
            bottom: '80px',
            left: '40px',
            width: '384px',
            height: '384px',
            backgroundColor: '#7e22ce',
            opacity: 0.7,
            filter: 'blur(96px)'
          }}></div>
          
          {/* Small Cyan Sphere - Top Right */}
          <div className="absolute rounded-full shadow-2xl" style={{
            top: '128px',
            right: '128px',
            width: '160px',
            height: '160px',
            background: 'linear-gradient(to bottom right, #67e8f9, #06b6d4)'
          }}></div>
          
          {/* Medium Purple Sphere - Left */}
          <div className="absolute rounded-full shadow-2xl" style={{
            top: '33%',
            left: '64px',
            width: '192px',
            height: '192px',
            background: 'linear-gradient(to bottom right, #a855f7, #7e22ce)'
          }}></div>
          
          {/* Large Purple Sphere - Bottom Right */}
          <div className="absolute rounded-full shadow-2xl" style={{
            bottom: '128px',
            right: '80px',
            width: '224px',
            height: '224px',
            background: 'linear-gradient(to bottom right, #9333ea, #4f46e5)'
          }}></div>
          
          {/* Small Blue Sphere - Center Left */}
          <div className="absolute rounded-full shadow-xl" style={{
            top: '50%',
            left: '128px',
            width: '128px',
            height: '128px',
            background: 'linear-gradient(to bottom right, #60a5fa, #2563eb)'
          }}></div>
          
          {/* Tiny Dot Pattern */}
          <div className="absolute inset-0" style={{ opacity: 0.3 }}>
            <div className="absolute w-2 h-2 bg-white rounded-full" style={{ top: '25%', right: '33%' }}></div>
            <div className="absolute bg-white rounded-full" style={{ top: '33%', right: '25%', width: '6px', height: '6px' }}></div>
            <div className="absolute w-2 h-2 bg-white rounded-full" style={{ top: '40%', right: '50%' }}></div>
            <div className="absolute bg-white rounded-full" style={{ bottom: '33%', right: '33%', width: '4px', height: '4px' }}></div>
            <div className="absolute bg-white rounded-full" style={{ bottom: '25%', right: '40%', width: '6px', height: '6px' }}></div>
          </div>
        </div>

        {/* Services Menu */}
        <div className="absolute top-8 right-8 text-white space-y-6 z-10">
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Web Design</div>
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Animation</div>
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Branding</div>
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Illustration</div>
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Mobile</div>
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Typography</div>
          <div className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer">Print</div>
        </div>
        
        {/* Main Text Content */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="text-center text-white px-8">
            <h2 className="text-7xl font-bold leading-tight">
              <span className="block">Think</span>
              <span className="block bg-gradient-to-r from-cyan-200 to-purple-200 bg-clip-text text-transparent">Outside</span>
              <span className="block bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">The Box.</span>
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;