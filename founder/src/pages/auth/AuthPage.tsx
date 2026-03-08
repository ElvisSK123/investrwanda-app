import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { UserRole, User } from '../../types';
import LoginView from './components/LoginView';
import SignupView from './components/SignupView';
import ForgotPasswordView from './components/ForgotPasswordView';

type AuthMode = 'LOGIN' | 'SIGNUP' | 'FORGOT_PASSWORD';

const visitRwandaBackground = new URL('./Visit-Rwanda image.jpg', import.meta.url).href;

const AuthPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // In the standalone founder project, we always default to ENTREPRENEUR
    const initialRole = UserRole.ENTREPRENEUR;

    // Determine initial mode from URL
    const modeParam = searchParams.get('mode');
    const [currentMode, setCurrentMode] = useState<AuthMode>(
        modeParam === 'signup' ? 'SIGNUP' : 'LOGIN'
    );

    // Update mode if URL changes
    useEffect(() => {
        if (modeParam === 'signup') setCurrentMode('SIGNUP');
        else if (modeParam === 'login') setCurrentMode('LOGIN');
    }, [modeParam]);

    const handleAuthSuccess = (user: User, token?: string) => {
        // Enforce the ENTREPRENEUR role for this portal
        user.role = UserRole.ENTREPRENEUR;

        const userData = JSON.stringify(user);

        // --- AUTH STORAGE ---
        localStorage.setItem('user', userData);
        localStorage.setItem('invest_rwanda_user', userData);
        if (token) {
            localStorage.setItem('token', token);
        }

        // Set Wildcard Session Cookies
        import('js-cookie').then((Cookies) => {
            const hostname = window.location.hostname;
            const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
            const baseDomain = isLocalhost ? hostname : hostname.split('.').slice(-2).join('.');
            const cookieDomain = isLocalhost ? hostname : `.${baseDomain}`;

            Cookies.default.set('invest_rwanda_user', userData, {
                domain: cookieDomain,
                secure: true,
                sameSite: 'Lax',
                expires: 7
            });

            if (token) {
                Cookies.default.set('invest_rwanda_token', token, {
                    domain: cookieDomain,
                    secure: true,
                    sameSite: 'Lax',
                    expires: 7
                });
            }

            // Always redirect to the founder dashboard in this project
            navigate('/founder');
        });
    };

    const handleSignupComplete = (userData: Partial<User>, token?: string) => {
        const newUser: User = {
            id: userData.id || Math.random().toString(36).substr(2, 9),
            fullName: userData.fullName || userData.full_name || '',
            email: userData.email || '',
            role: UserRole.ENTREPRENEUR,
            ...userData
        } as User;

        handleAuthSuccess(newUser, token);
    };

    return (
        <div className="h-screen w-full flex bg-[#0f172a] overflow-hidden">
            {/* Form Panel: Centered and focused for founders */}
            <div className="w-full flex flex-col justify-center items-center p-4 md:p-12 relative gradient-bg overflow-hidden">
                {/* Decorative Blur Orbs for background depth */}
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[100px]"></div>

                <main className="w-full max-w-md z-10 transition-all duration-500">
                    {currentMode === 'LOGIN' && (
                        <LoginView
                            onSwitchToSignup={() => setCurrentMode('SIGNUP')}
                            onForgotPassword={() => setCurrentMode('FORGOT_PASSWORD')}
                            onSuccess={handleAuthSuccess}
                        />
                    )}
                    {currentMode === 'SIGNUP' && (
                        <SignupView
                            onSwitchToLogin={() => setCurrentMode('LOGIN')}
                            onSignupComplete={handleSignupComplete}
                            initialRole={initialRole}
                        />
                    )}
                    {currentMode === 'FORGOT_PASSWORD' && (
                        <ForgotPasswordView onBackToLogin={() => setCurrentMode('LOGIN')} />
                    )}
                </main>
            </div>
        </div>
    );
};

export default AuthPage;
