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

    // Update mode if URL changes (optional, but good for navigation consistency)
    useEffect(() => {
        if (modeParam === 'signup') setCurrentMode('SIGNUP');
        else if (modeParam === 'login') setCurrentMode('LOGIN');
    }, [modeParam]);

    const handleAuthSuccess = (user: User, token?: string) => {
        // On founder port, the master credentials were already verified —
        // override the role so the user is always routed to /founder,
        // even if their DB role happens to be 'investor'.
        if (isFounderPort) {
            user.role = UserRole.ENTREPRENEUR;
        }

        const userData = JSON.stringify(user);

        // --- MULTI-SUBDOMAIN AUTH STRATEGY ---
        // 1. Keep localStorage for legacy compatibility on the current domain
        localStorage.setItem('user', userData);
        localStorage.setItem('invest_rwanda_user', userData);
        if (token) {
            localStorage.setItem('token', token);
        }

        // 2. Set Cookies securely tied to the wildcard domain 
        // This ensures subdomains can read it
        import('js-cookie').then((Cookies) => {
            const hostname = window.location.hostname;
            const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';

            // Extract base domain for production (works for investrwanda.today and vercel.app)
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

            // Redirect logic based on role - Hard Direct to Subdomains ONLY on custom domains
            if (user.role === UserRole.ENTREPRENEUR) {
                if (!isLocalhost && !hostname.endsWith('.vercel.app')) {
                    window.location.href = `https://founder.${baseDomain}/`;
                } else {
                    navigate('/founder');
                }
            } else if (user.role === UserRole.INVESTOR) {
                if (!isLocalhost && !hostname.endsWith('.vercel.app')) {
                    window.location.href = `https://investor.${baseDomain}/explore`;
                } else {
                    navigate('/explore');
                }
            } else if (user.role === UserRole.ADMIN) {
                navigate('/admin');
            } else {
                navigate('/');
            }
        });
    };

    const handleSignupComplete = (userData: Partial<User>, token?: string) => {
        // Bypass OTP verification and go straight to success/dashboard
        const newUser: User = {
            id: userData.id || Math.random().toString(36).substr(2, 9),
            fullName: userData.fullName || userData.full_name || '',
            email: userData.email || '',
            role: userData.role || initialRole,
            ...userData
        } as User;

        handleAuthSuccess(newUser);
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
                        <h2 className="text-3xl font-bold text-white justify-center items-center p-4 md:p-12 leading-tight mb-6">
                            The smartest way to invest in Rwanda.
                        </h2>
                    </div>
                </div>
            )}

            {/* Form Panel: Full width on founder port, half on main */}
            <div className={`${isFounderPort ? 'w-full' : 'w-full lg:w-1/2'} flex flex-col justify-center items-center p-4 md:p-12 relative gradient-bg overflow-hidden`}>
                {/* Decorative Blur Orbs for background depth */}
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[100px]"></div>

                <main className="w-full max-w-md z-10 transition-all duration-500">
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
                </main>
            </div>
        </div>
    );
};

export default AuthPage;
