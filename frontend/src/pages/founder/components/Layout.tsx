import React, { useState, useRef, useEffect } from 'react';
import {
  PlusCircle,
  Calendar,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  LogOut,
  Settings,
  User as UserIcon,
  Building,
  Mail,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { User } from '../../../types';
import { API_BASE_URL } from '../../../services/api';
import { authService } from '../../../services/authService';
import { websocketService } from '../../../services/websocketService';
import { DashboardTab } from '../types';
import { ConfirmModal } from '../../../components/ConfirmModal';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, searchTerm, setSearchTerm }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
    const loadUser = () => {
      const storedUser = localStorage.getItem('invest_rwanda_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };

    loadUser();
    window.addEventListener('user_updated', loadUser);
    return () => window.removeEventListener('user_updated', loadUser);
  }, []);

  const handleLogout = () => {
    setConfirmModalConfig({
      isOpen: true,
      title: "Confirm Logout",
      message: "Are you sure you want to sign out of the external portal?",
      type: "danger",
      confirmText: "Logout",
      onConfirm: () => {
        authService.logout();
      }
    });
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const notificationsRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem('invest_rwanda_token');
        if (!token) return;

        const response = await fetch(`${API_BASE_URL}/notifications?t=${Date.now()}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };

    fetchNotifications();
    // Poll every minute for new notifications
    const interval = setInterval(fetchNotifications, 60000);

    // Real-time WebSocket integration
    const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
    const handleNewNotification = () => fetchNotifications();

    if (token) {
      websocketService.connect(token).catch(err => console.error("Websocket failed to connect", err));
      websocketService.on('notification', handleNewNotification);
      websocketService.on('new_meeting_request', handleNewNotification);
    }

    return () => {
      clearInterval(interval);
      if (token) {
        websocketService.off('notification', handleNewNotification);
        websocketService.off('new_meeting_request', handleNewNotification);
      }
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Close mobile sidebar when tab changes
  const handleTabChange = (tab: DashboardTab) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile Sidebar Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 transform transition-transform duration-300 ease-in-out ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
              R
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg leading-tight tracking-tight text-slate-800">External Portal</span>
              <span className="text-[10px] font-black text-blue-600 tracking-widest leading-none">Invest Rwanda</span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-400"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <SidebarItem
            label="Listings"
            active={activeTab === 'listings'}
            onClick={() => handleTabChange('listings')}
          />
          <SidebarItem
            label="Users"
            active={activeTab === 'users'}
            onClick={() => handleTabChange('users')}
          />
          <SidebarItem
            label="Meetings"
            active={activeTab === 'meetings'}
            onClick={() => handleTabChange('meetings')}
          />
          <SidebarItem
            label="Analytics"
            active={activeTab === 'analytics'}
            onClick={() => handleTabChange('analytics')}
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={() => handleTabChange('create')}
            className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'create'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200'
              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100'
              }`}
          >
            <PlusCircle size={20} />
            <span>Create Opportunity</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-20">
          {/* Mobile hamburger */}
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="lg:hidden p-2 -ml-1 hover:bg-slate-100 rounded-lg text-slate-600 mr-3"
            aria-label="Open menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="relative flex-1 max-w-sm lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search listings, investors..."
              value={searchTerm || ''}
              onChange={(e) => setSearchTerm?.(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-4">

            {/* Calendar Widget */}
            <div className="relative" ref={calendarRef}>
              <HeaderIconButton
                icon={<Calendar size={20} />}
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                active={isCalendarOpen}
              />
              {isCalendarOpen && (
                <div className="absolute right-0 mt-3 p-4 bg-white border border-slate-200 rounded-xl shadow-xl z-50 w-[300px] animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.setFullYear(currentMonth.getFullYear() - 1)))}
                        className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
                      >
                        <ChevronsLeft size={16} />
                      </button>
                      <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                        className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-700"
                      >
                        <ChevronLeft size={16} />
                      </button>
                    </div>

                    <span className="font-bold text-slate-800 text-sm">
                      {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                        className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-700"
                      >
                        <ChevronRight size={16} />
                      </button>
                      <button
                        onClick={() => setCurrentMonth(new Date(currentMonth.setFullYear(currentMonth.getFullYear() + 1)))}
                        className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
                      >
                        <ChevronsRight size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                      <div key={d} className="text-xs font-bold text-slate-400">{d}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay() }).map((_, i) => (
                      <div key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate() }).map((_, i) => {
                      const day = i + 1;
                      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
                      const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
                      const isToday = new Date().toDateString() === date.toDateString();

                      return (
                        <button
                          key={day}
                          onClick={() => {
                            setSelectedDate(date);
                            setIsCalendarOpen(false);
                          }}
                          className={`
                            h-8 w-8 flex items-center justify-center rounded-full text-sm font-medium transition-all
                            ${isSelected ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-blue-50 text-slate-600'}
                            ${isToday && !isSelected ? 'border border-blue-200 bg-blue-50/50' : ''}
                          `}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => {
                        const today = new Date();
                        setSelectedDate(today);
                        setCurrentMonth(today);
                        setIsCalendarOpen(false);
                      }}
                      className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-blue-600 text-xs font-bold rounded-lg transition-colors"
                    >
                      Today
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Widget */}
            <div className="relative" ref={notificationsRef}>
              <div className="relative">
                <HeaderIconButton
                  icon={<Bell size={20} />}
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  active={isNotificationsOpen}
                />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full pointer-events-none"></span>
                )}
              </div>

              {isNotificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                    <span className="text-xs text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full">{unreadCount} New</span>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.map(notification => (
                      <div
                        key={notification.id}
                        onClick={async () => {
                          setIsNotificationsOpen(false);

                          // Navigate safely based on type and text content mapping
                          const tType = (notification.type || '').toLowerCase();
                          const tTitle = (notification.title || '').toLowerCase();
                          const tMsg = (notification.message || '').toLowerCase();

                          if (tType === 'meeting_request' || tType === 'meeting' || tTitle.includes('meeting') || tMsg.includes('meeting')) {
                            setActiveTab('meetings');
                          } else if (tType === 'opportunity' || tTitle.includes('opportunity') || tMsg.includes('opportunity')) {
                            setActiveTab('listings');
                          }

                          // Mark as read in backend
                          if (!notification.isRead) {
                            try {
                              const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
                              await fetch(`${API_BASE_URL}/notifications/${notification.id}/read`, {
                                method: 'PUT',
                                headers: { 'Authorization': `Bearer ${token}` }
                              });
                              setNotifications(notifications.map(n => n.id === notification.id ? { ...n, isRead: true } : n));
                            } catch (e) {
                              console.error(e);
                            }
                          }
                        }}
                        className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer ${!notification.isRead ? 'bg-blue-50/30' : ''}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`text-sm ${!notification.isRead ? 'font-bold text-slate-800' : 'font-medium text-slate-600'}`}>
                            {notification.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-medium">{notification.time}</span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{notification.message}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 border-t border-slate-100 bg-slate-50">
                    <button className="w-full py-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors">
                      Mark all as read
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="h-8 w-px bg-slate-200 mx-1 sm:mx-2 hidden sm:block"></div>

            {/* Profile Dropdown Container */}
            <div className="relative" ref={profileRef}>
              <div
                className="flex items-center gap-3 pl-2 cursor-pointer group select-none"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <div className="relative">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_BASE_URL.replace('/api', '')}${user.avatar_url}`} className="w-9 h-9 rounded-full border-2 border-slate-200 group-hover:border-blue-300 transition-all object-cover" alt="Profile" />
                  ) : (
                    <div className="w-9 h-9 rounded-full border-2 border-slate-200 group-hover:border-blue-300 transition-all bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                      {(user?.full_name || user?.fullName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
                <ChevronDown size={16} className={`text-slate-400 group-hover:text-slate-600 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </div>

              {/* Dropdown Menu */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/60 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* Account Info Header */}
                  <div className="p-4 bg-slate-50/50 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-400 tracking-wider mb-1">Account</p>
                    <div className="flex items-center gap-3">
                      {user?.avatar_url ? (
                        <img src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_BASE_URL.replace('/api', '')}${user.avatar_url}`} className="w-10 h-10 rounded-lg object-cover" alt="Avatar" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                          {(user?.full_name || user?.fullName || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{user?.full_name || user?.fullName || 'User'}</p>
                        <p className="text-xs text-slate-500 truncate font-medium">{user?.email || 'user@example.com'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Links */}
                  <div className="p-2">
                    <DropdownLink
                      icon={<UserIcon size={18} />}
                      label="Profile"
                      onClick={() => { setActiveTab('profile'); setIsProfileOpen(false); }}
                    />
                    <DropdownLink
                      icon={<Building size={18} />}
                      label="My Organisations"
                      onClick={() => { setActiveTab('organisations'); setIsProfileOpen(false); }}
                    />
                    <DropdownLink
                      icon={<Settings size={18} />}
                      label="Settings"
                      onClick={() => { setActiveTab('settings'); setIsProfileOpen(false); }}
                    />
                  </div>

                  {/* Footer Action */}
                  <div className="p-2 border-t border-slate-100 bg-slate-50/30">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide p-4 sm:p-6 lg:p-8">
          {children}
        </div>

        {/* Global Confirmation Modal */}
        <ConfirmModal
          isOpen={confirmModalConfig.isOpen}
          onClose={() => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))}
          onConfirm={confirmModalConfig.onConfirm}
          title={confirmModalConfig.title}
          message={confirmModalConfig.message}
          type={confirmModalConfig.type}
          confirmText={confirmModalConfig.confirmText}
          cancelText={confirmModalConfig.cancelText}
          positionRect={confirmModalConfig.positionRect}
        />
      </main>
    </div>
  );
};

const SidebarItem: React.FC<{ label: string, active?: boolean, onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${active
      ? 'bg-blue-50 text-blue-700 border-r-4 border-blue-600'
      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
      }`}
  >
    <span>{label}</span>
  </button>
);

const HeaderIconButton: React.FC<{ icon: React.ReactNode, onClick?: () => void, active?: boolean }> = ({ icon, onClick, active }) => (
  <button
    onClick={onClick}
    className={`p-2 rounded-lg transition-colors border ${active
      ? 'bg-blue-50 text-blue-600 border-blue-200'
      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 border-transparent hover:border-slate-200'
      }`}
  >
    {icon}
  </button>
);

const DropdownLink: React.FC<{ icon: React.ReactNode, label: string, onClick?: () => void }> = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-all"
  >
    <span className="text-slate-400 group-hover:text-blue-600">{icon}</span>
    {label}
  </button>
);

export default Layout;
