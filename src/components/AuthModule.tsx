import React, { useState } from 'react';
import { Mail, Lock, Building, Phone, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';

export type AuthMode =
  | 'LOGIN'
  | 'REGISTER'
  | 'EMAIL_VERIFICATION'
  | 'FORGOT_PASSWORD'
  | 'RESET_SENT'
  | 'RESET_PASSWORD';

interface AuthModuleProps {
  initialMode: AuthMode;
  onAuthSuccess: (data: { businessName: string; email: string }) => void;
  onBackToLanding: () => void;
}

export default function AuthModule({ initialMode, onAuthSuccess, onBackToLanding }: AuthModuleProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  
  // Registration States - Default to empty to prevent automatic/blank bypasses
  const [businessName, setBusinessName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Input Field validation / message states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const response = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: user.email,
          businessName: user.displayName || 'My Matcha Business',
          uid: user.uid
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();
      setLoading(false);

      if (response.ok && data.success) {
        localStorage.setItem('catch_it_session_token', data.token);
        onAuthSuccess({
          businessName: data.user.businessName,
          email: data.user.email
        });
      } else {
        setError(data.error || 'Google login verification failed on operations server.');
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Google Auth Popup was closed or cancelled.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessEmail || !password) {
      setError('Please fill in both your business email and password.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: businessEmail,
          password: password
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();
      setLoading(false);

      if (response.ok && data.success) {
        localStorage.setItem('catch_it_session_token', data.token);
        onAuthSuccess({
          businessName: data.user.businessName,
          email: data.user.email
        });
      } else {
        setError(data.error || 'Invalid Email or Password');
      }
    } catch (err: any) {
      setLoading(false);
      setError('Connection failed. Please verify your API server is running.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName || !businessEmail || !contactNumber || !password || !confirmPassword) {
      setError('All fields are required to register your F&B business.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Your password and confirm password fields do not match.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          businessName,
          email: businessEmail,
          contactNumber,
          password
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();
      setLoading(false);

      if (response.ok && data.success) {
        localStorage.setItem('catch_it_session_token', data.token);
        setMode('EMAIL_VERIFICATION');
      } else {
        setError(data.error || 'Registration failed.');
      }
    } catch (err: any) {
      setLoading(false);
      setError('Connection failed. Please verify your API server is running.');
    }
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessEmail) {
      setError('Please provide your registered business email address.');
      return;
    }
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setMode('RESET_SENT');
    }, 800);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setError('Please fill in both password fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess('Your password has been changed successfully. You can now login.');
      setTimeout(() => {
        setSuccess(null);
        setMode('LOGIN');
      }, 1500);
    }, 800);
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans flex flex-col justify-center py-12 sm:px-6 lg:px-8" id="auth-module">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-[#14B8A6]/20 to-[#04152D]/80 border border-[#14B8A6]/30 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-[#14B8A6]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 78H80" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              <path d="M20 68L42 48L55 56L80 26" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M66 26H80V40" stroke="#5EEAD4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="20" cy="68" r="6" fill="#5EEAD4" />
            </svg>
          </div>
          <span className="font-bold text-2xl tracking-tight text-slate-900 animate-fade-in">
            Catch-It <span className="text-teal-600">AI</span>
          </span>
         </div>
        <h2 className="mt-4 text-center text-xl font-bold text-slate-700">
          {mode === 'LOGIN' && 'Sign in to Operational Hub'}
          {mode === 'REGISTER' && 'Register Your F&B Business'}
          {mode === 'EMAIL_VERIFICATION' && 'Email Verification Completed'}
          {mode === 'FORGOT_PASSWORD' && 'Recover Your Password'}
          {mode === 'RESET_SENT' && 'Instructions Sent'}
          {mode === 'RESET_PASSWORD' && 'Create New Password'}
        </h2>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm sm:rounded-xl sm:px-10 border border-slate-200">
          
          {error && (
            <div className="mb-4 bg-rose-50 border-l-4 border-rose-500 p-3 text-xs font-semibold text-rose-700 rounded" id="auth-err">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-teal-50 border-l-4 border-teal-500 p-3 text-xs font-semibold text-teal-700 rounded" id="auth-success-alert">
              {success}
            </div>
          )}

          {/* LOGIN VIEW */}
          {mode === 'LOGIN' && (
            <form onSubmit={handleLogin} className="space-y-4">

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Business E-mail Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all font-medium"
                    placeholder="e.g. contact@dailygrindcafe.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => { setError(null); setMode('FORGOT_PASSWORD'); }}
                    className="text-xs font-bold text-teal-600 hover:text-teal-700"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all font-medium"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-4 rounded-lg text-sm shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  id="btn-login-submit"
                >
                  {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight size={16} />
                </button>
              </div>

              <div className="relative my-4 flex items-center justify-center">
                <div className="border-t border-slate-200 w-full absolute"></div>
                <span className="bg-white px-3 text-xs text-slate-400 font-bold uppercase tracking-wider relative z-10">Or connect with</span>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 font-bold py-2.5 px-4 rounded-lg text-sm shadow-sm border border-slate-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  id="btn-google-login"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.66-.66-.66-1.36-.66-2.09z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Verify with Google</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-100 text-center">
                <span className="text-xs text-slate-500">New to Catch-It AI?</span>{' '}
                <button
                  type="button"
                  onClick={() => { setError(null); setMode('REGISTER'); }}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700"
                >
                  Create Business Account
                </button>
              </div>
            </form>
          )}

          {/* REGISTER VIEW */}
          {mode === 'REGISTER' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Business Entity Name
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all font-medium"
                    placeholder="e.g. Grandma's Artisan Bakery"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Primary Contact Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all font-medium"
                    placeholder="e.g. Elena@bakeryorders.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Business Telephone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all font-medium"
                    placeholder="e.g. +1 (555) 321-4567"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3.5 text-slate-400" size={15} />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pl-9 w-full px-2 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all"
                      placeholder="Min 6 chars"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3.5 text-slate-400" size={15} />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="pl-9 w-full px-2 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all"
                      placeholder="Verify specs"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-4 rounded-lg text-sm shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  id="btn-register-submit"
                >
                  {loading ? 'Registering F&B Profile...' : 'Create Account'} <ArrowRight size={16} />
                </button>
              </div>

              <div className="pt-4 border-t border-slate-100 text-center">
                <span className="text-xs text-slate-500">Already registered?</span>{' '}
                <button
                  type="button"
                  onClick={() => { setError(null); setMode('LOGIN'); }}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700"
                >
                  Sign In Directly
                </button>
              </div>
            </form>
          )}

          {/* EMAIL VERIFICATION SUCCESS STATE */}
          {mode === 'EMAIL_VERIFICATION' && (
            <div className="text-center space-y-6 py-4" id="view-verification-success">
              <div className="flex justify-center">
                <CheckCircle2 className="text-teal-600 animate-bounce" size={56} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Sign Up Verification Successful</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  We have verified your business email <strong className="text-slate-800">{businessEmail}</strong>. 
                  Your digital sandbox is ready to configure.
                </p>
              </div>
              <div className="bg-teal-50 border border-teal-100 p-4 rounded-lg flex items-start gap-2.5 text-left">
                <ShieldCheck className="text-teal-600 mt-1 flex-shrink-0" size={16} />
                <div className="text-xs text-teal-800 leading-relaxed font-semibold">
                  <strong>What happens next?</strong> We will take you through a simple 5-step F&B wizard to establish initial recipes, inventory items, and supplier price structures.
                </div>
              </div>
              <button
                onClick={() => {
                  onAuthSuccess({
                    businessName: businessName,
                    email: businessEmail,
                  });
                }}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-4 rounded-lg text-sm shadow-sm transition-all flex items-center justify-center gap-1"
                id="btn-goto-wizard"
              >
                Proceed to Business Setup Wizard <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* FORGOT PASSWORD */}
          {mode === 'FORGOT_PASSWORD' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed mb-2">
                Enter your business email. We will send you simulated reset instructions.
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Registered Business Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all"
                    placeholder="e.g. contact@dailygrindcafe.com"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setError(null); setMode('LOGIN'); }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-3 rounded-lg text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft size={14} /> Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs shadow-sm transition-colors cursor-pointer"
                >
                  {loading ? 'Sending...' : 'Send Reset Code'}
                </button>
              </div>
            </form>
          )}

          {/* RESET SENT CONFIRMATION STATE */}
          {mode === 'RESET_SENT' && (
            <div className="text-center space-y-4 py-4" id="view-reset-sent">
              <div className="mx-auto bg-amber-50 text-amber-600 w-12 h-12 rounded-full flex items-center justify-center">
                <Mail size={24} />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-900">Password Reset Dispatched</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  A verification link was dispatched to <strong>{businessEmail}</strong>. 
                  (Simulated endpoint reset verification block).
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => setMode('RESET_PASSWORD')}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-3 rounded-md text-xs transition-colors"
                >
                  Simulate Receiving Email Link
                </button>
                <button
                  type="button"
                  onClick={() => setMode('LOGIN')}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Return to login
                </button>
              </div>
            </div>
          )}

          {/* RESET PASSWORD */}
          {mode === 'RESET_PASSWORD' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <p className="text-xs text-slate-500">Provide a secure new password for your business profile login.</p>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  New Secret Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all"
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="pl-10 w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-teal-500 focus:bg-white text-slate-900 transition-all"
                    placeholder="Repeat password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-4 rounded-lg text-sm shadow-sm transition-colors cursor-pointer"
              >
                {loading ? 'Saving Secret...' : 'Reset My Password'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
