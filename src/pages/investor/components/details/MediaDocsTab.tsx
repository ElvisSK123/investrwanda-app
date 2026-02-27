
import React, { useState, useEffect } from 'react';
import { Opportunity } from '../../types';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

interface Props {
    data: Opportunity;
}

export const MediaDocsTab: React.FC<Props> = ({ data }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    // Disable body scroll when lightbox is open
    useEffect(() => {
        if (isLightboxOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isLightboxOpen]);

    const gallery = data.media?.gallery || data.gallery || [];
    const pitchVideo = data.media?.videoUrl || data.pitchVideoUrl;

    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % gallery.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + gallery.length) % gallery.length);

    return (
        <>
            <div className="animate-slide space-y-10">
                {/* Image Gallery Section */}
                {gallery.length > 0 && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold mb-6 text-gray-800">Project Gallery</h3>
                        <div
                            className="relative group overflow-hidden rounded-2xl bg-gray-900 aspect-video md:aspect-[21/9] cursor-pointer"
                            onClick={() => setIsLightboxOpen(true)}
                        >
                            <img
                                src={gallery[currentSlide]}
                                alt={`Gallery ${currentSlide}`}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {/* Expand hint overlay */}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <div className="bg-black/50 backdrop-blur-md text-white p-3 rounded-full transform scale-90 group-hover:scale-100 transition-all duration-300 shadow-xl">
                                    <Maximize2 className="w-6 h-6" />
                                </div>
                            </div>

                            {gallery.length > 1 && (
                                <>
                                    <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                        <button onClick={(e) => { e.stopPropagation(); prevSlide(); }} className="p-2 bg-black/40 hover:bg-black/70 pointer-events-auto backdrop-blur-md rounded-full text-white transition-colors">
                                            <ChevronLeft className="w-6 h-6" />
                                        </button>
                                        <button onClick={(e) => { e.stopPropagation(); nextSlide(); }} className="p-2 bg-black/40 hover:bg-black/70 pointer-events-auto backdrop-blur-md rounded-full text-white transition-colors">
                                            <ChevronRight className="w-6 h-6" />
                                        </button>
                                    </div>
                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                                        {gallery.map((_, idx) => (
                                            <div
                                                key={idx}
                                                className={`w-2 h-2 rounded-full transition-all ${idx === currentSlide ? 'bg-white w-6' : 'bg-white/50'}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Video Section */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-800">Pitch Video</h3>
                    </div>

                    <div className="aspect-video rounded-xl overflow-hidden bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center relative">
                        {pitchVideo ? (
                            <video
                                src={pitchVideo}
                                controls
                                className="w-full h-full object-contain bg-black"
                                poster={data.thumbnail}
                            />
                        ) : (
                            <div className="text-center p-8">
                                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553 2.276A1 1 0 0120 13.17V17a1 1 0 01-1 1h-4V10zM4 6h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" /></svg>
                                </div>
                                <p className="text-gray-500 font-medium">No video uploaded yet</p>
                                <p className="text-xs text-gray-400 mt-1 mb-4">The founder has not provided a pitch video.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Documents Section */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-6 text-gray-800">Documents & Reports</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.documents.map((doc, idx) => (
                            <a
                                key={idx}
                                href={doc.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer group"
                            >
                                <div className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-lg mr-4 group-hover:bg-blue-100">
                                    <span className="text-xs font-bold text-gray-400 group-hover:text-blue-600">{doc.type}</span>
                                </div>
                                <div className="flex-1">
                                    <div className="text-sm font-semibold text-gray-800">{doc.name}</div>
                                    <div className="text-xs text-gray-500 flex items-center mt-1">
                                        <svg className="w-3 h-3 text-green-500 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                        Verified • {doc.size}
                                    </div>
                                </div>
                                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            </a>
                        ))}
                        {data.documents.length === 0 && (
                            <div className="col-span-2 text-center py-8 text-gray-400 font-medium">No documents available</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Fullscreen Lightbox Modal */}
            {
                isLightboxOpen && (
                    <div
                        className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in duration-300"
                        onClick={() => setIsLightboxOpen(false)}
                    >
                        {/* Top Bar Navigation */}
                        <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center z-50">
                            <div className="text-white/70 font-bold tracking-widest text-xs bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
                                {currentSlide + 1} OF {gallery.length}
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(false); }}
                                className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full backdrop-blur-md transition-all hover:scale-105"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Main Expanded Image */}
                        <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-12 overflow-hidden">
                            <img
                                src={gallery[currentSlide]}
                                alt={`Gallery Expanded ${currentSlide}`}
                                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none animate-in zoom-in-95 duration-500"
                                onClick={(e) => e.stopPropagation()}
                            />

                            {/* Prev / Next Buttons */}
                            {gallery.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                                        className="absolute left-6 text-white/70 hover:text-white bg-black/40 hover:bg-black/70 p-4 rounded-full backdrop-blur-md transition-all hover:scale-110 active:scale-95"
                                    >
                                        <ChevronLeft className="w-8 h-8" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                                        className="absolute right-6 text-white/70 hover:text-white bg-black/40 hover:bg-black/70 p-4 rounded-full backdrop-blur-md transition-all hover:scale-110 active:scale-95"
                                    >
                                        <ChevronRight className="w-8 h-8" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )
            }
        </>
    );
};
