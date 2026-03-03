import React from 'react';
import { Link } from 'react-router-dom';

const TermsAndConditions: React.FC = () => {
    return (
        <section className="pt-28 sm:pt-32 md:pt-24 pb-16 sm:pb-24 bg-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10 sm:mb-16">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 tracking-tight mb-4">
                        Terms and Conditions
                    </h1>
                    <p className="text-slate-500 font-medium">Last Updated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="prose prose-slate prose-lg max-w-none space-y-12 text-slate-600">

                    <div className="space-y-4">
                        <p>Welcome to InvestRwanda, an investment platform operating in the Republic of Rwanda. These Terms govern your use of the platform, dashboards, and related services (collectively, the “Service”).</p>
                        <p>By accessing InvestRwanda, you agree to these Terms. If you do not agree, you must not use the Service.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Acceptance of Terms</h2>
                        <p>By registering as an investor, you confirm that you have read, understood, and agreed to these Terms. Use of the platform constitutes a legally binding agreement between you and InvestRwanda.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Eligibility</h2>
                        <p>To use InvestRwanda:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>You must be at least 18 years old.</li>
                            <li>You must have legal capacity to enter into binding agreements.</li>
                            <li>You must comply with all applicable financial and investment regulations.</li>
                            <li>InvestRwanda may request identity verification at any time.</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Nature of the Platform</h2>
                        <p>InvestRwanda is a curated investment platform:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>The platform only lists verified business and asset-backed opportunities sourced and structured by the founder.</li>
                            <li>All listings are pre-structured deals.</li>
                            <li>You are responsible for making your own investment decisions.</li>
                        </ul>
                        <p className="font-bold">Important:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>InvestRwanda does not guarantee returns.</li>
                            <li>The platform does not act as a financial advisor.</li>
                            <li>Accuracy of information is provided as-is by the founder and supporting data.</li>
                            <li>All investment decisions are made at your own risk.</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Investor Accounts</h2>
                        <h3 className="text-xl font-bold text-slate-900">A. Account Creation</h3>
                        <p>To register, you must provide:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Full Name</li>
                            <li>Email Address</li>
                            <li>Phone Number</li>
                            <li>Verification documents if requested</li>
                        </ul>

                        <h3 className="text-xl font-bold text-slate-900 mt-6">B. Account Responsibility</h3>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Keep your login credentials secure.</li>
                            <li>All activity under your account is your responsibility.</li>
                            <li>Report unauthorized access immediately.</li>
                            <li>Accounts may be suspended for fraud, misrepresentation, or policy violations.</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Investment Flow and Execution</h2>
                        <p>To protect you and the platform:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Investments are made directly to the business or project entity, or via escrow if agreed.</li>
                            <li>InvestRwanda does not hold or manage investment funds at the early stage.</li>
                            <li>The founder curates, structures, and facilitates the deal but does not guarantee returns.</li>
                            <li>For land or projects, investors own the assets and fund construction directly; InvestRwanda only facilitates and manages project information.</li>
                            <li>All investments carry risk, including potential capital loss.</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Investor Responsibilities</h2>
                        <p>As an investor, you agree to:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Conduct independent due diligence before investing.</li>
                            <li>Comply with all applicable laws and regulations.</li>
                            <li>Avoid misrepresenting your funding commitments.</li>
                            <li>Not use the platform for unlawful activities.</li>
                            <li>Acknowledge that InvestRwanda does not provide investment advice.</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Platform Content</h2>
                        <p>InvestRwanda may provide:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Business summaries</li>
                            <li>Financial projections</li>
                            <li>Market analysis</li>
                            <li>Pitch images and videos</li>
                        </ul>
                        <p>All content is for informational purposes only. Users may not reproduce platform content without permission.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Risk Acknowledgement</h2>
                        <p>By using the platform, you acknowledge:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>All investments carry risk, including total loss of capital.</li>
                            <li>Returns are not guaranteed.</li>
                            <li>InvestRwanda and the founder are deal facilitators only.</li>
                            <li>You must perform your own independent assessment before investing.</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Intellectual Property</h2>
                        <p>All platform content, design, and software are owned by InvestRwanda or its licensors. Users may not copy or distribute any content without written permission.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Privacy</h2>
                        <p>Use of the platform is governed by our <Link to="/home/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</Link>, which explains how we collect, store, and use your personal data.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Termination</h2>
                        <p>InvestRwanda may suspend or terminate investor accounts for:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Violation of these Terms</li>
                            <li>Fraudulent or unlawful activity</li>
                            <li>Regulatory compliance</li>
                        </ul>
                        <p>Investors may request account deletion at any time.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Indemnification</h2>
                        <p>You agree to indemnify InvestRwanda and the founder from any claims, losses, or legal expenses arising from:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Use of the platform</li>
                            <li>Violation of these Terms</li>
                            <li>Violation of any law</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Governing Law</h2>
                        <p>These Terms are governed by the laws of the Republic of Rwanda. Any disputes shall be resolved in Rwandan courts unless agreed otherwise.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Changes to Terms</h2>
                        <p>InvestRwanda may update these Terms periodically. Continued use constitutes acceptance of the revised Terms.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Contact Information</h2>
                        <p>For legal inquiries or support:</p>
                        <div className="flex flex-col space-y-1">
                            <span className="font-bold text-slate-900">InvestRwanda</span>
                            <span>Kigali, Rwanda</span>
                            <span>Email: <a href="mailto:investrwanda@gmail.com" className="text-blue-600 hover:underline">investrwanda@gmail.com</a></span>
                            <span>Phone: <a href="tel:+250787932359" className="text-blue-600 hover:underline">+250 787 932 359</a></span>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default TermsAndConditions;
