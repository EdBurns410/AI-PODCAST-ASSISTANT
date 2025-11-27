import React, { useState, useEffect } from 'react';
import type { OnboardingData } from '../types';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onLogin: (credentials: { email: string; pass: string }) => Promise<string | null>;
  onSignUp: (credentials: { email: string; pass: string }, onboardingData: OnboardingData) => Promise<string | null>;
  onboardingData: OnboardingData | null;
}

const SocialButton: React.FC<{ provider: string, icon: React.ReactNode }> = ({ provider, icon }) => (
    <button className="w-full flex items-center justify-center space-x-3 py-2.5 px-4 border border-gray-600 rounded-lg hover:bg-gray-700/50 transition-colors">
        {icon}
        <span className="font-semibold text-gray-200">Continue with {provider}</span>
    </button>
);


const AuthPage: React.FC<AuthPageProps> = ({ mode, onLogin, onSignUp, onboardingData }) => {
  const [isLogin, setIsLogin] = useState(mode === 'login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    setIsLogin(mode === 'login');
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    let authError: string | null = null;
    if (isLogin) {
      authError = await onLogin({ email, pass: password });
    } else {
      if (!onboardingData) {
        setError("Something went wrong. Please start the onboarding process again.");
        setIsLoading(false);
        return;
      }
      authError = await onSignUp({ email, pass: password }, onboardingData);
    }
    
    if (authError) {
      setError(authError);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white">{isLogin ? 'Welcome Back' : 'Create Your Account'}</h2>
            <p className="text-gray-400">{isLogin ? 'Log in to access your dashboard.' : 'One final step to save your personalized Orbit.'}</p>
        </div>
        
        {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4 text-sm">
                {error}
            </div>
        )}

        <div className="space-y-3 mb-4">
             <SocialButton provider="Google" icon={<svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.657-3.356-11.303-7.962l-6.571 4.819C9.656 39.663 16.318 44 24 44z"></path><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.012 36.49 44 30.651 44 24c0-1.341-.138-2.65-.389-3.917z"></path></svg>} />
        </div>

        <div className="flex items-center my-6">
            <hr className="flex-grow border-t border-gray-600" />
            <span className="mx-4 text-xs font-semibold text-gray-500">OR</span>
            <hr className="flex-grow border-t border-gray-600" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition" />
          </div>
          <button type="submit" disabled={isLoading}
            className="w-full bg-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-indigo-500 transition disabled:bg-gray-600">
            {isLoading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign Up & Launch')}
          </button>
        </form>

        <div className="text-center mt-6">
          <button onClick={() => { setIsLogin(!isLogin); setError(null); }} className="text-sm text-indigo-400 hover:underline">
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Log In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;