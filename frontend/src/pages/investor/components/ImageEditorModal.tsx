import React, { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import { X, RefreshCcw, ZoomIn } from 'lucide-react';

export interface Area {
    width: number;
    height: number;
    x: number;
    y: number;
}

interface ImageEditorModalProps {
    isOpen: boolean;
    imageSrc: string;
    onClose: () => void;
    onSave: (croppedImageFile: File) => Promise<void> | void;
}

const getCroppedImg = async (imageSrc: string, pixelCrop: Area, rotation = 0): Promise<File> => {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        // Do not set crossOrigin for local blob URLs, or it will fail
        if (imageSrc.startsWith('http')) {
            img.crossOrigin = 'anonymous';
        }
        img.src = imageSrc;
        img.onload = () => resolve(img);
        img.onerror = (error) => reject(error);
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('No 2d context');
    }

    // Set canvas size to match the original image size for rotation processing
    const maxSize = Math.max(image.width, image.height);
    const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

    canvas.width = safeArea;
    canvas.height = safeArea;

    ctx.translate(safeArea / 2, safeArea / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-safeArea / 2, -safeArea / 2);

    ctx.drawImage(
        image,
        safeArea / 2 - image.width / 2,
        safeArea / 2 - image.height / 2
    );

    const data = ctx.getImageData(0, 0, safeArea, safeArea);

    // Set canvas size to the cropped size Let's match cropped size
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    // Paste generated rotate image
    ctx.putImageData(
        data,
        Math.round(0 - safeArea / 2 + image.width / 2 - pixelCrop.x),
        Math.round(0 - safeArea / 2 + image.height / 2 - pixelCrop.y)
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob((file) => {
            if (file) {
                // give the file a name
                const customFile = new File([file], 'cropped-avatar.jpeg', { type: 'image/jpeg' });
                resolve(customFile);
            } else {
                reject(new Error("Canvas is empty"));
            }
        }, 'image/jpeg');
    });
};

const ImageEditorModal: React.FC<ImageEditorModalProps> = ({ isOpen, imageSrc, onClose, onSave }) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const handleSave = async () => {
        if (isSaving) return;
        try {
            setIsSaving(true);
            if (croppedAreaPixels) {
                const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
                await onSave(croppedImage);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-slate-100 z-10 shrink-0">
                    <h3 className="text-slate-900 font-bold text-lg">Edit image</h3>
                    <button onClick={onClose} disabled={isSaving} className="text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50">
                        <X size={20} />
                    </button>
                </div>

                {/* Cropper Area */}
                <div className="relative w-full h-[320px] bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 shrink-0">
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        rotation={rotation}
                        aspect={1}
                        cropShape="round"
                        showGrid={false}
                        onCropChange={setCrop}
                        onCropComplete={onCropComplete}
                        onZoomChange={setZoom}
                        onRotationChange={setRotation}
                    />
                </div>

                {/* Controls */}
                <div className="p-6 space-y-6 z-10 shrink-0 bg-white">
                    {/* Zoom Control */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => setZoom(Math.max(1, zoom - 0.1))} className="text-slate-400 hover:text-slate-700 text-xl pb-1" title="Zoom Out">-</button>
                        <input
                            type="range"
                            value={zoom}
                            min={1}
                            max={3}
                            step={0.1}
                            aria-labelledby="Zoom"
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <button onClick={() => setZoom(Math.min(3, zoom + 0.1))} className="text-slate-400 hover:text-slate-700 text-xl pb-1" title="Zoom In">+</button>
                    </div>

                    {/* Rotate Control */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => setRotation(rotation - 90)} className="text-slate-400 hover:text-slate-700" title="Rotate Counter-Clockwise">
                            <RefreshCcw size={16} className="-scale-x-100" />
                        </button>
                        <input
                            type="range"
                            value={rotation}
                            min={0}
                            max={360}
                            step={1}
                            aria-labelledby="Rotation"
                            onChange={(e) => setRotation(Number(e.target.value))}
                            className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <button onClick={() => setRotation(rotation + 90)} className="text-slate-400 hover:text-slate-700" title="Rotate Clockwise">
                            <RefreshCcw size={16} />
                        </button>
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            onClick={onClose}
                            disabled={isSaving}
                            className="px-5 py-2 rounded-xl text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors font-medium text-sm disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold shadow-lg shadow-blue-500/20 transition-all text-sm disabled:opacity-70"
                        >
                            {isSaving ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Saving...
                                </>
                            ) : (
                                'OK'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ImageEditorModal;
