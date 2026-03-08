import React, { useState } from 'react';
import { Shield, LogOut } from 'lucide-react';
import { userService } from '../../services/userService';
import { ConfirmModal } from '../../components/ConfirmModal';

const SettingsView: React.FC = () => {
    const [settingsTab, setSettingsTab] = useState<'password' | 'delete'>('password');
    const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [loading, setLoading] = useState(false);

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

    const handlePasswordUpdate = async () => {
        if (passwords.new !== passwords.confirm) {
            setConfirmModalConfig({
                isOpen: true,
                title: "Password Mismatch",
                message: "New passwords do not match! Please check and try again.",
                type: "warning",
                confirmText: "Fix It",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
            return;
        }
        try {
            setLoading(true);
            await userService.changePassword(passwords.old, passwords.new);
            setConfirmModalConfig({
                isOpen: true,
                title: "Password Updated",
                message: "Your password has been changed successfully.",
                type: "success",
                confirmText: "Great",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
            setPasswords({ old: '', new: '', confirm: '' });
        } catch (error) {
            setConfirmModalConfig({
                isOpen: true,
                title: "Update Failed",
                message: "Failed to update password. Please check your old password and try again.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async (e: React.MouseEvent) => {
        if (!confirmDelete) return;
        const rect = e.currentTarget.getBoundingClientRect();

        setConfirmModalConfig({
            isOpen: true,
            title: "Delete Account",
            message: "Are you ABSOLUTELY sure? This action is permanent. All your listings and data will be permanently removed.",
            type: "danger",
            confirmText: "Permanently Delete",
            positionRect: rect,
            onConfirm: async () => {
                try {
                    setLoading(true);
                    await userService.deleteAccount();
                    setConfirmModalConfig({
                        isOpen: true,
                        title: "Account Deleted",
                        message: "Your account has been deleted successfully.",
                        type: "success",
                        confirmText: "Goodbye",
                        onConfirm: () => {
                            setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }));
                            userService.signOut();
                        }
                    });
                } catch (error) {
                    setConfirmModalConfig({
                        isOpen: true,
                        title: "Deletion Failed",
                        message: "Failed to delete account. Please try again later.",
                        type: "danger",
                        confirmText: "Close",
                        onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
                    });
                } finally {
                    setLoading(false);
                }
            }
        });
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div>
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Account Settings</h1>
                <p className="text-slate-500 font-medium">Manage your security and account details.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                {/* Settings Sidebar */}
                <div className="md:col-span-4 space-y-2">
                    <button
                        onClick={() => setSettingsTab('password')}
                        className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-left transition-all ${settingsTab === 'password' ? 'bg-white border border-slate-100 shadow-sm text-blue-700' : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'}`}
                    >
                        <Shield className={`w-5 h-5 ${settingsTab === 'password' ? 'text-blue-600' : 'text-slate-400'}`} />
                        <span className="font-bold text-sm">Change Password</span>
                    </button>
                    <button
                        onClick={() => setSettingsTab('delete')}
                        className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-left transition-all ${settingsTab === 'delete' ? 'bg-red-50 border border-red-100/50 text-red-700' : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'}`}
                    >
                        <LogOut className={`w-5 h-5 ${settingsTab === 'delete' ? 'text-red-600' : 'text-slate-400'}`} />
                        <span className="font-bold text-sm">Delete Account</span>
                    </button>
                </div>

                {/* Settings Content */}
                <div className="md:col-span-8">
                    {settingsTab === 'password' && (
                        <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-slate-100 shadow-sm animate-slide-right">
                            <h2 className="text-xl font-extrabold text-slate-900 mb-2">Change Password</h2>
                            <p className="text-slate-500 text-sm mb-8">You can change your password anytime by filling the details below</p>

                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 block">Old Password</label>
                                    <input
                                        type="password"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:outline-none focus:border-blue-500 transition-colors"
                                        value={passwords.old}
                                        onChange={e => setPasswords({ ...passwords, old: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 block">New Password</label>
                                    <input
                                        type="password"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:outline-none focus:border-blue-500 transition-colors"
                                        value={passwords.new}
                                        onChange={e => setPasswords({ ...passwords, new: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-500 block">Re-type password</label>
                                    <input
                                        type="password"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:outline-none focus:border-blue-500 transition-colors"
                                        value={passwords.confirm}
                                        onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                                    />
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <button
                                        onClick={handlePasswordUpdate}
                                        disabled={loading}
                                        className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all disabled:opacity-50"
                                    >
                                        Update Password
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {settingsTab === 'delete' && (
                        <div className="bg-white rounded-[2rem] p-8 md:p-10 border border-red-50 shadow-sm animate-slide-right">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
                                    <LogOut className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-extrabold text-red-600">Delete My Account</h2>
                                    <p className="text-slate-400 text-xs font-bold">This User Action is Permanent</p>
                                </div>
                            </div>

                            <p className="text-slate-600 text-sm mb-8 leading-relaxed">
                                You can temporary pause your account from being viewable, this action can be undone anytime. However, full deletion will result in:
                            </p>

                            <div className="bg-red-50/50 rounded-2xl p-6 border border-red-100 mb-8">
                                <ul className="space-y-3">
                                    <li className="flex items-start gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0"></div>
                                        <span className="text-sm font-semibold text-slate-700">All of your content will be deleted.</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0"></div>
                                        <span className="text-sm font-semibold text-slate-700">You will no longer have access to your profile.</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0"></div>
                                        <span className="text-sm font-semibold text-slate-700">You will leave all your organizations.</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-6">
                                <label className="flex items-center gap-3 cursor-pointer group select-none">
                                    <input
                                        type="checkbox"
                                        className="w-5 h-5 rounded-md border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer"
                                        checked={confirmDelete}
                                        onChange={e => setConfirmDelete(e.target.checked)}
                                    />
                                    <span className="text-sm font-bold text-slate-600 group-hover:text-red-700 transition-colors">I understand that i will loose access to my account forever and cannot be undone!</span>
                                </label>

                                <button
                                    onClick={(e) => handleDeleteAccount(e)}
                                    disabled={!confirmDelete || loading}
                                    className="w-full py-4 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 shadow-xl shadow-red-500/20 transition-all disabled:opacity-50"
                                >
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    )}
                </div>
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

export default SettingsView;
