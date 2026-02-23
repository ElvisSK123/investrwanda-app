import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { UserRole, User } from '../../types';
import LoginView from './components/LoginView';
import SignupView from './components/SignupView';
import ForgotPasswordView from './components/ForgotPasswordView';
import OTPVerificationView from './components/OTPVerificationView';

type AuthMode = 'LOGIN' | 'SIGNUP' | 'FORGOT_PASSWORD' | 'VERIFY_OTP';

const visitRwandaBackground = new URL('./Visit-Rwanda image.jpg', import.meta.url).href;

const AuthPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // Determine initial role from URL or Port
    const roleParam = searchParams.get('role');
    const isFounderPort = window.location.port === '20003';

    // If on founder port, default to ENTREPRENEUR; otherwise check roleParam or default to INVESTOR
    const initialRole = isFounderPort
        ? UserRole.ENTREPRENEUR
        : (roleParam === 'entrepreneur' ? UserRole.ENTREPRENEUR : UserRole.INVESTOR);

    // Determine initial mode from URL
    const modeParam = searchParams.get('mode');
    const [currentMode, setCurrentMode] = useState<AuthMode>(
        modeParam === 'signup' ? 'SIGNUP' : 'LOGIN'
    );
    const [pendingUser, setPendingUser] = useState<Partial<User> | null>(null);

    // Update mode if URL changes (optional, but good for navigation consistency)
    useEffect(() => {
        if (modeParam === 'signup') setCurrentMode('SIGNUP');
        else if (modeParam === 'login') setCurrentMode('LOGIN');
    }, [modeParam]);

    const handleAuthSuccess = (user: User) => {
        // On founder port, the master credentials were already verified —
        // override the role so the user is always routed to /founder,
        // even if their DB role happens to be 'investor'.
        if (isFounderPort) {
            user.role = UserRole.ENTREPRENEUR;
        }

        // Store user data in localStorage using both legacy and new keys for compatibility
        const userData = JSON.stringify(user);
        localStorage.setItem('user', userData);
        localStorage.setItem('invest_rwanda_user', userData);

        // Token is now set by authService.login() / authService.signup() — no fake fallback needed

        // Redirect logic based on role
        if (user.role === UserRole.ENTREPRENEUR) {
            navigate('/founder');
        } else if (user.role === UserRole.INVESTOR) {
            navigate('/investor');
        } else if (user.role === UserRole.ADMIN) {
            navigate('/admin');
        } else {
            navigate('/');
        }
    };

    const handleSignupComplete = (userData: Partial<User>) => {
        // Ensure the role is preserved
        setPendingUser(userData);
        setCurrentMode('VERIFY_OTP');
    };

    const handleOTPVerified = () => {
        if (pendingUser) {
            // pendingUser is now the full user object from the backend (via SignupView)
            // No need to mock if id exists
            const newUser: User = {
                id: pendingUser.id || Math.random().toString(36).substr(2, 9),
                fullName: pendingUser.fullName || pendingUser.full_name || '',
                email: pendingUser.email || '',
                role: pendingUser.role || initialRole,
                ...pendingUser
            } as User;
            handleAuthSuccess(newUser);
        }
    };

    return (
        <div className="h-screen w-full flex bg-[#0f172a] overflow-hidden">
            {/* Left Panel: Hidden on founder port */}
            {!isFounderPort && (
                <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center p-16">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                            backgroundImage: `url("${visitRwandaBackground}")`,
                        }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/90 via-blue-900/60 to-transparent"></div>
                    </div>

                    <div className="relative z-10 max-w-lg">
                        <div className="flex items-center gap-3 mb-12">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-bold text-blue-900 text-2xl shadow-xl">R</div>
                            <span className="font-bold text-2xl tracking-tighter bg-gradient-to-r from-blue-400 to-black bg-clip-text text-transparent">Invest Rwanda</span>
                        </div>

                        <h2 className="text-5xl font-bold text-white leading-tight mb-6">
                            The smartest way to invest in Rwanda.
                        </h2>

                        <div className="flex gap-4">
                            <div className="w-12 h-1 bg-white/20 rounded-full"></div>
                            <div className="w-4 h-1 bg-white/40 rounded-full"></div>
                            <div className="w-4 h-1 bg-white/40 rounded-full"></div>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Panel: Full width on founder port, half on main */}
            <div className={`${isFounderPort ? 'w-full' : 'w-full lg:w-1/2'} flex flex-col justify-center items-center p-4 md:p-12 relative gradient-bg overflow-hidden`}>
                {/* Decorative Blur Orbs for background depth */}
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[100px]"></div>

                <main className="w-full max-w-md z-10 overflow-hidden">
                    {currentMode === 'LOGIN' && (
                        <LoginView
                            onSwitchToSignup={() => setCurrentMode('SIGNUP')}
                            onForgotPassword={() => setCurrentMode('FORGOT_PASSWORD')}
                            onSuccess={handleAuthSuccess}
                            isFounderPort={isFounderPort}
                        />
                    )}
                    {currentMode === 'SIGNUP' && (
                        <SignupView
                            onSwitchToLogin={() => setCurrentMode('LOGIN')}
                            onSignupComplete={handleSignupComplete}
                            initialRole={initialRole}
                            isFounderPort={isFounderPort}
                        />
                    )}
                    {currentMode === 'FORGOT_PASSWORD' && (
                        <ForgotPasswordView onBackToLogin={() => setCurrentMode('LOGIN')} />
                    )}
                    {currentMode === 'VERIFY_OTP' && (
                        <OTPVerificationView onVerified={handleOTPVerified} />
                    )}
                </main>
            </div>
        </div>
    );
};

export default AuthPage;
