import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  Bell,
  User,
  ChevronDown,
  MapPin,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  Briefcase,
  FileText,
  Calendar,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Check,
  Filter as FilterIcon,
  Search as SearchIcon,
  RotateCcw,
  Settings,
  LogOut,
  Mail,
  Heart,
  Bookmark,
  PlayCircle,
  Play,
  Video,
  ShieldCheck,
  Target,
  Download,
  MessageSquare,
  Handshake,
  Send,
  Shield,
  Eye,
  ArrowUpRight,
  Layers,
  Globe,
  Info,
  Lightbulb,
  Zap,
  CheckCircle2,
  Building2,
  Trophy,
  Activity,
  Camera,
  X,
  Lock
} from 'lucide-react';
import { SECTORS, INVESTMENT_TYPES, PROVINCES } from './constants';
import ProfileView from './components/ProfileView';
import { listingService } from '../../services/listingService';
import { conversationService } from '../../services/conversationService';
import { userService } from '../../services/userService';
import { Opportunity, FilterState, Sector, InvestmentType, RiskLevel } from './types';
import { API_BASE_URL } from '../../services/api';
import { notificationService } from '../../services/notificationService';
import { meetingService } from '../../services/meetingService';
import { formatCurrency } from '../../utils/formatCurrency';

// Detail Components
import { OverviewTab } from './components/details/OverviewTab';
import { FinancialsTab } from './components/details/FinancialsTab';
import { MediaDocsTab } from './components/details/MediaDocsTab';
import { LocationTab } from './components/details/LocationTab';
import { getCoordinatesForLocation } from '../../utils/districtCoordinates';
import { ConfirmModal } from '../../components/ConfirmModal';
import ImageEditorModal from './components/ImageEditorModal';

type ViewType = 'dashboard' | 'profile' | 'settings';

const InvestorDashboard: React.FC = () => {
  const location = useLocation();
  const { titleSlug } = useParams<{ titleSlug?: string }>();
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    sectors: [],
    type: 'All',
    location: 'All',
    minBudget: 0,
    maxBudget: 1000000000
  });
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savedListings, setSavedListings] = useState<any[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;
  const [isSectorDropdownOpen, setIsSectorDropdownOpen] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isBudgetDropdownOpen, setIsBudgetDropdownOpen] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isCoverLightboxOpen, setIsCoverLightboxOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [recentOpportunities, setRecentOpportunities] = useState<Opportunity[]>([]);

  // Image Editor State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedImageSrc, setSelectedImageSrc] = useState<string>('');
  const notificationsRef = useRef<HTMLDivElement>(null);

  const sectorDropdownRef = useRef<HTMLDivElement>(null);
  const typeDropdownRef = useRef<HTMLDivElement>(null);
  const locationDropdownRef = useRef<HTMLDivElement>(null);
  const budgetDropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<any>(null);
  const [investments, setInvestments] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);

  const [settingsTab, setSettingsTab] = useState<'password' | 'delete'>('password');
  const [isEditing, setIsEditing] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    avatar_url: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [showAvatarDropdown, setShowAvatarDropdown] = useState(false);
  // Effect to sync view with URL
  useEffect(() => {
    if (titleSlug === 'profile') {
      setActiveView('profile');
      setSelectedOpportunity(null);
    } else if (titleSlug === 'settings') {
      setActiveView('settings');
      setSelectedOpportunity(null);
    } else if (titleSlug === 'explore' || !titleSlug) {
      setActiveView('dashboard');
      setSelectedOpportunity(null);
    }
  }, [titleSlug]);

  const avatarDropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Confirmation Modals State
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'danger' | 'warning' | 'info' | 'success';
    confirmText: string;
    positionRect?: DOMRect | null;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'warning',
    confirmText: 'Confirm',
    positionRect: null,
    onConfirm: () => { }
  });

  // Effect to sync formData with user when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.full_name || user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        avatar_url: user.avatar_url || user.avatar || ''
      });
    }
  }, [user]);

  const handleRemovePhoto = async () => {
    try {
      const updatedUser = await userService.updateProfile({ ...formData, avatar_url: '' });
      setUser(updatedUser);
      setFormData(prev => ({ ...prev, avatar_url: '' }));
      setShowAvatarDropdown(false);
    } catch (err) {
      console.error('Failed to remove photo:', err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setSelectedImageSrc(objectUrl);
    setIsEditorOpen(true);
    setShowAvatarDropdown(false);

    // reset file input so the same file can be selected again if needed
    e.target.value = '';
  };

  const handleSaveCroppedImage = async (croppedFile: File) => {
    try {
      const uploadedUrl = await userService.uploadAvatar(croppedFile);

      // Instantly update the backend and UI user state
      const updatedUser = await userService.updateProfile({ ...formData, avatar_url: uploadedUrl });
      setUser(updatedUser);
      setFormData(prev => ({ ...prev, avatar_url: uploadedUrl }));
      setIsEditorOpen(false);
    } catch (error) {
      console.error('Upload Error:', error);
      alert('Failed to upload image. Please try again.');
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updatedUser = await userService.updateProfile(formData);
      setUser(updatedUser);
      setIsEditing(false);
    } catch (error: any) {
      console.error('Failed to save profile:', error);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setConfirmModalConfig({
        isOpen: true,
        title: "Password Mismatch",
        message: "New passwords do not match! Please check and try again.",
        type: "warning",
        confirmText: "Fix It",
        onConfirm: () => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }
    try {
      await userService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      alert("Password updated successfully!");
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      alert("Failed to update password. Please check your current password.");
    }
  };

  const handleDeleteAccount = (e?: React.MouseEvent) => {
    const rect = e?.currentTarget?.getBoundingClientRect();
    setConfirmModalConfig({
      isOpen: true,
      title: "Delete Account",
      message: "Are you sure you want to permanently delete your account? This action cannot be undone.",
      type: "danger",
      confirmText: "Delete Account",
      positionRect: rect || null,
      onConfirm: async () => {
        try {
          await userService.deleteAccount();
          userService.signOut();
        } catch (error) {
          alert("Failed to delete account. Please try again.");
        } finally {
          setConfirmModalConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleSignOutClick = (e?: React.MouseEvent) => {
    // Anchor to the persistent navbar menu button instead of the closing dropdown
    const rect = accountMenuRef.current?.getBoundingClientRect();
    setConfirmModalConfig({
      isOpen: true,
      title: "Sign Out",
      message: "Are you sure you want to sign out of InvestRwanda?",
      type: "danger",
      confirmText: "Sign Out",
      positionRect: rect || null,
      onConfirm: () => {
        userService.signOut();
      }
    });
  };

  useEffect(() => {
    if (isCoverLightboxOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isCoverLightboxOpen]);

  const handleBookMeeting = (e?: React.MouseEvent) => {
    if (!selectedOpportunity) return;
    const rect = e?.currentTarget?.getBoundingClientRect();
    setConfirmModalConfig({
      isOpen: true,
      title: "Book a Meeting",
      message: `You are about to book a meeting regarding "${selectedOpportunity.title}". This will open Google Calendar in a new tab to schedule the appointment.`,
      type: "info",
      confirmText: "Proceed",
      positionRect: rect || null,
      onConfirm: () => {
        window.open("https://calendar.app.google/GjmzFgKCYKgtd8T79", "_blank");
        setConfirmModalConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const fetchData = async () => {
    // 1. Fetch User Profile
    const fetchProfile = async () => {
      const storedUser = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
      if (storedUser) setUser(JSON.parse(storedUser));

      try {
        const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
        if (token) {
          const res = await fetch(`${API_BASE_URL}/auth/me?t=${Date.now()}`, { headers: { Authorization: `Bearer ${token}` } });
          if (res.ok) {
            const data = await res.json();
            const userData = data.user || data;
            setUser(userData);
            localStorage.setItem('invest_rwanda_user', JSON.stringify(userData));
            localStorage.setItem('user', JSON.stringify(userData));
          }
        }
      } catch (e) {
        console.error('Profile fetch error', e);
      }
    };

    // 2. Fetch Listings
    const fetchListings = async () => {
      try {
        setLoading(true);
        const response = await listingService.getAllListings();
        // Map Listing items to Opportunity items
        const mappedOpportunities: Opportunity[] = (response.listings || []).map((item: any) => ({
          id: item?.id || Math.random().toString(),
          title: item?.title || 'Untitled Opportunity',
          sector: (item?.category || item?.sector || Sector.Agriculture) as Sector,
          type: (item?.investmentType || item?.type || InvestmentType.Startup) as InvestmentType,
          location: {
            province: item?.location?.province || item?.province || '',
            district: item?.location?.district || item?.district || '',
            sector: item?.location?.sector || item?.sector || '',
            cell: item?.location?.cell || item?.cell || '',
            village: item?.location?.village || item?.village || '',
            coords: item?.latitude && item?.longitude
              ? { lat: parseFloat(item.latitude), lng: parseFloat(item.longitude) }
              : getCoordinatesForLocation(
                item?.location?.district || item?.district || '',
                item?.location?.sector || item?.sector || ''
              )
          },
          fundingNeeded: item?.fundingNeeded || item?.asking || item?.asking_price || 'N/A',
          pitch: item?.pitchContent || item?.pitch_description || item?.description || 'No pitch available.',
          coverImage: item?.image || item?.cover_image_url || item?.coverImageUrl || item?.gallery?.[0]?.url || 'https://via.placeholder.com/800',
          thumbnail: item?.image || item?.thumbnail || item?.cover_image_url || item?.coverImageUrl || item?.gallery?.[0]?.url || 'https://via.placeholder.com/400',
          fullDescription: item?.description || '',
          problem: item?.problem || '',
          solution: item?.solution || '',
          problemSolution: item?.problemSolution || (item?.problem ? `${item.problem}\n\n${item.solution}` : ''),
          productDescription: item?.productDescription || '',
          valueProposition: item?.valueProposition || '',
          executiveSummary: item?.description || '',
          competitiveAdvantage: item?.competitiveAdvantage || '',
          marketOpportunity: item?.marketOpportunity || '',
          expansionVision: item?.expansionVision || '',
          roi: item?.roi || item?.expectedRoi || item?.expected_roi || 'N/A',
          expectedROI: item?.expectedROI || item?.roi || item?.expectedRoi || 'N/A',
          riskLevel: (item?.riskLevel || item?.risk_level || 'Medium') as RiskLevel,
          duration: item?.investmentDuration || item?.duration || 'N/A',
          gallery: Array.isArray(item?.gallery) && item.gallery.length > 0
            ? item.gallery.map((g: any) => g.url || g)
            : [item?.image].filter(Boolean) as string[],
          landPhotos: Array.isArray(item?.landPhotos) ? item.landPhotos.map((p: any) => p.url || p) : [],

          // High-Fidelity Sync Fields
          structureType: item?.structureType || item?.structure_type || 'Private',
          breakEvenTimeline: item?.breakEvenTimeline || item?.break_even_timeline || 'N/A',
          useOfFunds: item?.useOfFunds || item?.use_of_funds || '',
          reportingFrequency: item?.reportingFrequency || item?.reporting_frequency || 'N/A',
          walkthroughVideoUrl: item?.walkthroughVideoUrl || item?.walkthrough_video_url,
          founderVideoUrl: item?.founderVideoUrl || item?.founder_video_url,
          pitchVideoUrl: item?.pitchVideoUrl || item?.pitch_video_url || item?.walkthroughVideoUrl,
          timelineMilestone: item?.timelineMilestone || item?.timeline_milestone || '',
          revenueModel: item?.revenueModel || item?.revenue_model || '',

          team: item?.teamContent || item?.team || [],
          organization: item?.organization || {
            name: item?.founder || item?.founderName || 'Private Seller',
            type: item?.structureType || 'Private',
            founded: item?.established || item?.year_established || 'N/A',
            trackRecord: item?.trackRecord || 'N/A'
          },
          documents: (item?.financialDocuments || item?.documents || []).map((doc: any) => ({
            name: doc.name || doc.file_name || 'Document',
            type: doc.type || 'PDF',
            size: doc.size || doc.file_size || 'N/A',
            url: doc.url || doc.file_url || '#'
          })),
          isVerified: item?.status === 'Approved' || item?.verified === true,
          verified: item?.status === 'Approved' || item?.verified === true,
          status: item?.status || 'Active',
          founderEmail: item?.founderEmail || item?.founder_email,
          founderId: item?.founderId || item?.founder_id,
          founderName: item?.founderName || item?.founder_name || item?.founder || '',
          founderBio: item?.founderBio || item?.founder_bio || '',
          financials: {
            revenue: item?.revenue || item?.annual_revenue || '',
            growth: item?.financials?.growth || '',
            margin: item?.financials?.margin || '',
            forecast: item?.financials?.forecast || '',
            structure: item?.structureType || item?.structure_type || 'Private',
            frequency: item?.reportingFrequency || item?.reporting_frequency || 'N/A',
            breakeven: item?.breakEvenTimeline || item?.break_even_timeline || 'N/A',
            useOfFunds: item?.useOfFunds && Array.isArray(item.useOfFunds) ? item.useOfFunds : []
          }
        }));
        setOpportunities(mappedOpportunities);
      } catch (error) {
        console.error('Failed to fetch opportunities:', error);
      } finally {
        setLoading(false);
      }
    };

    // 3. Fetch Investments (Deal History)
    const fetchInvestments = async () => {
      try {
        const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
        if (token) {
          const res = await fetch(`${API_BASE_URL}/investments?t=${Date.now()}`, { headers: { Authorization: `Bearer ${token}` } });
          if (res.ok) {
            const data = await res.json();
            setInvestments(Array.isArray(data) ? data : []);
          }
        }
      } catch (e) {
        console.error('Investments fetch error', e);
        setInvestments([]);
      }
    };

    // 4. Fetch Saved Listings (to populate savedIds)
    const fetchSaved = async () => {
      try {
        const response = await listingService.getSavedListings();
        if (response && response.saved_listings) {
          const ids = new Set(response.saved_listings.map((item: any) => String(item.id)));
          setSavedIds(ids);
          setSavedListings(response.saved_listings);
        }
      } catch (error) {
        console.error('Failed to fetch saved listings:', error);
      }
    };

    // 5. Fetch Meetings
    const fetchMeetings = async () => {
      try {
        const response = await meetingService.getMeetings();
        setMeetings(response.meetings || []);
      } catch (error) {
        console.error('Failed to fetch meetings:', error);
      }
    };

    await Promise.all([fetchProfile(), fetchListings(), fetchInvestments(), fetchSaved(), fetchMeetings()]);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Create a reusable slug generator
  const createSlug = (title?: string) => {
    if (!title) return '';
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // remove non-word chars
      .replace(/[\s_-]+/g, '-') // replace spaces, underscores with hyphens
      .replace(/^-+|-+$/g, ''); // trim hyphens
  };

  // Sync selectedOpportunity with the URL titleSlug
  useEffect(() => {
    if (opportunities.length === 0) return; // Wait for data to load

    const reservedKeywords = ['profile', 'settings', 'explore'];
    if (titleSlug && !reservedKeywords.includes(titleSlug)) {
      // Find the opportunity that matches this slug
      const found = opportunities.find(opt => opt.title && createSlug(opt.title) === titleSlug);
      if (found && (!selectedOpportunity || found.id !== selectedOpportunity.id)) {
        setSelectedOpportunity(found);
        setActiveView('dashboard');
      } else if (!found) {
        // Clear selection if invalid slug
        setSelectedOpportunity(null);
      }
    } else if (selectedOpportunity && (location.pathname === '/explore' || reservedKeywords.includes(titleSlug || ''))) {
      setSelectedOpportunity(null);
    }
  }, [titleSlug, opportunities, location.pathname]);


  useEffect(() => {
    // Poll notifications
    const fetchNotifications = async () => {
      try {
        const data = await notificationService.getNotifications();
        setNotifications(data);
      } catch (e) {
        console.error('Notifications fetch error', e);
        setNotifications([]);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);

    // Initial load of recent opportunities
    const savedOpts = localStorage.getItem('invest_rwanda_recent_opportunities');
    if (savedOpts) {
      try {
        setRecentOpportunities(JSON.parse(savedOpts));
      } catch (e) {
        console.error('Failed to parse recent opportunities', e);
      }
    }

    return () => clearInterval(interval);
  }, []);

  const saveRecentOpportunity = (opportunity: Opportunity) => {
    setRecentOpportunities(prev => {
      const filtered = prev.filter(o => o.id !== opportunity.id);
      const updated = [opportunity, ...filtered].slice(0, 5);
      localStorage.setItem('invest_rwanda_recent_opportunities', JSON.stringify(updated));
      return updated;
    });
  };

  const clearRecentOpportunities = () => {
    setRecentOpportunities([]);
    localStorage.removeItem('invest_rwanda_recent_opportunities');
  };


  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (sectorDropdownRef.current && !sectorDropdownRef.current.contains(target)) setIsSectorDropdownOpen(false);
      if (typeDropdownRef.current && !typeDropdownRef.current.contains(target)) setIsTypeDropdownOpen(false);
      if (locationDropdownRef.current && !locationDropdownRef.current.contains(target)) setIsLocationDropdownOpen(false);
      if (budgetDropdownRef.current && !budgetDropdownRef.current.contains(target)) setIsBudgetDropdownOpen(false);
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) setShowSearchResults(false);
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) setIsAccountMenuOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(target)) setIsNotificationsOpen(false);
      if (avatarDropdownRef.current && !avatarDropdownRef.current.contains(target)) setShowAvatarDropdown(false);
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
    };
  }, []);

  const filteredOpportunities = useMemo(() => {
    const filtered = opportunities.filter(opt => {
      const title = opt?.title || '';
      const pitch = opt?.pitch || '';
      const search = (filters.search || '').toLowerCase();

      const matchesSearch = title.toLowerCase().includes(search) ||
        pitch.toLowerCase().includes(search);
      const matchesSector = filters.sectors.length === 0 || filters.sectors.includes(opt.sector);
      const matchesType = filters.type === 'All' || opt.type === filters.type;
      const matchesLocation = filters.location === 'All' || opt?.location?.province === filters.location;

      // Parse budget from string (e.g., "$100,000" or "100k") to number
      const parseBudget = (val: any): number => {
        if (typeof val === 'number') return val;
        if (!val || val === 'N/A') return 0;
        const cleaned = String(val).replace(/[^0-9.]/g, '');
        return parseFloat(cleaned) || 0;
      };

      const budgetValue = parseBudget(opt.fundingNeeded);
      // If the budget is "N/A" (0 from parseBudget) and the user hasn't touched the budget sliders (0 to 1B)
      // then we should include it. Otherwise, strictly evaluate.
      const isBudgetFilterDefault = filters.minBudget === 0 && filters.maxBudget === 1000000000;
      const matchesBudget = isBudgetFilterDefault || (budgetValue >= filters.minBudget && budgetValue <= filters.maxBudget);

      return matchesSearch && matchesSector && matchesType && matchesLocation && matchesBudget;
    });

    return filtered.sort((a, b) => {
      if (a.status === 'Deal Closed' && b.status !== 'Deal Closed') return 1;
      if (a.status !== 'Deal Closed' && b.status === 'Deal Closed') return -1;
      return 0;
    });
  }, [filters, opportunities]);

  const searchResults = useMemo(() => {
    const search = (filters.search || '').toLowerCase().trim();
    if (search.length < 2) return [];

    return opportunities.filter(opt => {
      const title = (opt?.title || '').toLowerCase();
      const location = `${opt?.location?.province} ${opt?.location?.district}`.toLowerCase();
      const sector = (opt?.sector || '').toLowerCase();

      return title.includes(search) ||
        location.includes(search) ||
        sector.includes(search);
    }).slice(0, 5); // Limit to top 5 results for the popup
  }, [opportunities, filters.search]);

  const toggleSector = (sector: Sector) => {
    setFilters(prev => {
      const isSelected = prev.sectors.includes(sector);
      if (isSelected) {
        return { ...prev, sectors: prev.sectors.filter(s => s !== sector) };
      } else {
        return { ...prev, sectors: [...prev.sectors, sector] };
      }
    });
  };

  const toggleSave = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await listingService.toggleSaveListing(id);
      setSavedIds(prev => {
        const newSaved = new Set(prev);
        if (newSaved.has(id)) newSaved.delete(id);
        else newSaved.add(id);
        return newSaved;
      });
    } catch (error) {
      console.error('Failed to toggle save:', error);
    }
  };

  const handleViewOpportunity = (opportunity: any) => {
    saveRecentOpportunity(opportunity);

    // Update URL and navigation state so React Router stays perfectly in sync
    const targetUrl = `/${createSlug(opportunity.title)}`;
    if (window.location.pathname !== targetUrl) {
      navigate(targetUrl);
    }

    // Explicitly update selection state for immediate response
    setSelectedOpportunity(opportunity);

    // Record view asynchronously
    if (opportunity?.id) {
      listingService.recordView(opportunity.id).catch(err => {
        console.error('Failed to record view:', err);
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNotificationClick = async (notification: any) => {
    try {
      await notificationService.markAsRead(notification.id);
      setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n));
    } catch (e) {
      console.error('Failed to mark notification as read', e);
    }

    setIsNotificationsOpen(false);
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead(notifications);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };


  const handleSendMessage = (e: React.MouseEvent) => {
    e.stopPropagation();
    const message = messageInput.trim() || "I am interested in this opportunity.";
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/250787932359?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setMessageInput('');
  };


  return (
    <div className="min-h-screen flex flex-col antialiased bg-white">
      {/* Navigation Bar - Glassmorphism Refresh */}
      <nav className="sticky top-0 z-[100] bg-white/70 backdrop-blur-xl border-b border-white/20 px-4 py-3 sm:px-6 sm:py-4 md:px-12 flex items-center justify-between shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-10">
          <div className="flex items-center space-x-2.5 cursor-pointer group shrink-0" onClick={() => navigate('/explore')}>
            <div className="w-11 h-11 bg-slate-950 rounded-xl flex items-center justify-center shadow-xl group-hover:bg-blue-600 transition-all duration-300 transform group-hover:scale-105">
              <span className="text-white font-black text-xl">R</span>
            </div>
            <span className="text-2xl font-black tracking-tighter text-slate-950 group-hover:text-blue-600 transition-colors hidden sm:block">InvestRwanda</span>
          </div>

          <div className="hidden lg:flex items-center relative" ref={searchContainerRef}>
            <div className={`flex items-center bg-slate-50 border ${showSearchResults ? 'border-blue-400 bg-white ring-4 ring-blue-50' : 'border-slate-200'} rounded-2xl px-5 py-2.5 w-96 transition-all shadow-sm`}>
              <SearchIcon className={`w-4 h-4 ${showSearchResults ? 'text-blue-500' : 'text-slate-400'} mr-3`} />
              <input
                type="text"
                placeholder="Search Deals, Locations, Categories..."
                className="bg-transparent border-none outline-none w-full text-sm font-semibold text-slate-700 placeholder:text-slate-400"
                value={filters.search}
                onFocus={() => setShowSearchResults(true)}
                onChange={(e) => {
                  setFilters({ ...filters, search: e.target.value });
                  setShowSearchResults(true);
                }}
              />
            </div>

            {showSearchResults && (
              <div className="absolute top-[calc(100%+8px)] left-0 w-[450px] bg-white border border-slate-100 rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">

                {/* Recently Viewed Opportunities Section */}
                {filters.search.trim() === '' && recentOpportunities.length > 0 && (
                  <div className="border-b border-slate-50">
                    <div className="p-3 bg-slate-50/50 flex justify-between items-center px-4">
                      <div className="flex items-center gap-2">
                        <Eye className="w-3 h-3 text-slate-400" />
                        <span className="text-[11px] font-semibold text-slate-500 tracking-wider">Recently Viewed</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          clearRecentOpportunities();
                        }}
                        className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors"
                      >
                        Clear History
                      </button>
                    </div>
                    <div className="p-2 space-y-1">
                      {recentOpportunities.map((opt) => (
                        <div
                          key={opt.id}
                          onClick={() => {
                            setSelectedOpportunity(opt);
                            setShowSearchResults(false);
                            saveRecentOpportunity(opt);
                          }}
                          className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-all group border border-transparent hover:border-slate-100"
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 shadow-sm">
                            <img src={opt.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-slate-800 truncate mb-1">{opt.title}</h4>
                            <div className="flex items-center text-[10px] font-bold text-slate-500">
                              <span className="text-blue-600 truncate max-w-[120px]">{opt.sector}</span>
                              <span className="mx-1.5 text-slate-300"></span>
                              <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                              <span className="truncate max-w-[150px]">{opt.location.district}{opt.location.province ? `, ${opt.location.province}` : ''}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-all" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {filters.search.trim().length >= 2 && (
                  <>
                    <div className="p-3 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                      <span className="text-[11px] font-semibold text-slate-500 tracking-wider pl-2">Top Results</span>
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{searchResults.length} Results</span>
                    </div>

                    <div className="max-h-[380px] overflow-y-auto">
                      {searchResults.length === 0 ? (
                        <div className="p-8 text-center">
                          <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                            <SearchIcon className="w-5 h-5 text-slate-300" />
                          </div>
                          <p className="text-sm font-bold text-slate-600">No matches found</p>
                          <p className="text-xs text-slate-400 mt-1">Try a different keyword or location</p>
                        </div>
                      ) : (
                        <div className="p-2 space-y-1">
                          {searchResults.map((opt) => (
                            <div
                              key={opt.id}
                              onClick={() => {
                                saveRecentOpportunity(opt);
                                setSelectedOpportunity(opt);
                                setShowSearchResults(false);
                              }}
                              className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-all group border border-transparent hover:border-slate-100"
                            >
                              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 shadow-sm">
                                <img src={opt.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-bold text-slate-800 truncate mb-1">{opt.title}</h4>
                                <div className="flex items-center text-[10px] font-bold text-slate-500">
                                  <span className="text-blue-600 truncate max-w-[120px]">{opt.sector}</span>
                                  <span className="mx-1.5 text-slate-300"></span>
                                  <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                                  <span className="truncate max-w-[150px]">{opt.location.district}{opt.location.province ? `, ${opt.location.province}` : ''}</span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-all" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </>
                )}

                {filters.search.trim().length >= 2 && searchResults.length > 0 && (
                  <div className="p-2 border-t border-slate-50 bg-slate-50/30">
                    <button
                      onClick={() => setShowSearchResults(false)}
                      className="w-full py-2.5 text-[10px] font-bold text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      View All Search Results
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-6">
          {/* Mobile Search Icon */}
          <button
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-50 transition-colors"
            aria-label="Search"
          >
            <SearchIcon className="w-5 h-5 text-slate-600" />
          </button>



          <div className="relative" ref={accountMenuRef}>
            <button
              onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
              className="flex items-center gap-2 hover:opacity-80 transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-blue-600 bg-slate-50 ring-2 ring-slate-100 shadow-sm group-hover:ring-blue-100 group-hover:shadow transition-all overflow-hidden relative">
                {user?.avatar_url || user?.avatar ? (
                  <img
                    src={(user?.avatar_url || user?.avatar).startsWith('http') ? (user?.avatar_url || user?.avatar) : `${API_BASE_URL.replace('/api', '')}${(user?.avatar_url || user?.avatar).startsWith('/') ? '' : '/'}${(user?.avatar_url || user?.avatar)}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    alt="Avatar"
                  />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isAccountMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isAccountMenuOpen && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-slate-100 rounded-[1.2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] z-[100] overflow-hidden animate-slide-right">
                <div className="p-2">
                  <div className="px-4 py-4 border-b border-slate-50 mb-1">
                    <div className="text-base font-bold text-slate-900 tracking-tight leading-none mb-1.5">{user?.full_name || user?.name || 'Guest'}</div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Mail className="w-3 h-3" />
                      <span className="text-[11px] font-medium truncate">{user?.email || 'N/A'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setIsAccountMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-[13px] font-bold text-slate-700 hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-3"><User className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" /> My Profile</div>
                  </button>
                  <button
                    onClick={() => {
                      navigate('/settings');
                      setIsAccountMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-[13px] font-bold text-slate-700 hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-3"><Settings className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" /> Settings</div>
                  </button>
                  <div className="h-px bg-slate-100 mx-3 my-1.5"></div>
                  <button
                    onClick={() => {
                      setIsAccountMenuOpen(false);
                      handleSignOutClick();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-bold text-red-500 hover:bg-red-50 transition-all"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Search Overlay (Centered Popup) */}
      {mobileSearchOpen && (
        <div className="lg:hidden fixed inset-0 z-[200] flex items-start justify-center pt-24 px-4 pb-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setMobileSearchOpen(false)}
          />

          {/* Centered Search Modal */}
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Search Input Area */}
            <div className="flex items-center bg-slate-50 border-b border-slate-100 px-5 py-4 w-full">
              <SearchIcon className="w-5 h-5 text-blue-500 mr-3 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search Deals, Locations..."
                className="bg-transparent border-none outline-none w-full text-base font-semibold text-slate-800 placeholder:text-slate-400"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
              <button
                onClick={() => setMobileSearchOpen(false)}
                className="ml-3 p-2 bg-slate-200/50 hover:bg-slate-200 rounded-full shrink-0 transition-colors"
                aria-label="Close search"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Results Area */}
            <div className="max-h-[60vh] overflow-y-auto w-full bg-white">
              {/* Recently Viewed Opportunities */}
              {filters.search.trim() === '' && recentOpportunities.length > 0 && (
                <div className="w-full">
                  <div className="p-3 bg-slate-50/80 flex justify-between items-center px-5 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-[11px] font-bold text-slate-500">Recently Viewed</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearRecentOpportunities();
                      }}
                      className="text-[11px] font-bold text-slate-400 hover:text-red-500 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="p-2 space-y-1">
                    {recentOpportunities.map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => {
                          setSelectedOpportunity(opt);
                          setMobileSearchOpen(false);
                          saveRecentOpportunity(opt);
                        }}
                        className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 active:bg-slate-100 cursor-pointer transition-all border border-transparent"
                      >
                        <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-sm bg-slate-100">
                          <img src={opt.coverImage} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-slate-800 truncate mb-1">{opt.title}</h4>
                          <div className="flex items-center text-[10px] font-bold text-slate-500">
                            <span className="text-blue-600 truncate max-w-[120px]">{opt.sector}</span>
                            <span className="mx-1.5 text-slate-300"></span>
                            <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                            <span className="truncate max-w-[150px]">{opt.location.district}{opt.location.province ? `, ${opt.location.province}` : ''}</span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-300" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Search Results */}
              {filters.search.trim().length >= 2 && (
                <div className="w-full">
                  <div className="p-3 bg-slate-50/80 border-b border-slate-100 flex justify-between items-center px-5">
                    <span className="text-[11px] font-semibold text-slate-500 tracking-wider">Top Results</span>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2.5 py-1 rounded-full">{searchResults.length}</span>
                  </div>
                  <div className="w-full">
                    {searchResults.length === 0 ? (
                      <div className="p-10 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <SearchIcon className="w-6 h-6 text-slate-300" />
                        </div>
                        <p className="text-base font-bold text-slate-700">No matches found</p>
                        <p className="text-sm text-slate-400 mt-1">Try a different keyword</p>
                      </div>
                    ) : (
                      <div className="p-2 space-y-1">
                        {searchResults.map((opt) => (
                          <div
                            key={opt.id}
                            onClick={() => {
                              saveRecentOpportunity(opt);
                              setSelectedOpportunity(opt);
                              setMobileSearchOpen(false);
                            }}
                            className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 active:bg-slate-100 cursor-pointer transition-all border border-transparent"
                          >
                            <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-sm bg-slate-100">
                              <img src={opt.coverImage} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-bold text-slate-800 truncate mb-1">{opt.title}</h4>
                              <div className="flex items-center text-[10px] font-bold text-slate-500">
                                <span className="text-blue-600 truncate max-w-[120px]">{opt.sector}</span>
                                <span className="mx-1.5 text-slate-300"></span>
                                <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                                <span className="truncate max-w-[150px]">{opt.location.district}{opt.location.province ? `, ${opt.location.province}` : ''}</span>
                              </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-300" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto no-scrollbar">
          {selectedOpportunity ? (
            /* INVESTMENT OPPORTUNITY DETAILS PAGE (NEW DESIGN) */
            <div className="min-h-screen pb-32 bg-gradient-to-br from-blue-50 via-white to-blue-50 animate-in fade-in duration-500">
              <div className="container mx-auto px-4 sm:px-6 pt-8 sm:pt-16 pb-12">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">

                  {/* LEFT SIDE: Poster Image Card */}
                  <div className="w-full lg:w-[420px] shrink-0">
                    <div className="relative aspect-[3/4] rounded-[1.8rem] overflow-hidden shadow-2xl cursor-pointer" onClick={() => setIsCoverLightboxOpen(true)}>
                      <img
                        src={selectedOpportunity.coverImage || selectedOpportunity.thumbnail}
                        className="w-full h-full object-cover"
                        alt="Opportunity Poster"
                      />

                      {/* Back Button Overlay */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/explore');
                          setSelectedOpportunity(null);
                        }}
                        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-md rounded-xl text-slate-900 text-xs font-bold shadow-lg hover:bg-white transition-all transform hover:-translate-x-1"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back
                      </button>
                    </div>
                  </div>

                  {/* RIGHT SIDE: Content & Details */}
                  <div className="flex-1 space-y-8 py-4">
                    <div className="space-y-4">
                      <div className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-full shadow-sm">
                        {selectedOpportunity.type}
                      </div>
                      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-[1.1]">
                        {selectedOpportunity.title}
                      </h1>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0">
                          <Layers className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 mb-1">Market Sector</div>
                          <div className="text-base font-bold text-slate-800">{selectedOpportunity.sector}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shrink-0">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 mb-1">Project Location</div>
                          <div className="text-base font-bold text-slate-800">
                            {selectedOpportunity.location.district}
                            {selectedOpportunity.location.province ? `, ${selectedOpportunity.location.province}` : ''}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Card Inner */}
                    <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-xl shadow-blue-900/5 border border-white relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                      <div className="relative z-10">
                        <div className="text-xs font-bold text-slate-400 mb-4">Investment Summary</div>
                        <div className="flex flex-wrap items-center gap-12 mb-8">
                          <div>
                            <div className="text-[10px] font-bold text-slate-400 mb-1">Total Needed</div>
                            <div className="text-2xl font-bold text-slate-900 tracking-tight">{formatCurrency(selectedOpportunity.totalCapitalRequired || selectedOpportunity.fundingNeeded)}</div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold text-slate-400 mb-1">Expected ROI</div>
                            <div className="text-2xl font-bold text-blue-600 tracking-tight">
                              {String(selectedOpportunity.expectedROI || selectedOpportunity.roi).includes('%')
                                ? (selectedOpportunity.expectedROI || selectedOpportunity.roi)
                                : `${selectedOpportunity.expectedROI || selectedOpportunity.roi}%`}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold text-slate-400 mb-1">Risk Profile</div>
                            <div className={`text-2xl font-bold tracking-tight ${selectedOpportunity.riskLevel === 'Low' ? 'text-emerald-600' :
                              selectedOpportunity.riskLevel === 'High' ? 'text-rose-600' : 'text-amber-600'
                              }`}>{selectedOpportunity.riskLevel}</div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                          <button
                            onClick={handleBookMeeting}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 group"
                          >
                            <Calendar className="w-5 h-5 transition-transform group-hover:scale-110" />
                            Connect & Book Meeting
                          </button>
                          <div className="relative flex-1">
                            <input
                              type="text"
                              placeholder="Ask about this opportunity..."
                              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-14 font-bold text-slate-700"
                              value={messageInput}
                              onChange={(e) => setMessageInput(e.target.value)}
                            />
                            <button
                              onClick={handleSendMessage}
                              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white shadow-md rounded-xl flex items-center justify-center text-blue-600 hover:scale-110 transition-transform"
                            >
                              <Send className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* TABS SECTION */}
              <main className="container mx-auto px-4 sm:px-6 py-12 max-w-6xl space-y-24">
                {[
                  {
                    id: 'overview',
                    title: "Opportunity Overview",
                    content: <OverviewTab data={selectedOpportunity} />
                  },
                  {
                    id: 'financials',
                    title: "Investment Financials",
                    content: <FinancialsTab data={selectedOpportunity} />
                  },
                  {
                    id: 'media',
                    title: "Media & Case Studies",
                    content: <MediaDocsTab data={selectedOpportunity} />
                  },
                  {
                    id: 'location',
                    title: "Project Location",
                    content: <LocationTab data={selectedOpportunity} />
                  }
                ].map((section) => (
                  <section key={section.id} id={section.id} className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="mb-10 flex items-center gap-4">
                      <div className="h-px flex-1 bg-blue-100"></div>
                      <h2 className="text-2xl font-bold text-slate-900 tracking-tight whitespace-nowrap">{section.title}</h2>
                      <div className="h-px flex-1 bg-blue-100"></div>
                    </div>
                    {section.content}
                  </section>
                ))}
              </main>

              {/* 3. INVESTOR ACTION BAR (BOTTOM) */}
              <div className="container mx-auto px-4 sm:px-6 pb-0 max-w-5xl">
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-3xl p-4 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-8 px-4">
                      <div>
                        <div className="text-[10px] text-gray-500 font-bold">Expected ROI</div>
                        <div className="text-sm font-bold text-blue-600">
                          {String(selectedOpportunity.expectedROI || selectedOpportunity.roi).includes('%')
                            ? (selectedOpportunity.expectedROI || selectedOpportunity.roi)
                            : `${selectedOpportunity.expectedROI || selectedOpportunity.roi}%`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-500 font-bold">Risk</div>
                        <div className={`text-sm font-bold ${selectedOpportunity.riskLevel === 'Low' ? 'text-green-600' :
                          selectedOpportunity.riskLevel === 'High' ? 'text-red-600' : 'text-amber-600'
                          }`}>{selectedOpportunity.riskLevel}</div>
                      </div>
                    </div>

                    <div className="flex items-center w-full md:w-auto space-x-3">
                      <div className="relative flex-1 md:w-64">
                        <input
                          type="text"
                          placeholder="Send a message to us..."
                          className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10 font-medium"
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                        />
                        <button
                          onClick={handleSendMessage}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 hover:scale-110 transition-transform"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                      <button
                        onClick={handleBookMeeting}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-transform whitespace-nowrap"
                      >
                        Connect Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {/* Cover Image Lightbox Modal */}
              {isCoverLightboxOpen && (
                <div 
                  className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in duration-300"
                  onClick={() => setIsCoverLightboxOpen(false)}
                >
                  <button 
                    onClick={() => setIsCoverLightboxOpen(false)}
                    className="absolute top-8 right-8 text-white/70 hover:text-white bg-white/10 p-3 rounded-full backdrop-blur-md transition-all z-50"
                  >
                    <X className="w-6 h-6" />
                  </button>
                  <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-12 overflow-hidden">
                    <img 
                      src={selectedOpportunity.coverImage || selectedOpportunity.thumbnail}
                      className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-500"
                      alt="Full Opportunity Cover"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : activeView === 'profile' ? (
            /* HIGH-FIDELITY INVESTOR PROFILE DASHBOARD */
            <ProfileView
              user={user}
              savedIds={savedIds}
              investments={investments}
              opportunities={opportunities}
              meetings={meetings}
              activities={notifications}
              savedListings={savedListings}
              onBack={() => navigate('/explore')}
              onEditProfile={() => setIsEditing(true)}
              onViewOpportunity={handleViewOpportunity}
              toggleSave={toggleSave}
            />
          ) : activeView === 'settings' ? (
            /* HIGH-FIDELITY ACCOUNT SETTINGS */
            <div className="flex flex-col bg-slate-50/30 min-h-screen animate-slide-up pb-20">
              <div className="py-16 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                  <button
                    onClick={() => navigate('/explore')}
                    className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors mb-8 font-bold text-sm group"
                  >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                  </button>

                  <div className="mb-10">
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
                              <input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:outline-none focus:border-blue-500 transition-colors" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 block">New Password</label>
                              <input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:outline-none focus:border-blue-500 transition-colors" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 block">Re-type password</label>
                              <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-semibold focus:outline-none focus:border-blue-500 transition-colors" />
                            </div>

                            <div className="pt-4 flex justify-end">
                              <button onClick={handleChangePassword} className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">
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
                              <input type="checkbox" checked={deleteConfirmed} onChange={(e) => setDeleteConfirmed(e.target.checked)} className="w-5 h-5 rounded-md border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer" />
                              <span className="text-sm font-bold text-slate-600 group-hover:text-red-700 transition-colors">I understand that I will lose access to my account forever and this cannot be undone!</span>
                            </label>

                            <button onClick={handleDeleteAccount} disabled={!deleteConfirmed} className="w-full py-4 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 shadow-xl shadow-red-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                              Delete Account
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* EXPLORE SECTION */
            <div className="flex flex-col">
              <div className="bg-white py-4 sm:py-8 px-4 sm:px-6 md:px-12 relative overflow-visible">
                <div className="max-w-7xl mx-auto">
                  {/* COMPACT CHIP-STYLE FILTER BAR */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 p-1 rounded-[1rem] relative z-40">

                    {/* Sector Chip */}
                    <div className="relative" ref={sectorDropdownRef}>
                      <button
                        onClick={() => setIsSectorDropdownOpen(!isSectorDropdownOpen)}
                        className={`flex items-center gap-3 pl-4 pr-3 py-2 rounded-[1rem] border transition-all ${isSectorDropdownOpen ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'}`}
                      >
                        <div className="flex flex-col items-start leading-tight">
                          <span className="text-[9px] font-bold text-slate-400">Market Sector</span>
                          <div className="flex items-center gap-1.5">
                            <Layers className={`w-3 h-3 ${filters.sectors.length > 0 ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className={`text-[11px] font-bold whitespace-nowrap ${filters.sectors.length > 0 ? 'text-blue-700' : 'text-slate-700'}`}>
                              {filters.sectors.length === 0 ? 'All Categories' : `${filters.sectors.length} Selected`}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isSectorDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isSectorDropdownOpen && (
                        <div className="absolute top-[calc(100%+8px)] left-0 w-72 bg-white border border-slate-100 rounded-[1.2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] z-[60] p-3 max-h-80 overflow-y-auto no-scrollbar animate-slide-right">
                          <button
                            onClick={() => { setFilters(f => ({ ...f, sectors: [] })); setIsSectorDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all mb-1 ${filters.sectors.length === 0 ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
                          >
                            All Strategic Sectors
                          </button>
                          <div className="h-px bg-slate-50 my-2 mx-3" />
                          {SECTORS.map(s => {
                            const isSelected = filters.sectors.includes(s);
                            return (
                              <button
                                key={s}
                                onClick={() => toggleSector(s)}
                                className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-[11px] font-bold transition-all mb-0.5 ${isSelected ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
                              >
                                <span className="truncate">{s}</span>
                                {isSelected && <Check className="w-3 h-3" />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Deal Type Chip */}
                    <div className="relative" ref={typeDropdownRef}>
                      <button
                        onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                        className={`flex items-center gap-3 pl-4 pr-3 py-2 rounded-[1rem] border transition-all ${isTypeDropdownOpen ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'}`}
                      >
                        <div className="flex flex-col items-start leading-tight">
                          <span className="text-[9px] font-bold text-slate-400">Deal Type</span>
                          <div className="flex items-center gap-1.5">
                            <Briefcase className={`w-3 h-3 ${filters.type !== 'All' ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className={`text-[11px] font-bold whitespace-nowrap ${filters.type !== 'All' ? 'text-blue-700' : 'text-slate-700'}`}>
                              {filters.type === 'All' ? 'All Deal Types' : filters.type}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isTypeDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isTypeDropdownOpen && (
                        <div className="absolute top-[calc(100%+8px)] left-0 w-64 bg-white border border-slate-100 rounded-[1.2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] z-[60] p-3 animate-slide-right">
                          <button
                            onClick={() => { setFilters({ ...filters, type: 'All' }); setIsTypeDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all mb-1 ${filters.type === 'All' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
                          >
                            All Deal Types
                          </button>
                          {INVESTMENT_TYPES.map(t => (
                            <button
                              key={t}
                              onClick={() => { setFilters({ ...filters, type: t }); setIsTypeDropdownOpen(false); }}
                              className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-[11px] font-bold transition-all mb-0.5 ${filters.type === t ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
                            >
                              <span>{t}</span>
                              {filters.type === t && <Check className="w-3 h-3" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Investment Hub Chip */}
                    <div className="relative" ref={locationDropdownRef}>
                      <button
                        onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                        className={`flex items-center gap-3 pl-4 pr-3 py-2 rounded-[1rem] border transition-all ${isLocationDropdownOpen ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'}`}
                      >
                        <div className="flex flex-col items-start leading-tight">
                          <span className="text-[9px] font-bold text-slate-400">Investment Hub</span>
                          <div className="flex items-center gap-1.5">
                            <Globe className={`w-3 h-3 ${filters.location !== 'All' ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className={`text-[11px] font-bold whitespace-nowrap ${filters.location !== 'All' ? 'text-blue-700' : 'text-slate-700'}`}>
                              {filters.location === 'All' ? 'All Locations' : filters.location}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isLocationDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isLocationDropdownOpen && (
                        <div className="absolute top-[calc(100%+8px)] left-0 w-56 bg-white border border-slate-100 rounded-[1.2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] z-[60] p-3 animate-slide-right">
                          <button
                            onClick={() => { setFilters({ ...filters, location: 'All' }); setIsLocationDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-[11px] font-extrabold transition-all mb-1 ${filters.location === 'All' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}
                          >
                            All Hubs
                          </button>
                          {PROVINCES.map(p => (
                            <button
                              key={p}
                              onClick={() => { setFilters({ ...filters, location: p }); setIsLocationDropdownOpen(false); }}
                              className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-[11px] font-bold transition-all mb-0.5 ${filters.location === p ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
                            >
                              <span>{p}</span>
                              {filters.location === p && <Check className="w-3 h-3" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Budget Range Chip */}
                    <div className="relative" ref={budgetDropdownRef}>
                      <button
                        onClick={() => setIsBudgetDropdownOpen(!isBudgetDropdownOpen)}
                        className={`flex items-center gap-3 pl-4 pr-3 py-2 rounded-[1rem] border transition-all ${isBudgetDropdownOpen ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300 shadow-sm'}`}
                      >
                        <div className="flex flex-col items-start leading-tight">
                          <span className="text-[9px] font-bold text-slate-400">Budget Range</span>
                          <div className="flex items-center gap-1.5">
                            <Target className={`w-3 h-3 ${(filters.minBudget > 0 || filters.maxBudget < 1000000000) ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className={`text-[11px] font-bold whitespace-nowrap ${(filters.minBudget > 0 || filters.maxBudget < 1000000000) ? 'text-blue-700' : 'text-slate-700'}`}>
                              {(filters.minBudget === 0 && filters.maxBudget === 1000000000) ? 'All Budgets' : `${formatCurrency(filters.minBudget)} - ${formatCurrency(filters.maxBudget)}`}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isBudgetDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isBudgetDropdownOpen && (
                        <div className="absolute top-[calc(100%+8px)] left-0 w-72 bg-white border border-slate-100 rounded-[1.2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] z-[60] p-6 animate-slide-right">
                          <div className="space-y-6">
                            <div className="space-y-3">
                              <label className="text-[10px] font-bold text-slate-400 block">Min Budget</label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={filters.minBudget === 0 ? '' : filters.minBudget.toLocaleString()}
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                    setFilters({ ...filters, minBudget: parseInt(val) || 0 });
                                  }}
                                  placeholder="0"
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                              </div>
                            </div>
                            <div className="space-y-3">
                              <label className="text-[10px] font-bold text-slate-400 block">Max Budget</label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={filters.maxBudget === 1000000000 ? '' : filters.maxBudget.toLocaleString()}
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9]/g, '');
                                    setFilters({ ...filters, maxBudget: parseInt(val) || 0 });
                                  }}
                                  placeholder="1,000,000,000"
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => { setFilters({ ...filters, minBudget: 0, maxBudget: 1000000000 }); setIsBudgetDropdownOpen(false); }}
                                className="flex-1 py-2 text-[10px] font-bold text-slate-500 hover:bg-slate-50 rounded-lg"
                              >
                                Reset
                              </button>
                              <button
                                onClick={() => setIsBudgetDropdownOpen(false)}
                                className="flex-1 py-2 bg-blue-600 text-white text-[10px] font-bold rounded-lg hover:bg-blue-700 transition-colors"
                              >
                                Apply
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Reset Pill */}
                    <button
                      onClick={() => setFilters({ search: '', sectors: [], type: 'All', location: 'All', minBudget: 0, maxBudget: 1000000000 })}
                      className="w-10 h-10 bg-slate-50 border border-slate-200 hover:border-red-200 rounded-[0.8rem] flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all group shrink-0"
                      title="Reset All Filters"
                    >
                      <RotateCcw className="w-3.5 h-3.5 group-hover:rotate-[-120deg] transition-transform duration-500" />
                    </button>
                  </div>
                </div>
              </div>

              {/* LISTING CARDS */}
              <div className="max-w-7xl mx-auto px-6 md:px-12 py-4">
                {filteredOpportunities.length > 0 ? (
                  <div className="space-y-12">
                    {(() => {
                      const allActive = filteredOpportunities.filter(opt => opt.status !== 'Deal Closed');
                      const allPast = filteredOpportunities.filter(opt => opt.status === 'Deal Closed');

                      // Unified list: Active first, then Past
                      const sortedDeals = [...allActive, ...allPast];
                      const pageItems = sortedDeals.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

                      const activeOnPage = pageItems.filter(opt => opt.status !== 'Deal Closed');
                      const pastOnPage = pageItems.filter(opt => opt.status === 'Deal Closed');

                      return (
                        <>
                          {activeOnPage.length > 0 && (
                            <div className="animate-slide-right">
                              <h2 className="text-xl font-black mb-6 flex items-center">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-blue-400 mr-2">
                                  Active
                                </span>
                                <span className="text-slate-900">Opportunities</span>
                                <span className="ml-3 px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">{allActive.length}</span>
                              </h2>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                                {activeOnPage.map((opt) => {
                                  const isSaved = savedIds.has(opt.id);
                                  return (
                                    <div
                                      key={opt.id}
                                      onClick={() => handleViewOpportunity(opt)}
                                      className="group relative bg-white rounded-[1rem] p-1 transition-all duration-300 cursor-pointer max-w-[340px] mx-auto w-full md:max-w-none"
                                    >
                                      <div className="relative rounded-[1rem] overflow-hidden flex flex-col h-full transition-all duration-300 shadow-sm hover:shadow-xl aspect-[3/3.5] sm:aspect-[3/4.2]">
                                        <img src={opt.thumbnail} alt={opt.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                        {/* Main background overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 via-slate-900/10 to-transparent z-10"></div>
                                        {/* Targeted bottom shadow for text clarity */}
                                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-15 pointer-events-none"></div>

                                        <div className="relative z-20 flex flex-col h-full">
                                          <div className="absolute top-0 left-0 pt-4 pl-4 z-30">
                                            <span className="bg-blue-600/90 backdrop-blur-md text-[9.5px] font-extrabold tracking-widest px-3 py-1.5 rounded-xl text-white border border-blue-600/50">
                                              {opt.type}
                                            </span>
                                          </div>
                                          <div className="pt-6 px-6 flex justify-end items-start">
                                            <button
                                              onClick={(e) => toggleSave(opt.id, e)}
                                              className={`w-8 h-8 flex items-center justify-center transition-all duration-300 ${isSaved ? 'text-blue-400 scale-110 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]' : 'text-white/70 hover:text-white hover:scale-110'}`}
                                            >
                                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                                            </button>
                                          </div>

                                          <div className="mt-auto p-6 space-y-4">
                                            <div>
                                              <h3 className="font-extrabold text-[1.1rem] leading-tight tracking-tight text-white line-clamp-1 group-hover:text-blue-200 transition-colors mb-1.5">
                                                {opt.title}
                                              </h3>
                                              <div className="flex items-center text-[10px] font-bold text-slate-300">
                                                <span className="text-blue-400">{opt.sector}</span>
                                                <span className="mx-1.5 text-slate-500"></span>
                                                <MapPin className="w-3 h-3 text-slate-400 mr-1" />
                                                <span className="truncate">{opt.location.district}{opt.location.province ? `, ${opt.location.province}` : ''}</span>
                                              </div>
                                            </div>

                                            <p className="text-slate-200 text-xs font-medium leading-relaxed line-clamp-2 italic opacity-90">
                                              "{opt.pitch}"
                                            </p>

                                            <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                                              <div>
                                                <span className="text-[9px] font-extrabold text-slate-400 tracking-widest block mb-1">Target</span>
                                                <span className="text-[1.1rem] font-extrabold text-white tracking-tighter">{formatCurrency(opt.fundingNeeded)}</span>
                                              </div>
                                              <div className="text-right">
                                                <span className="text-[9px] font-extrabold text-slate-400 tracking-widest block mb-1">ROI</span>
                                                <span className="text-[1.1rem] font-extrabold text-emerald-400 tracking-tighter">
                                                  {opt.roi.split(' ')[0].includes('%') ? opt.roi.split(' ')[0] : `${opt.roi.split(' ')[0]}%`}
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {pastOnPage.length > 0 && (
                            <div className="animate-slide-right pt-6">
                              <h2 className="text-xl font-black mb-6 flex items-center">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-blue-400 mr-2">
                                  Past
                                </span>
                                <span className="text-slate-900">Opportunities</span>
                                <span className="ml-3 px-2.5 py-1 bg-slate-200 text-slate-600 text-xs rounded-full">{allPast.length}</span>
                              </h2>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                                {pastOnPage.map((opt) => {
                                  const isSaved = savedIds.has(opt.id);
                                  return (
                                    <div
                                      key={opt.id}
                                      className="group relative bg-white rounded-[1rem] p-1 transition-all duration-300 cursor-default opacity-90 grayscale-[20%] max-w-[340px] mx-auto w-full md:max-w-none"
                                    >
                                      <div className="relative rounded-[1rem] overflow-hidden flex flex-col h-full transition-all duration-300 shadow-sm aspect-[3/3.5] sm:aspect-[3/4.2]">
                                        <img src={opt.thumbnail} alt={opt.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500" />
                                        {/* Main background overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 via-slate-900/10 to-transparent z-10"></div>
                                        {/* Targeted bottom shadow for text clarity */}
                                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-15 pointer-events-none"></div>

                                        <div className="relative z-20 flex flex-col h-full">
                                          <div className="absolute top-0 left-0 pt-4 pl-4 z-40">
                                            <span className="bg-slate-800/90 backdrop-blur-md text-[9px] font-extrabold tracking-widest px-3 py-1.5 rounded-md text-white border border-slate-600/30">
                                              {opt.type}
                                            </span>
                                          </div>
                                          <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] z-30 flex flex-col items-center justify-center rounded-[1rem]">
                                            <span className="text-white/90 font-black tracking-[0.2em] text-sm drop-shadow-md border border-white/20 px-4 py-2 rounded-full">Deal Closed</span>
                                          </div>
                                          <div className="pt-6 px-6 flex justify-end items-start">
                                            <button
                                              onClick={(e) => toggleSave(opt.id, e)}
                                              className={`w-8 h-8 flex items-center justify-center transition-all duration-300 z-40 ${isSaved ? 'text-blue-400 scale-110 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]' : 'text-white/70 hover:text-white hover:scale-110'}`}
                                            >
                                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                                            </button>
                                          </div>

                                          <div className="mt-auto p-6 space-y-4">
                                            <div>
                                              <h3 className="font-extrabold text-[1.1rem] leading-tight tracking-tight text-white line-clamp-1 transition-colors mb-1.5">
                                                {opt.title}
                                              </h3>
                                              <div className="flex items-center text-[10px] font-bold text-slate-300">
                                                <span className="text-slate-400">{opt.sector}</span>
                                                <span className="mx-1.5 text-slate-500"></span>
                                                <MapPin className="w-3 h-3 text-slate-400 mr-1" />
                                                <span className="truncate">{opt.location.district}{opt.location.province ? `, ${opt.location.province}` : ''}</span>
                                              </div>
                                            </div>

                                            <p className="text-slate-200 text-xs font-medium leading-relaxed line-clamp-2 italic opacity-90">
                                              "{opt.pitch}"
                                            </p>

                                            <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                                              <div>
                                                <span className="text-[9px] font-extrabold text-slate-400 tracking-widest block mb-1">Target</span>
                                                <span className="text-[1.1rem] font-extrabold text-white tracking-tighter">{formatCurrency(opt.fundingNeeded)}</span>
                                              </div>
                                              <div className="text-right">
                                                <span className="text-[9px] font-extrabold text-slate-400 tracking-widest block mb-1">ROI</span>
                                                <span className="text-[1.1rem] font-extrabold text-emerald-400 tracking-tighter">
                                                  {opt.roi.split(' ')[0].includes('%') ? opt.roi.split(' ')[0] : `${opt.roi.split(' ')[0]}%`}
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="py-40 flex flex-col items-center justify-center w-full animate-slide-up mt-8">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
                      <SearchIcon className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-3">No opportunities found</h3>
                    <p className="text-slate-500 font-medium">New listings will appear here soon.</p>
                  </div>
                )}

                {filteredOpportunities.length > itemsPerPage && (() => {
                  const totalPages = Math.ceil(filteredOpportunities.length / itemsPerPage);
                  const getPageNumbers = () => {
                    const pages: (number | '...')[] = [];
                    if (totalPages <= 7) {
                      for (let i = 1; i <= totalPages; i++) pages.push(i);
                    } else {
                      pages.push(1);
                      if (currentPage > 3) pages.push('...');
                      const start = Math.max(2, currentPage - 1);
                      const end = Math.min(totalPages - 1, currentPage + 1);
                      for (let i = start; i <= end; i++) pages.push(i);
                      if (currentPage < totalPages - 2) pages.push('...');
                      pages.push(totalPages);
                    }
                    return pages;
                  };
                  return (
                    <div className="mt-16 flex justify-center items-center gap-1.5 pb-12">
                      {getPageNumbers().map((page, idx) =>
                        page === '...' ? (
                          <span key={`ellipsis-${idx}`} className="w-10 h-10 flex items-center justify-center text-slate-400 font-bold text-sm select-none">...</span>
                        ) : (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page as number)}
                            className={`w-10 h-10 rounded-xl text-[12px] font-extrabold transition-all ${currentPage === page
                              ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                              : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'
                              }`}
                          >
                            {page}
                          </button>
                        )
                      )}
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="flex items-center gap-1.5 px-4 h-10 rounded-xl text-[12px] font-extrabold text-slate-600 hover:text-blue-600 hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all group ml-1"
                      >
                        Next <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </main>
        {
          isEditing && createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-500">
              <div className="bg-white/95 backdrop-blur-2xl rounded-[2.5rem] p-8 md:p-10 w-full max-w-lg shadow-[0_30px_100px_-20px_rgba(0,0,0,0.2)] animate-in zoom-in-95 duration-500 border border-white relative max-h-[90vh] overflow-y-auto no-scrollbar scroll-smooth">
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

                <div className="flex flex-col items-center mb-10 relative">
                  <div className="relative group/avatar">
                    <div className="w-28 h-28 rounded-full overflow-hidden relative flex items-center justify-center bg-slate-50">
                      {formData.avatar_url ? (
                        <img src={formData.avatar_url.startsWith('http') ? formData.avatar_url : `${API_BASE_URL.replace('/api', '')}${formData.avatar_url.startsWith('/') ? '' : '/'}${formData.avatar_url}`} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-4xl font-extrabold text-slate-400">
                          {(formData.name || 'U').charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Camera Button at corner */}
                    <button
                      onClick={() => setShowAvatarDropdown(!showAvatarDropdown)}
                      className="absolute bottom-0 right-0 w-9 h-9 bg-white rounded-full flex items-center justify-center text-slate-600 shadow-lg border border-slate-100 hover:bg-slate-50 hover:text-blue-600 transition-all z-10"
                      title="Update photo"
                    >
                      <Camera className="w-4 h-4" />
                    </button>

                    {/* Actions Dropdown */}
                    {showAvatarDropdown && (
                      <div
                        ref={avatarDropdownRef}
                        className="absolute top-[calc(100%+8px)] right-0 w-44 bg-white border border-slate-100 rounded-2xl shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)] z-[100] p-1.5 animate-in fade-in zoom-in-95 duration-200"
                      >
                        <button
                          onClick={() => {
                            fileInputRef.current?.click();
                            setShowAvatarDropdown(false);
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all"
                        >
                          <Camera className="w-3.5 h-3.5 text-slate-400" />
                          Upload photo
                        </button>
                        {formData.avatar_url && (
                          <button
                            onClick={handleRemovePhoto}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 transition-all"
                          >
                            <X className="w-3.5 h-3.5 text-red-400" />
                            Remove photo
                          </button>
                        )}
                      </div>
                    )}

                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5 mb-8">
                  <div className="space-y-2 col-span-2">
                    <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                  <div className="space-y-2 col-span-2">
                    <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Phone Number</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      placeholder="+250..."
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-xs font-bold text-slate-500 tracking-wider ml-1">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                      placeholder="City, Country"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 py-3.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-blue-500/20 hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-10 py-3.5 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        }
      </div >

      <ImageEditorModal
        isOpen={isEditorOpen}
        imageSrc={selectedImageSrc}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveCroppedImage}
      />

      {/* Confirmation Modal Overlay */}
      <ConfirmModal
        isOpen={confirmModalConfig.isOpen}
        onClose={() => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModalConfig.onConfirm}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        type={confirmModalConfig.type}
        confirmText={confirmModalConfig.confirmText}
        positionRect={confirmModalConfig.positionRect}
      />

    </div >
  );
};

export default InvestorDashboard;
