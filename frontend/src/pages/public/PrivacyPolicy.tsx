import React from 'react';

const PrivacyPolicy: React.FC = () => {
    return (
        <section className="pt-28 sm:pt-32 md:pt-24 pb-16 sm:pb-24 bg-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10 sm:mb-16">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 tracking-tight mb-4">
                        Privacy Policy
                    </h1>
                    <p className="text-slate-500 font-medium">Last Updated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="prose prose-slate prose-lg max-w-none space-y-12 text-slate-600">

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Introduction</h2>
                        <p>This Privacy Policy explains how InvestRwanda (“Platform”, “We”, “Us”, or “Our”) collects, uses, discloses, and protects your information when you use our curated investment platform designed exclusively for investors.</p>
                        <p>By accessing or using InvestRwanda, you consent to the collection and use of information as described in this policy.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Definitions</h2>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li><strong>Account:</strong> A unique account created for you to access InvestRwanda.</li>
                            <li><strong>Service:</strong> The InvestRwanda platform, dashboards, and related digital services.</li>
                            <li><strong>Personal Data:</strong> Any information that identifies or can identify an individual.</li>
                            <li><strong>Usage Data:</strong> Data collected automatically when using the platform.</li>
                            <li><strong>You:</strong> An investor using the platform.</li>

                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Information We Collect</h2>

                        <h3 className="text-xl font-bold text-slate-900">Personal Data</h3>
                        <p>When registering as an investor, we may collect:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Full name, email address, phone number</li>
                            <li>Country of residence</li>
                            <li>Investment preferences and portfolio details</li>
                            <li>Verification documents, if required</li>
                            <li>Profile photo</li>
                        </ul>
                        <p className="font-bold mt-4">For investors accessing investment opportunities:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Preferences for investment type</li>
                            <li>Records of scheduled meetings and communications</li>
                        </ul>

                        <h3 className="text-xl font-bold text-slate-900 mt-6">Usage Data</h3>
                        <p>We automatically collect information such as:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>IP address, browser type, device type</li>
                            <li>Platform interactions, pages visited, session duration</li>
                            <li>Login timestamps</li>
                        </ul>

                        <h3 className="text-xl font-bold text-slate-900 mt-6">Media & Documents</h3>
                        <p>We may collect uploaded media and documents, including:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Pitch videos and business presentation materials</li>
                            <li>Financial documents provided by curated listings</li>
                            <li>Meeting requests and communications</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">How We Use Your Data</h2>
                        <p>We use your information to:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Provide and maintain the platform</li>
                            <li>Verify investor accounts</li>
                            <li>Approve or review curated investment listings</li>
                            <li>Facilitate communication between investors and project owners</li>
                            <li>Improve platform experience and monitor security</li>
                            <li>Prevent fraud or misuse of the platform</li>
                            <li>Comply with legal and regulatory obligations</li>
                            <li>Send platform updates, notifications, and announcements</li>
                        </ul>
                        <p>We may also use anonymized data for platform analytics and improvements.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Cookies & Tracking Technologies</h2>
                        <p>We use cookies and similar technologies to:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Authenticate users and maintain session security</li>
                            <li>Improve platform performance</li>
                            <li>Analyze usage trends and user engagement</li>
                            <li>Remember your preferences</li>
                        </ul>
                        <p>Disabling cookies may reduce platform functionality.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Data Security</h2>
                        <p>We implement industry-standard security measures including:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Encrypted data transmission</li>
                            <li>Secure server infrastructure</li>
                            <li>Role-based access control and authentication</li>
                            <li>Restricted internal access</li>
                        </ul>
                        <p>However, no system is completely secure.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Your Rights</h2>
                        <p>As an investor, you may:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Access your personal data</li>
                            <li>Correct inaccurate information</li>
                            <li>Delete your account</li>
                            <li>Request data export</li>
                            <li>Withdraw consent where applicable</li>
                        </ul>
                        <p>Requests can be submitted via your account dashboard or by contacting us.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">International Data Transfers</h2>
                        <p>Your data may be processed in Rwanda or in other jurisdictions where our service providers operate. We ensure appropriate safeguards are in place to protect your data.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Children’s Privacy</h2>
                        <p>InvestRwanda is not intended for individuals under 18 years old, and we do not knowingly collect data from minors.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Disclosure for Legal Reasons</h2>
                        <p>We may disclose personal data if required to:</p>
                        <ul className="space-y-3 list-disc pl-5 marker:text-blue-600">
                            <li>Comply with legal obligations or court orders</li>
                            <li>Prevent fraud, illegal activity, or misuse of the platform</li>
                            <li>Protect the rights, property, or safety of users</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Changes to This Privacy Policy</h2>
                        <p>We may update this Privacy Policy periodically. Updated versions will be posted on this page with a revised “Last Updated” date.</p>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-black text-slate-900">Contact Us</h2>
                        <p>If you have questions about this Privacy Policy, please contact:</p>

                        <div className="space-y-4">
                            <div className="flex flex-col">
                            <span className="font-bold text-slate-900">InvestRwanda</span>
                            <span>Kigali, Rwanda</span>
                            </div>

                            <div className="flex flex-col">
                                <span className="font-bold text-slate-900">Email</span>
                                <a href="mailto:investrwanda@gmail.com" className="text-blue-600 hover:underline">investrwanda@gmail.com</a>
                            </div>

                            <div className="flex flex-col">
                                <span className="font-bold text-slate-900">Phone</span>
                                <a href="tel:+250787932359" className="text-blue-600 hover:underline">+250 787 932 359</a>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default PrivacyPolicy;
