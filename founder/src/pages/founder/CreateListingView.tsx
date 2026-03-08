import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Rocket, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { InvestmentFormData, Step, Listing } from './types';
import BasicInfoForm from './BasicInfoForm';
import ProjectDetailsForm from './ProjectDetailsForm';
import FinancialsForm from './FinancialsForm';
import MediaDocsForm from './MediaDocsForm';
import { listingService } from '../../services/listingService';
import { uploadService } from '../../services/uploadService';
import { ConfirmModal } from '../../components/ConfirmModal';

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
    expectedRoi: '',
    investmentDuration: '',
    riskLevel: 'Medium',
    executiveSummary: '',
    problem: '',
    solution: '',
    competitiveAdvantage: '',
    productDescription: '',
    marketOpportunity: '',
    expansionVision: '',
    structureType: '',
    useOfFunds: '',
    reportingFrequency: '',
    timelineMilestone: '',
    revenueModel: '',
    coverImage: null,
    galleryImages: [],
    landPhotos: [],
    pitchVideo: null,
    walkthroughVideo: null,
    founderVideo: null,
    businessPlan: null,
    existingCoverImageUrl: '',
    existingGalleryUrls: [],
    existingPitchVideoUrl: '',
    existingBusinessPlanUrl: '',
    existingBusinessPlanName: ''
};

const CreateListingView: React.FC<CreateListingViewProps> = ({ onBack, editListing }) => {
    const [step, setStep] = useState<Step>(Step.BasicInfo);
    const [formData, setFormData] = useState<InvestmentFormData>(INITIAL_DATA);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoadingEdit, setIsLoadingEdit] = useState(false);

    // Confirmation Modals State
    const [confirmModalConfig, setConfirmModalConfig] = useState<{
        isOpen: boolean;
        title: string;
        message: React.ReactNode;
        type: 'danger' | 'warning' | 'info' | 'success';
        confirmText?: string;
        cancelText?: string;
        positionRect?: DOMRect | null;
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => { }
    });

    const isEditMode = !!editListing;

    // Helper to populate form from a listing object
    const populateFormFromListing = (listing: any) => {
        // Extract existing gallery URLs
        const galleryUrls: string[] = [];
        if (Array.isArray(listing.gallery)) {
            listing.gallery.forEach((g: any) => { if (g.url) galleryUrls.push(g.url); });
        } else if (Array.isArray(listing.images)) {
            listing.images.forEach((img: any) => {
                const url = img.url || img.image_url;
                if (url) galleryUrls.push(url.startsWith('http') ? url : url);
            });
        }

        // Extract business plan URL/name
        let bpUrl = listing.businessPlanUrl || listing.business_plan_url || '';
        let bpName = 'Business Plan';
        if (!bpUrl && Array.isArray(listing.financialDocuments)) {
            const bp = listing.financialDocuments.find((d: any) => d.name?.toLowerCase().includes('business plan'));
            if (bp) { bpUrl = bp.url || ''; bpName = bp.name || 'Business Plan'; }
        }

        setFormData({
            ...INITIAL_DATA,
            title: listing.title || '',
            investmentType: listing.investmentType || listing.investment_type || 'Startup',
            category: listing.category || '',
            location: listing.locationString || listing.city_area || '',
            province: listing.location?.province || listing.province || '',
            district: listing.location?.district || listing.district || '',
            sector: listing.location?.sector || listing.sector || '',
            cell: listing.location?.cell || listing.cell || '',
            village: listing.location?.village || listing.village || '',
            capitalRequired: listing.fundingNeeded || listing.funding_needed || listing.asking_price || listing.asking || '',
            expectedRoi: listing.expectedRoi || listing.expected_roi || listing.roi?.toString() || '',
            investmentDuration: listing.duration || listing.investment_duration || '',
            riskLevel: (listing.riskLevel || listing.risk_level || 'Medium') as any,
            executiveSummary: listing.description || '',
            problem: listing.problem || listing.problemSolution || listing.problem_solution || '',
            solution: listing.solution || '',
            competitiveAdvantage: listing.competitiveAdvantage || listing.competitive_advantage || '',
            productDescription: listing.productDescription || listing.product_description || '',
            marketOpportunity: listing.marketOpportunity || listing.market_opportunity || '',
            expansionVision: listing.expansionVision || listing.expansion_vision || '',
            structureType: listing.structureType || listing.structure_type || '',
            useOfFunds: listing.useOfFunds || listing.use_of_funds || '',
            reportingFrequency: listing.reportingFrequency || listing.reporting_frequency || '',
            timelineMilestone: listing.timelineMilestone || listing.timeline_milestone || '',
            revenueModel: listing.revenueModel || listing.revenue_model || '',
            // Existing media URLs for edit preview
            existingCoverImageUrl: listing.image || listing.coverImageUrl || '',
            existingGalleryUrls: galleryUrls,
            existingPitchVideoUrl: listing.pitchVideoUrl || listing.pitch_video_url || '',
            existingBusinessPlanUrl: bpUrl,
            existingBusinessPlanName: bpName,
        });
    };

    // Fetch fresh listing data from API when editing
    React.useEffect(() => {
        if (!editListing) return;

        const fetchFreshListing = async () => {
            setIsLoadingEdit(true);
            try {
                const freshListing = await listingService.getListingById(editListing.id);
                console.log('Fetched fresh edit data:', freshListing);
                populateFormFromListing(freshListing);
            } catch (error) {
                console.warn('Failed to fetch fresh listing, using local data:', error);
                populateFormFromListing(editListing);
            } finally {
                setIsLoadingEdit(false);
            }
        };

        fetchFreshListing();
    }, [editListing?.id]);
    const updateFormData = (data: Partial<InvestmentFormData>) => {
        setFormData((prev: InvestmentFormData) => ({ ...prev, ...data }));
    };

    const handleNext = () => {
        if (step < 4) setStep((prev: number) => (prev + 1) as Step);
    };

    const handleBack = () => {
        if (step > 1) setStep((prev: number) => (prev - 1) as Step);
        else onBack();
    };

    const handleSaveDraft = async () => {
        try {
            setIsSubmitting(true);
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
                duration: formData.investmentDuration,
                fundingNeeded: formData.capitalRequired,
                expectedRoi: formData.expectedRoi,
                riskLevel: formData.riskLevel,
                description: formData.executiveSummary,
                problemSolution: formData.problem,
                solution: formData.solution,
                competitiveAdvantage: formData.competitiveAdvantage,
                productDescription: formData.productDescription,
                marketOpportunity: formData.marketOpportunity,
                expansionVision: formData.expansionVision,
                structureType: formData.structureType,
                useOfFunds: formData.useOfFunds,
                reportingFrequency: formData.reportingFrequency,
                timelineMilestone: formData.timelineMilestone,
                revenueModel: formData.revenueModel,
                status: 'Draft'
            };

            if (editListing) {
                await listingService.updateListing(editListing.id, apiData as any);
            } else {
                await listingService.saveDraft(apiData as any);
            }
            setConfirmModalConfig({
                isOpen: true,
                title: "Draft Saved",
                message: "Your listing draft has been saved successfully.",
                type: "success",
                confirmText: "Go Back",
                onConfirm: () => {
                    setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }));
                    onBack();
                }
            });
        } catch (error) {
            console.error('Failed to save draft:', error);
            setConfirmModalConfig({
                isOpen: true,
                title: "Save Failed",
                message: "Failed to save draft. Please check your connection and try again.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))
            });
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
                duration: formData.investmentDuration,
                fundingNeeded: formData.capitalRequired,
                expectedRoi: formData.expectedRoi,
                riskLevel: formData.riskLevel,
                description: formData.executiveSummary,
                problemSolution: formData.problem,
                solution: formData.solution,
                competitiveAdvantage: formData.competitiveAdvantage,
                productDescription: formData.productDescription,
                marketOpportunity: formData.marketOpportunity,
                expansionVision: formData.expansionVision,
                structureType: formData.structureType,
                useOfFunds: formData.useOfFunds,
                reportingFrequency: formData.reportingFrequency,
                timelineMilestone: formData.timelineMilestone,
                revenueModel: formData.revenueModel,
                // Only include media URLs if new files were uploaded (avoids overwriting existing with empty string)
                ...(coverImageUrl ? { coverImageUrl } : {}),
                ...(pitchVideoUrl ? { pitchVideoUrl } : {}),
                ...(businessPlanUrl ? { businessPlanUrl } : {}),
                ...(galleryUrls.length > 0 ? { images: galleryUrls.map(url => ({ url })) } : {}),
                ...(businessPlanUrl ? { documents: [{ url: businessPlanUrl, fileName: 'Business Plan', type: 'PDF' }] } : {})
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
            console.error(`Failed to ${isEditMode ? 'update' : 'create'} listing:`, error);
            setConfirmModalConfig({
                isOpen: true,
                title: isEditMode ? "Update Failed" : "Publish Failed",
                message: `Failed to ${isEditMode ? 'update' : 'publish'} your listing. Please try again later.`,
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))
            });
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
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                    {isEditMode ? 'Listing Updated Successfully!' : 'Listing Published Successfully!'}
                </h2>
                <p className="text-slate-500 font-medium">
                    {isEditMode ? 'Your changes have been saved.' : 'Your opportunity is now being reviewed by our compliance team.'}
                </p>
                <p className="text-xs text-slate-400">Redirecting to dashboard...</p>
            </div>
        );
    }

    if (isLoadingEdit) {
        return (
            <div className="flex items-center justify-center min-h-[400px] gap-3 text-slate-400">
                <Loader2 className="animate-spin" size={24} />
                <span className="font-medium">Loading listing data...</span>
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
                        className="flex items-center text-slate-400 hover:text-slate-800 transition-all font-bold group text-xs tracking-widest"
                    >
                        <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                        {step === 1 ? 'Back to Listings' : 'Previous Step'}
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-300 tracking-widest">Step {step} of 4</span>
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
                        <p className="text-[10px] font-bold text-slate-400 tracking-widest">Auto-saved</p>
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
                                className="px-10 py-3.5 bg-blue-600 text-white rounded-2xl font-black flex items-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 disabled:opacity-50 disabled:cursor-wait tracking-widest text-xs"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} /> {isEditMode ? 'Updating...' : 'Publishing...'}
                                    </>
                                ) : (
                                    <>
                                        {isEditMode ? 'Update Listing' : 'Launch Listing'} <Rocket size={18} />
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

            {/* Confirmation Modal Overlay */}
            <ConfirmModal
                isOpen={confirmModalConfig.isOpen}
                onClose={() => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModalConfig.onConfirm}
                title={confirmModalConfig.title}
                message={confirmModalConfig.message}
                type={confirmModalConfig.type}
                confirmText={confirmModalConfig.confirmText}
                cancelText={confirmModalConfig.cancelText}
                positionRect={confirmModalConfig.positionRect}
            />
        </div>
    );
};

export default CreateListingView;
