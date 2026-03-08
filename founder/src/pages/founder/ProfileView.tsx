import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { User, X, Camera, Mail, Phone, MapPin, FileText, ArrowLeft } from 'lucide-react';
import { API_BASE_URL } from '../../services/api';
import { ConfirmModal } from '../../components/ConfirmModal';

const ProfileView: React.FC = () => {
    // Fallback/Initial state to ensure content is visible even if fetch fails
    const [user, setUser] = useState<any>({
        full_name: 'Founder Name',
        email: 'founder@example.com',
        phone: '',
        location: 'Kigali, Rwanda',
        bio: 'Founder of a promising startup.',
        role: 'Founder'
    });
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        location: '',
        bio: ''
    });
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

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
    useEffect(() => {
        // 1. Initial load from cache
        const storedUser = localStorage.getItem('invest_rwanda_user');
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            setUser(parsed);
            initializeFormData(parsed);
        } else {
            // Initialize form data from default fallback if no user
            initializeFormData(user);
        }

        // 2. Fetch fresh data
        fetchProfile();
    }, []);

    const initializeFormData = (userData: any) => {
        setFormData({
            full_name: userData.full_name || userData.fullName || '',
            email: userData.email || '',
            phone: userData.phone || '',
            location: userData.location || '',
            bio: userData.bio || ''
        });
    };

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('invest_rwanda_token');
            if (!token) return;

            const response = await fetch(`${API_BASE_URL}/auth/me?t=${Date.now()}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const userData = await response.json();
                setUser(userData);
                localStorage.setItem('invest_rwanda_user', JSON.stringify(userData));
                initializeFormData(userData);
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const token = localStorage.getItem('invest_rwanda_token');

            // Allow saving locally for demo if no token
            if (!token) {
                const updatedUser = { ...user, ...formData };
                setUser(updatedUser);
                localStorage.setItem('invest_rwanda_user', JSON.stringify(updatedUser)); // Mock save
                setIsEditing(false);
                setTimeout(() => setSaving(false), 800);
                return;
            }

            const response = await fetch(`${API_BASE_URL}/auth/me?t=${Date.now()}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
                localStorage.setItem('invest_rwanda_user', JSON.stringify(updatedUser));
                window.dispatchEvent(new Event('user_updated'));
                setConfirmModalConfig({
                    isOpen: true,
                    title: "Profile Updated",
                    message: "Your profile information has been saved successfully.",
                    type: "success",
                    confirmText: "Great",
                    onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
                });
                setIsEditing(false);
            } else {
                setConfirmModalConfig({
                    isOpen: true,
                    title: "Save Failed",
                    message: "Failed to update profile. Please try again.",
                    type: "danger",
                    confirmText: "Close",
                    onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
                });
            }
        } catch (error) {
            console.error('Failed to update profile:', error);
            setConfirmModalConfig({
                isOpen: true,
                title: "Error",
                message: "An unexpected error occurred while saving your profile.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const data = new FormData();
        data.append('images', file); // Backend multer expects "images" array

        try {
            setUploadingAvatar(true);
            const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/upload/images`, {
                method: 'POST',
                body: data,
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success && result.files && result.files.length > 0) {
                const uploadedUrl = result.files[0].url;

                // Update profile with new avatar
                const updateRes = await fetch(`${API_BASE_URL}/auth/me`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ avatar_url: uploadedUrl })
                });

                if (updateRes.ok) {
                    const updatedUser = await updateRes.json();
                    setUser(updatedUser);
                    localStorage.setItem('invest_rwanda_user', JSON.stringify(updatedUser));
                    window.dispatchEvent(new Event('user_updated'));
                }
            } else {
                setConfirmModalConfig({
                    isOpen: true,
                    title: "Upload Failed",
                    message: result.message || 'Unknown error during image upload.',
                    type: "danger",
                    confirmText: "Close",
                    onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
                });
            }
        } catch (err) {
            console.error(err);
            setConfirmModalConfig({
                isOpen: true,
                title: "Upload Error",
                message: "An error occurred while uploading your profile image.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        } finally {
            setUploadingAvatar(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div>
                <button
                    onClick={() => window.location.reload()} // Simple reload/back or parent nav if passed. Assuming just a header for now matching generic "Back".
                    className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors mb-6 font-bold text-sm group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </button>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">My Profile</h1>
                        <p className="text-slate-500 font-medium">Manage your personal information</p>
                    </div>
                    <button
                        onClick={() => setIsEditing(true)}
                        className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 transition-all"
                    >
                        Edit Profile
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 border-b border-slate-100 bg-slate-50/50">
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        {user.avatar_url || user.avatar ? (
                            <img
                                src={(user.avatar_url || user.avatar).startsWith('http') ? (user.avatar_url || user.avatar) : `${API_BASE_URL.replace('/api', '')}${(user.avatar_url || user.avatar).startsWith('/') ? '' : '/'}${(user.avatar_url || user.avatar)}`}
                                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
                                alt="Profile Avatar"
                            />
                        ) : (
                            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center text-blue-600 text-4xl font-extrabold shadow-lg border-4 border-white">
                                {(user.full_name || user.fullName || 'F').charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                            <Camera className="w-8 h-8 text-white mb-1" />
                            {uploadingAvatar && <span className="text-white text-xs font-bold">Uploading...</span>}
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageUpload}
                        />
                    </div>
                    <div className="text-center md:text-left flex-1">
                        <h2 className="text-2xl font-extrabold text-slate-900 mb-1">{user.full_name || user.fullName}</h2>
                        <p className="text-slate-500 font-medium mb-3">{user.email}</p>
                        <span className="inline-flex px-3 py-1 bg-blue-100 text-blue-700 text-xs font-extrabold rounded-full tracking-wide">
                            {user.role || 'Founder'}
                        </span>
                    </div>
                </div>

                <div className="p-8 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                    <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 tracking-widest flex items-center gap-2">
                            <User className="w-3 h-3" /> Full Name
                        </label>
                        <p className="font-bold text-slate-900 text-lg">{user.full_name || user.fullName}</p>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 tracking-widest flex items-center gap-2">
                            <Mail className="w-3 h-3" /> Email Address
                        </label>
                        <p className="font-bold text-slate-900 text-lg">{user.email}</p>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 tracking-widest flex items-center gap-2">
                            <Phone className="w-3 h-3" /> Phone Number
                        </label>
                        <p className="font-bold text-slate-900 text-lg">{user.phone || 'Not specified'}</p>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 tracking-widest flex items-center gap-2">
                            <MapPin className="w-3 h-3" /> Location
                        </label>
                        <p className="font-bold text-slate-900 text-lg">{user.location || 'Not specified'}</p>
                    </div>

                    <div className="col-span-1 md:col-span-2 space-y-2 pt-4 border-t border-slate-100">
                        <label className="text-[10px] font-extrabold text-slate-400 tracking-widest flex items-center gap-2">
                            <FileText className="w-3 h-3" /> Bio
                        </label>
                        <p className="font-medium text-slate-600 leading-relaxed">{user.bio || 'No bio provided yet.'}</p>
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal Overlay */}
            {isEditing && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100 relative">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Edit Profile</h2>
                                <p className="text-xs text-slate-500 font-bold mt-1">Update your personal information</p>
                            </div>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-5 mb-8">
                            <div className="space-y-2 col-span-2">
                                <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Full Name</label>
                                <input
                                    type="text"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    placeholder="Enter your full name"
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Email Address</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    placeholder="name@example.com"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Phone Number</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    placeholder="+250..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Location</label>
                                <input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    placeholder="City, Country"
                                />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Bio</label>
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all min-h-[100px] resize-none"
                                    placeholder="Tell us about yourself..."
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex-1 py-3.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-blue-500/20 hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-8 py-3.5 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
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

export default ProfileView;
