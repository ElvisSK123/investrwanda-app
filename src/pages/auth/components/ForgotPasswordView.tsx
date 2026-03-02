
import React, { useState } from 'react';
import { Mail, ArrowLeft, Send } from 'lucide-react';

interface ForgotPasswordViewProps {
  onBackToLogin: () => void;
}

const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({ onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
  };

  return (
    <div className="glass-effect p-8 md:p-10 rounded-[2.5rem] shadow-2xl text-center border border-white/10 animate-in fade-in zoom-in-95 duration-500">
      {!isSent ? (
        <>
          <h2 className="text-2xl font-bold text-white mb-4">Reset Password</h2>
          <p className="text-blue-200/60 text-sm mb-8">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          <form onSubmit={handleReset} className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
              <input
                type="email"
                required
                placeholder="Email Address"
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2">
              Send Reset Link
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      ) : (
        <div className="animate-in zoom-in duration-300">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-400">
            <Send className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">Email Sent!</h2>
          <p className="text-blue-200/60 text-sm mb-8">
            Check your email for the link sent to reset your password. If you don't see it, check your spam folder.
          </p>
        </div>
      )}

      <button onClick={onBackToLogin} className="mt-8 text-blue-400 font-medium flex items-center justify-center gap-2 mx-auto hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Back to Login
      </button>
    </div>
  );
};

export default ForgotPasswordView;
