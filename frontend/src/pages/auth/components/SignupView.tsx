
import React, { useState } from 'react';
import { authService } from '../../../services/authService';
import { UserRole, User } from '../../../types';
import { MapPin, User as UserIcon, Briefcase, Mail, Building, ArrowLeft, ArrowRight, CheckCircle, Eye, EyeOff, Lock } from 'lucide-react';
import { COUNTRIES } from '../../../utils/countries';
import { ConfirmModal } from '../../../components/ConfirmModal';
// ... existing imports ...
// (Note: I'll adjust the imports in the actual replace call below)

interface SignupViewProps {
  onSwitchToLogin: () => void;
  onSignupComplete: (userData: Partial<User>, token?: string) => void;
  initialRole?: UserRole;
  isFounderPort?: boolean;
}

const SignupView: React.FC<SignupViewProps> = ({ onSwitchToLogin, onSignupComplete, initialRole, isFounderPort }) => {
  const [step, setStep] = useState(1);
  const [showCountryList, setShowCountryList] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>(isFounderPort ? UserRole.ENTREPRENEUR : (initialRole || UserRole.INVESTOR));
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    country: '',
    businessName: '',
    sector: '',
    businessLocation: ''
  });

  // Confirmation Modals State
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: React.ReactNode;
    type: 'danger' | 'warning' | 'info' | 'success';
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    onConfirm: () => { }
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = async () => {
    if (step === 1) setStep(2);
    else if (step === 2) {
      try {
        const response = await authService.signup({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          role: role,
          location: formData.country,
          phone: formData.phone,
          businessName: formData.businessName,
          sector: formData.sector
        });

        // Pass full user data and token to completion handler
        onSignupComplete(response.user as Partial<User>, response.token);
      } catch (error: any) {
        console.error('Signup failed:', error);

        if (error.response?.status === 409) {
          setConfirmModalConfig({
            isOpen: true,
            title: "Already Registered",
            message: "This email is already registered. Please log in instead to access your account.",
            type: "warning",
            confirmText: "Log In",
            onConfirm: () => {
              setConfirmModalConfig(prev => ({ ...prev, isOpen: false }));
              onSwitchToLogin();
            }
          });
          return;
        }

        const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Signup failed. Please try again.';
        setConfirmModalConfig({
          isOpen: true,
          title: "Signup Error",
          message: errorMessage,
          type: "danger",
          confirmText: "Try Again",
          onConfirm: () => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))
        });
      }
    }
  };

  const allRoles = [
    {
      id: UserRole.INVESTOR,
      label: 'Investor',
      desc: 'Discover opportunities in Rwanda',
      icon: <Briefcase className="w-5 h-5" />
    },

  ];

  // On the main public port, only investors can sign up. Entrepreneurs use the External Portal.
  const roles = isFounderPort ? allRoles : allRoles.filter(r => r.id === UserRole.INVESTOR);

  return (
    <div className="glass-effect p-8 md:p-10 rounded-[2.5rem] shadow-2xl transition-all duration-500 max-h-[98vh] flex flex-col w-full border border-white/10">
      <div className="flex items-center gap-3 mb-3">
        {step > 1 && (
          <button onClick={() => setStep(step - 1)} className="p-1 hover:bg-white/5 rounded-full text-blue-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white tracking-tight">Create Account</h1>
          <div className="flex gap-1 mt-1.5">
            <div className={`h-1 flex-1 rounded-full transition-all duration-500 ${step >= 1 ? 'bg-blue-500' : 'bg-white/10'}`}></div>
            <div className={`h-1 flex-1 rounded-full transition-all duration-500 ${step >= 2 ? 'bg-blue-500' : 'bg-white/10'}`}></div>
          </div>
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-500">
          {!isFounderPort && (
            <>
              <p className="text-blue-200/50 text-[9px] font-bold tracking-[0.2em] uppercase ml-1">I am an...</p>

              <div className="grid grid-cols-1 gap-2">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={`p-3 rounded-[1.5rem] flex items-center gap-3 text-left transition-all border-2 ${role === r.id
                      ? 'bg-blue-600/20 border-blue-500/50 shadow-lg shadow-blue-500/5'
                      : 'bg-white/5 border-white/5 hover:border-white/10'
                      }`}
                  >
                    <div className={`p-2 rounded-xl ${role === r.id ? 'bg-blue-500 text-white' : 'bg-white/10 text-blue-400'}`}>
                      {r.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-bold text-sm leading-tight">{r.label}</h3>
                      <p className="text-blue-200/40 text-[10px] leading-tight">{r.desc}</p>
                    </div>
                    {role === r.id && <CheckCircle className="w-4 h-4 text-blue-500 shrink-0" />}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="space-y-2 pt-1">
            <div className="relative group">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 group-focus-within:text-blue-300 transition-colors" />
              <input
                name="fullName"
                placeholder="Full Name"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 text-white placeholder-blue-200/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white/10 transition-all"
                value={formData.fullName}
                onChange={handleInputChange}
              />
            </div>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 group-focus-within:text-blue-300 transition-colors" />
              <input
                name="email"
                type="email"
                placeholder="Email Address"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 text-white placeholder-blue-200/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white/10 transition-all"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 group shadow-lg shadow-blue-600/20 text-sm mt-1"
          >
            Continue
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="grid grid-cols-1 gap-2">
            {/* Custom Searchable Country Dropdown */}
            <div className="relative group">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 group-focus-within:text-blue-300 transition-colors z-10" />

              <div className="relative">
                <input
                  type="text"
                  placeholder="Search Country / Location..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white/10 transition-all placeholder-blue-200/20"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  onFocus={() => setShowCountryList(true)}
                />

                {showCountryList && (
                  <div className="absolute top-full left-0 right-0 mt-2 max-h-48 overflow-y-auto bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-50 py-2 scrollbar-thin scrollbar-thumb-white/10">
                    {COUNTRIES.filter(c => c.toLowerCase().includes(formData.country.toLowerCase())).length > 0 ? (
                      COUNTRIES.filter(c => c.toLowerCase().includes(formData.country.toLowerCase())).map(country => (
                        <button
                          key={country}
                          className="w-full px-5 py-2.5 text-left text-sm text-blue-100 hover:bg-blue-600/20 hover:text-white transition-colors flex items-center justify-between group/item"
                          onClick={() => {
                            setFormData({ ...formData, country });
                            setShowCountryList(false);
                          }}
                        >
                          {country}
                          {formData.country === country && <CheckCircle className="w-3 h-3 text-blue-500" />}
                        </button>
                      ))
                    ) : (
                      <div className="px-5 py-3 text-xs text-blue-200/30 italic text-center">No results found</div>
                    )}
                  </div>
                )}
              </div>

              {/* Overlay to close dropdown when clicking outside simplified for this view */}
              {showCountryList && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowCountryList(false)}
                ></div>
              )}
            </div>

            <input
              name="phone"
              placeholder="Phone Number"
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 px-4 text-white text-sm"
              value={formData.phone}
              onChange={handleInputChange}
            />
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 group-focus-within:text-blue-300 transition-colors" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-10 pr-12 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white/10 transition-all"
                value={formData.password}
                onChange={handleInputChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-300 transition-colors p-1"
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-2xl transition-all shadow-xl shadow-blue-600/20 mt-2 text-sm"
          >
            Create {isFounderPort ? 'Entrepreneur' : (role.charAt(0) + role.slice(1).toLowerCase())} Account
          </button>
        </div>
      )}

      <div className="text-center mt-4">
        <p className="text-blue-200/40 text-[10px] mb-0.5">
          Already have an account?
        </p>
        <button onClick={onSwitchToLogin} className="text-blue-400 font-bold hover:underline text-sm transition-all">
          Log in
        </button>
      </div>

      {/* Confirmation Modal Overlay */}
      <ConfirmModal
        isOpen={confirmModalConfig.isOpen}
        onClose={() => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModalConfig.onConfirm}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        type={confirmModalConfig.type}
        confirmText={confirmModalConfig.confirmText}
        cancelText={confirmModalConfig.cancelText}
      />
    </div>
  );
};

export default SignupView;
