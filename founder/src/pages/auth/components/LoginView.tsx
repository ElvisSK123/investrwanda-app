
import React, { useState } from 'react';
import { authService } from '../../../services/authService';
import { UserRole, User } from '../../../types';
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

const MASTER_EMAIL = 'investrwanda@gmail.com';
const MASTER_PASSWORD = 'investrwanda2026';

interface LoginViewProps {
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
  onSuccess: (user: User, token?: string) => void;
  isFounderPort?: boolean;
}

const LoginView: React.FC<LoginViewProps> = ({ onSwitchToSignup, onForgotPassword, onSuccess, isFounderPort }) => {
  const [email, setEmail] = useState(isFounderPort ? MASTER_EMAIL : '');
  const [password, setPassword] = useState(isFounderPort ? MASTER_PASSWORD : '');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // On founder port, enforce master credentials then authenticate via API
    if (isFounderPort) {
      if (email !== MASTER_EMAIL || password !== MASTER_PASSWORD) {
        setError('Invalid credentials. Access restricted to authorised personnel only.');
        return;
      }
      setIsLoading(true);
      try {
        // Try logging in first
        const response = await authService.login({ email, password });
        onSuccess(response.user, response.token);
      } catch (err: any) {
        // If user doesn't exist (401), auto-register the master account
        if (err.response?.status === 401) {
          try {
            const signupResponse = await authService.signup({
              fullName: 'InvestRwanda Admin',
              email: MASTER_EMAIL,
              password: MASTER_PASSWORD,
              role: 'ENTREPRENEUR',
            });
            // Signup already returns a valid token — use it directly
            onSuccess(signupResponse.user, signupResponse.token);
          } catch (signupErr: any) {
            // 409 = account exists but login failed — password may have been changed in DB
            if (signupErr.response?.status === 409) {
              setError('Master account exists but login failed. The password in the database may differ from the default.');
            } else {
              setError(signupErr.response?.data?.error || 'Failed to set up master account. Please try again.');
            }
          }
        } else {
          setError(err.response?.data?.error || 'Login failed. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      onSuccess(response.user, response.token);
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-effect p-8 md:p-10 rounded-[2.5rem] shadow-2xl transition-all duration-500 max-h-[95vh] flex flex-col justify-center border border-white/10 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-6">
        {isFounderPort ? (
          <>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg mx-auto mb-3">R</div>
            <h1 className="text-2xl font-bold text-white mb-1">External Portal</h1>
            <p className="text-blue-200/60 text-xs font-medium tracking-widest uppercase">Invest Rwanda · Management Access</p>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-white mb-1">Login</h1>
            <p className="text-blue-200/60 text-sm">Enter your credentials below!</p>
          </>
        )}
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative group">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 group-focus-within:text-blue-300 transition-colors" />
          <input
            type="email"
            required
            placeholder="Email Address"
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-blue-200/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={isFounderPort}
          />
        </div>

        <div className="space-y-1">
          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 group-focus-within:text-blue-300 transition-colors" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Password"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-12 text-white placeholder-blue-200/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:bg-white/10 transition-all text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-300 transition-colors"
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
          {!isFounderPort && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors font-medium"
              >
                Forgot password?
              </button>
            </div>
          )}
        </div>

        <button
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 text-sm"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              {isFounderPort ? 'Access Portal' : 'Login'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      {!isFounderPort && (
        <>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-900 px-3 py-0.5 rounded-full text-[10px] font-bold tracking-widest text-blue-200/60 border border-white/10 uppercase">OR</span>
            </div>
          </div>

          <button
            type="button"
            disabled
            className="w-full bg-white/5 border border-white/10 text-white/40 font-medium py-2.5 rounded-xl cursor-not-allowed flex items-center justify-center gap-3 mb-6 text-sm"
          >
            <img src="https://www.gstatic.com/images/branding/googleg/1x/googleg_standard_color_128dp.png" className="w-4 h-4 opacity-40" alt="Google" />
            Continue with Google
          </button>

          <div className="text-center">
            <p className="text-blue-200/50 text-xs mb-1">
              Don't have an account yet?
            </p>
            <button onClick={onSwitchToSignup} className="text-blue-400 font-bold hover:underline text-base">
              Signup
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default LoginView;
