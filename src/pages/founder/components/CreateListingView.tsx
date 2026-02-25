import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Rocket, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { InvestmentFormData, Step, Listing } from '../types';
import BasicInfoForm from './BasicInfoForm';
import ProjectDetailsForm from './ProjectDetailsForm';
import FinancialsForm from './FinancialsForm';
import MediaDocsForm from './MediaDocsForm';
import { listingService } from '../../../services/listingService';
import { uploadService } from '../../../services/uploadService';

interface CreateListingViewProps {
    onBack: () => void;
    editListing?: Listing;
}

const INITIAL_DATA: InvestmentFormData = {
    title: '',
    investmentType: 'Startup',
    category: '',
    location: '',
    province: '',
    district: '',
    sector: '',
    cell: '',
    village: '',
    capitalRequired: '',
    minimumInvestment: '',
    expectedRoi: '',
    investmentDuration: '',
    valuation: '',
    riskLevel: 'Medium',
    executiveSummary: '',
    problem: '',
    solution: '',
    whyThisOpportunity: '',
    competitiveAdvantage: '',
    productDescription: '',
    marketOpportunity: '',
    expansionVision: '',
    structureType: '',
    revenueYear1: '',
    revenueYear2: '',
    revenueYear3: '',
    growth: '',
    margin: '',
    forecast: '',
    performanceSummary: '',
    breakEvenTimeline: '',
    useOfFunds: '',
    reportingFrequency: '',
    coverImage: null,
    galleryImages: [],
    landPhotos: [],
    pitchVideo: null,
    walkthroughVideo: null,
    founderVideo: null,
    businessPlan: null,
    financialModel: null,
    permits: null
};

const CreateListingView: React.FC<CreateListingViewProps> = ({ onBack, editListing }) => {
    const [step, setStep] = useState<Step>(Step.BasicInfo);
    const [formData, setFormData] = useState<InvestmentFormData>(INITIAL_DATA);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isFirstLoad, setIsFirstLoad] = useState(true);

    // Populate form data if editing
    React.useEffect(() => {
        if (editListing && isFirstLoad) {
            console.log('Populating edit data:', editListing);
            setFormData({
                ...INITIAL_DATA,
                title: editListing.title || '',
                investmentType: editListing.investmentType || 'Startup',
                category: editListing.category || '',
                location: editListing.locationString || '',
                province: editListing.location?.province || '',
                district: editListing.location?.district || '',
                sector: editListing.location?.sector || '',
                cell: editListing.location?.cell || '',
                village: editListing.location?.village || '',
                capitalRequired: editListing.fundingNeeded || editListing.asking || '',
                minimumInvestment: editListing.minimumInvestment || '',
                expectedRoi: editListing.expectedRoi || editListing.roi?.toString() || '',
                investmentDuration: editListing.duration || '',
                valuation: editListing.valuation || '',
                riskLevel: (editListing.riskLevel as any) || 'Medium',
                executiveSummary: editListing.description || '',
                problem: editListing.problem || editListing.problemSolution || '',
                solution: editListing.solution || '',
                whyThisOpportunity: editListing.valueProposition || '',
                competitiveAdvantage: editListing.competitiveAdvantage || '',
                productDescription: editListing.productDescription || '',
                marketOpportunity: editListing.marketOpportunity || '',
                expansionVision: editListing.expansionVision || '',
                structureType: editListing.structureType || '',
                revenueYear1: editListing.revenueYear1 || '',
                revenueYear2: editListing.revenueYear2 || '',
                revenueYear3: editListing.revenueYear3 || '',
                growth: editListing.financials?.growth || '',
                margin: editListing.financials?.margin || '',
                forecast: editListing.financials?.forecast || '',
                performanceSummary: editListing.financials?.performanceSummary || '',
                breakEvenTimeline: editListing.breakEvenTimeline || '',
                useOfFunds: editListing.useOfFunds || '',
                reportingFrequency: editListing.reportingFrequency || '',
            });
            setIsFirstLoad(false);
        }
    }, [editListing, isFirstLoad]);
    const updateFormData = (data: Partial<InvestmentFormData>) => {
        setFormData(prev => ({ ...prev, ...data }));
    };

    const handleNext = () => {
        if (step < 4) setStep(prev => (prev + 1) as Step);
    };

    const handleBack = () => {
        if (step > 1) setStep(prev => (prev - 1) as Step);
        else onBack();
    };

    const handleSaveDraft = async () => {
        try {
            setIsSubmitting(true);
            const apiData = {
                ...formData,
                status: 'Draft'
            };
            await listingService.saveDraft(apiData as any);
            alert('Draft saved successfully!');
            onBack();
        } catch (error) {
            console.error('Failed to save draft:', error);
            alert('Failed to save draft. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async () => {
        try {
            setIsSubmitting(true);

            // 1. Upload Media & Documents
            let coverImageUrl = '';
            if (formData.coverImage) {
                const uploadRes = await uploadService.uploadImages([formData.coverImage]);
                if (uploadRes.success) coverImageUrl = uploadRes.files[0].url;
            }

            let galleryUrls: string[] = [];
            if (formData.galleryImages.length > 0) {
                const uploadRes = await uploadService.uploadImages(formData.galleryImages);
                if (uploadRes.success) galleryUrls = uploadRes.files.map(f => f.url);
            }

            let pitchVideoUrl = '';
            if (formData.pitchVideo) {
                const uploadRes = await uploadService.uploadVideos([formData.pitchVideo]);
                if (uploadRes.success) pitchVideoUrl = uploadRes.files[0].url;
            }

            // Document Uploads
            let businessPlanUrl = '';
            if (formData.businessPlan) {
                const uploadRes = await uploadService.uploadDocuments([formData.businessPlan]);
                if (uploadRes.success) businessPlanUrl = uploadRes.files[0].url;
            }

            let financialModelUrl = '';
            if (formData.financialModel) {
                const uploadRes = await uploadService.uploadDocuments([formData.financialModel]);
                if (uploadRes.success) financialModelUrl = uploadRes.files[0].url;
            }

            let permitsUrl = '';
            if (formData.permits) {
                const uploadRes = await uploadService.uploadDocuments([formData.permits]);
                if (uploadRes.success) permitsUrl = uploadRes.files[0].url;
            }

            // 2. Prepare API Data
            const apiData = {
                title: formData.title,
                category: formData.category,
                investmentType: formData.investmentType,
                province: formData.province,
                district: formData.district,
                sector: formData.sector,
                cell: formData.cell,
                village: formData.village,
                cityArea: formData.location,
                minimumInvestment: formData.minimumInvestment,
                duration: formData.investmentDuration,
                fundingNeeded: formData.capitalRequired,
                expectedRoi: formData.expectedRoi,
                valuation: formData.valuation,
                riskLevel: formData.riskLevel,
                description: formData.executiveSummary,
                problemSolution: formData.problem,
                solution: formData.solution,
                valueProposition: formData.whyThisOpportunity,
                competitiveAdvantage: formData.competitiveAdvantage,
                productDescription: formData.productDescription,
                marketOpportunity: formData.marketOpportunity,
                expansionVision: formData.expansionVision,
                structureType: formData.structureType,
                revenueYear1: formData.revenueYear1,
                revenueYear2: formData.revenueYear2,
                revenueYear3: formData.revenueYear3,
                growth: formData.growth,
                margin: formData.margin,
                forecast: formData.forecast,
                performanceSummary: formData.performanceSummary,
                breakEvenTimeline: formData.breakEvenTimeline,
                useOfFunds: formData.useOfFunds,
                reportingFrequency: formData.reportingFrequency,
                coverImageUrl: coverImageUrl,
                pitchVideoUrl: pitchVideoUrl,
                businessPlanUrl: businessPlanUrl,
                financialModelUrl: financialModelUrl,
                permitsUrl: permitsUrl,
                images: galleryUrls.map(url => ({ url, isPrimary: false })),
                documents: [
                    ...(businessPlanUrl ? [{ url: businessPlanUrl, fileName: 'Business Plan', type: 'PDF' }] : []),
                    ...(financialModelUrl ? [{ url: financialModelUrl, fileName: 'Financial Model', type: 'XLSX' }] : []),
                    ...(permitsUrl ? [{ url: permitsUrl, fileName: 'Permits & Licenses', type: 'PDF' }] : [])
                ]
            };

            // 3. Create or Update Listing
            if (editListing) {
                await listingService.updateListing(editListing.id, apiData as any);
            } else {
                await listingService.createListing(apiData as any);
            }

            setIsSuccess(true);
            setTimeout(() => onBack(), 2000);
        } catch (error) {
            console.error('Failed to create listing:', error);
            alert('Failed to publish listing. Please check your connection and try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case Step.BasicInfo:
                return <BasicInfoForm formData={formData} updateFormData={updateFormData} />;
            case Step.ProjectDetails:
                return <ProjectDetailsForm formData={formData} updateFormData={updateFormData} />;
            case Step.Financials:
                return <FinancialsForm formData={formData} updateFormData={updateFormData} />;
            case Step.MediaDocs:
                return <MediaDocsForm formData={formData} updateFormData={updateFormData} />;
            default:
                return <BasicInfoForm formData={formData} updateFormData={updateFormData} />;
        }
    };

    if (isSuccess) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] text-center space-y-4 animate-in zoom-in-95 duration-500">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 size={40} />
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Listing Published Successfully!</h2>
                <p className="text-slate-500 font-medium">Your opportunity is now being reviewed by our compliance team.</p>
                <p className="text-xs text-slate-400">Redirecting to dashboard...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-6">
            {/* Header & Progress */}
            <div className="mb-12">
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={handleBack}
                        className="flex items-center text-slate-400 hover:text-slate-800 transition-all font-bold group text-xs uppercase tracking-widest"
                    >
                        <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                        {step === 1 ? 'Back to Listings' : 'Previous Step'}
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Step {step} of 4</span>
                        <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-600 transition-all duration-500 ease-out"
                                style={{ width: `${(step / 4) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center shadow-xl">
                        <Rocket className="text-white w-7 h-7" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                            {editListing ? 'Edit Investment Opportunity' : 'Create New Opportunity'}
                        </h1>
                        <p className="text-slate-500 font-medium italic">Empowering Rwanda's growth through strategic investment.</p>
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <div className="bg-white rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 min-h-[600px] flex flex-col">
                <div className="flex-1">
                    {renderStep()}
                </div>

                {/* Footer Controls */}
                <div className="mt-12 pt-8 border-t border-slate-50 flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Auto-saved</p>
                        <p className="text-[11px] font-medium text-slate-300">Last update: Just now</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleSaveDraft}
                            disabled={isSubmitting}
                            className="px-6 py-3 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            <Save size={16} /> Save as Draft
                        </button>

                        {step < 4 ? (
                            <button
                                onClick={handleNext}
                                className="px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-bold flex items-center gap-3 hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 hover:shadow-blue-200"
                            >
                                Next Journey <ChevronRight size={18} />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="px-10 py-3.5 bg-blue-600 text-white rounded-2xl font-black flex items-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 disabled:opacity-50 disabled:cursor-wait uppercase tracking-widest text-xs"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} /> Publishing...
                                    </>
                                ) : (
                                    <>
                                        Launch Listing <Rocket size={18} />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-8 text-center">
                <p className="text-[11px] text-slate-400 font-medium">
                    By publishing this listing, you agree to InvestRwanda's <span className="text-blue-500 underline cursor-pointer">Terms of Service</span> and <span className="text-blue-500 underline cursor-pointer">Privacy Policy</span>.
                    All information provided must be accurate and verifiable.
                </p>
            </div>
        </div>
    );
};

export default CreateListingView;
