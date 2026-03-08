import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Check } from 'lucide-react';

interface FAQItemProps {
    question: string;
    answer: string;
    isOpen: boolean;
    onClick: () => void;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer, isOpen, onClick }) => {
    return (
        <div className="mb-3">
            <div
                onClick={onClick}
                className={`w-full flex flex-col rounded-[0.9rem] border transition-all duration-500 cursor-pointer overflow-hidden ${isOpen
                    ? 'border-blue-600 bg-white shadow-lg shadow-blue-500/5'
                    : 'border-slate-100 bg-white hover:border-slate-200 shadow-sm'
                    }`}
            >
                {/* Question Header */}
                <div className="flex items-center justify-between py-4 px-6 sm:px-8">
                    <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 transition-all duration-300 ${isOpen ? 'bg-blue-600 border-blue-600 text-white' : 'border-blue-600/30 text-blue-600'
                            }`}>
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                        </div>
                        <span className={`text-sm sm:text-base font-semibold tracking-tight transition-colors duration-300 ${isOpen ? 'text-blue-600' : 'text-slate-900'
                            }`}>
                            {question}
                        </span>
                    </div>
                    <div className={`transition-all duration-300 ${isOpen ? 'text-blue-600' : 'text-slate-400'}`}>
                        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                </div>

                {/* Answer Content */}
                <div
                    className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[500px] opacity-100 pb-7 px-6 sm:px-16' : 'max-h-0 opacity-0'
                        }`}
                >
                    <div className="pt-1 border-t border-slate-50">
                        <p className="text-slate-600 font-medium leading-relaxed text-xs sm:text-sm max-w-2xl mt-4">
                            {answer}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const FAQ: React.FC = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const faqs = [
        {
            question: "What services does Investrwanda provide?",
            answer: "Investrwanda connects investors with investment opportunities in Rwanda and provides professional project management, advisory, and end-to-end coordination to ensure successful execution."
        },
        {
            question: "How can I browse investment opportunities?",
            answer: "After creating an investor account, you can explore available projects on the Browse Projects page. Each listing includes detailed business plans, capital requirements, risk levels, and expected returns to support informed decision-making."
        },
        {
            question: "How do I get started as an investor?",
            answer: "Sign up, review project documentation, and book a meeting with the assigned project manager to discuss strategy, structure, and next steps before committing capital."
        },
        {
            question: "Is Investrwanda reliable and secure?",
            answer: "Yes. Investrwanda does not hold investor funds. Investment capital is paid directly to project owners or contractors. The platform ensures transparency through verified documentation, structured reporting, and professional oversight."
        },
        {
            question: "Who can invest on Investrwanda?",
            answer: "Both local and international investors can participate, provided they meet the minimum requirements for each listed project."
        },
        {
            question: "Can I invest in multiple projects at the same time?",
            answer: "Yes. Investrwanda allows you to browse and invest in multiple projects simultaneously, with each investment tracked separately in your personalized dashboard for easy management."
        }
    ];

    return (
        <section className="py-16 sm:py-24 bg-white px-4">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-12 space-y-3">
                    <h2 className="text-blue-600 font-black tracking-widest text-[10px] uppercase inline-block bg-blue-50 px-3 py-1 rounded-md mb-2">
                        FAQ
                    </h2>
                    <h3 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tighter leading-tight">
                        Frequently Asked Questions
                    </h3>
                    <p className="text-slate-500 font-medium text-sm sm:text-base">
                        Have questions? We've got answers.
                    </p>
                </div>

                <div className="space-y-3">
                    {faqs.map((faq, index) => (
                        <FAQItem
                            key={index}
                            question={faq.question}
                            answer={faq.answer}
                            isOpen={openIndex === index}
                            onClick={() => setOpenIndex(openIndex === index ? null : index)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FAQ;
