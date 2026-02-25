import React, { useState } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';

interface OTPVerificationViewProps {
    onVerified: () => void;
}

const OTPVerificationView: React.FC<OTPVerificationViewProps> = ({ onVerified }) => {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const handleChange = (element: HTMLInputElement, index: number) => {
        if (isNaN(Number(element.value))) return false;

        setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

        // Focus next input
        if (element.nextSibling) {
            (element.nextSibling as HTMLInputElement).focus();
        }
    };

    const handleVerify = () => {
        // Mock verification
        onVerified();
    };

    return (
        <div className="glass-effect p-8 md:p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700 border border-white/10">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-400">
                    <CheckCircle className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Verify Email</h2>
                <p className="text-blue-200/60 text-sm leading-relaxed">
                    We sent a verification code to your email. Enter the code below to continue.
                </p>
            </div>

            <div className="flex justify-center gap-2 mb-8">
                {otp.map((data, index) => (
                    <input
                        className="w-10 h-12 rounded-xl bg-white/5 border border-white/10 text-center text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                        type="text"
                        name="otp"
                        maxLength={1}
                        key={index}
                        value={data}
                        onChange={(e) => handleChange(e.target, index)}
                        onFocus={(e) => e.target.select()}
                    />
                ))}
            </div>

            <button
                onClick={handleVerify}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] mb-4"
            >
                Verify Code
            </button>

            <p className="text-center text-blue-200/40 text-xs">
                Didn't receive code? <button className="text-blue-400 font-bold hover:underline">Resend</button>
            </p>
        </div>
    );
};

export default OTPVerificationView;
