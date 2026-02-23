import React, { useRef } from 'react';
import { InvestmentFormData } from '../types';
import { Camera, Video, FileText, X, Plus } from 'lucide-react';

interface MediaDocsFormProps {
    formData: InvestmentFormData;
    updateFormData: (data: Partial<InvestmentFormData>) => void;
}

const MediaDocsForm: React.FC<MediaDocsFormProps> = ({ formData, updateFormData }) => {
    const coverInputRef = useRef<HTMLInputElement>(null);
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const pitchVideoRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (field: keyof InvestmentFormData, e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        if (field === 'galleryImages' || field === 'landPhotos') {
            const currentFiles = (formData[field] as File[]) || [];
            updateFormData({ [field]: [...currentFiles, ...Array.from(files)] });
        } else {
            updateFormData({ [field]: files[0] });
        }
    };

    const removeFile = (field: 'galleryImages' | 'landPhotos', index: number) => {
        const currentFiles = (formData[field] as File[]) || [];
        const updatedFiles = currentFiles.filter((_, i) => i !== index);
        updateFormData({ [field]: updatedFiles });
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-b border-slate-100 pb-6 mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Media & Documents</h2>
                <p className="text-slate-500">Visuals and documentation to build investor trust</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Visual Media Section */}
                <div className="space-y-8">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Camera className="w-4 h-4 text-blue-600" /> Images
                        </h3>

                        {/* Cover Image */}
                        <div className="mb-6">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Cover Photo (High Res)</label>
                            <div
                                onClick={() => coverInputRef.current?.click()}
                                className="relative aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-all overflow-hidden group"
                            >
                                {formData.coverImage ? (
                                    <>
                                        <img src={URL.createObjectURL(formData.coverImage)} alt="Cover" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-white text-xs font-bold">Change Image</span>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <Camera className="w-8 h-8 text-slate-300 mb-2" />
                                        <span className="text-xs font-bold text-slate-400">Click to upload cover photo</span>
                                    </>
                                )}
                                <input
                                    type="file"
                                    ref={coverInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) => handleFileChange('coverImage', e)}
                                />
                            </div>
                        </div>

                        {/* Project Gallery */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Project Gallery ({formData.galleryImages.length})</label>
                            <div className="grid grid-cols-4 gap-3">
                                {formData.galleryImages.map((file, idx) => (
                                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group">
                                        <img src={URL.createObjectURL(file)} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                                        <button
                                            onClick={() => removeFile('galleryImages', idx)}
                                            className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    onClick={() => galleryInputRef.current?.click()}
                                    className="aspect-square border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-blue-300 hover:text-blue-500 transition-all"
                                >
                                    <Plus size={20} />
                                    <input
                                        type="file"
                                        ref={galleryInputRef}
                                        className="hidden"
                                        multiple
                                        accept="image/*"
                                        onChange={(e) => handleFileChange('galleryImages', e)}
                                    />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Video className="w-4 h-4 text-blue-600" /> Videos
                        </h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 border border-slate-100">
                                        <Video size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-700">Project Pitch Video</p>
                                        <p className="text-[10px] text-slate-400 uppercase font-black">MP4 / MOV Max 100MB</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => pitchVideoRef.current?.click()}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${formData.pitchVideo ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'}`}
                                >
                                    {formData.pitchVideo ? 'Replace' : 'Upload'}
                                </button>
                                <input type="file" ref={pitchVideoRef} className="hidden" accept="video/*" onChange={(e) => handleFileChange('pitchVideo', e)} />
                            </div>

                        </div>
                    </div>
                </div>

                {/* Documents Section */}
                <div className="space-y-8">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-600" /> Business Documents
                        </h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Detailed Business Plan', field: 'businessPlan', icon: <FileText /> },
                                { label: '3-Year Financial Model', field: 'financialModel', icon: <FileText /> },
                                { label: 'Operational Permits / Licenses', field: 'permits', icon: <FileText /> }
                            ].map((doc, idx) => (
                                <div key={idx} className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-blue-200 transition-all flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                                            {doc.icon}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800">{doc.label}</p>
                                            <p className="text-[10px] text-slate-400 font-extrabold uppercase truncate max-w-[150px]">
                                                {formData[doc.field as keyof InvestmentFormData] ? (formData[doc.field as keyof InvestmentFormData] as File).name : 'No file selected (PDF/XLS)'}
                                            </p>
                                        </div>
                                    </div>
                                    <label className="cursor-pointer">
                                        <span className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${formData[doc.field as keyof InvestmentFormData] ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
                                            {formData[doc.field as keyof InvestmentFormData] ? 'Replace' : 'Browse'}
                                        </span>
                                        <input
                                            type="file"
                                            className="hidden"
                                            onChange={(e) => handleFileChange(doc.field as keyof InvestmentFormData, e)}
                                        />
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 bg-blue-600 rounded-3xl text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
                        <div className="relative z-10">
                            <h4 className="font-bold mb-2">Pro Tip for Founders</h4>
                            <p className="text-xs text-blue-100 leading-relaxed font-medium">
                                High-quality site walkthrough videos and audited financial statements significantly increase investor confidence and reduce the due diligence timeline.
                            </p>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MediaDocsForm;
