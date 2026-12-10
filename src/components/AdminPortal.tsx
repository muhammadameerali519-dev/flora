import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  X, Lock, ShoppingBag, DollarSign, Package,
  MessageCircle, Plus, Eye, EyeOff, LogOut, RefreshCw, Trash2,
  Upload, Camera, Image as ImageIcon, Link as LinkIcon, Bell,
  Edit3, Check, KeyRound, Users, Save
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { FloraLogo } from './FloraLogo';
import { LUXE_EASE } from './AntiGravityPrimitives';
import { Product, OrderStatus, SiteSettings, SocialPost } from '../types';
import { jewelryImg, handbagImg, beautyImg } from '../data/products';
import { uploadImageToStorage } from '../services/storageService';
import { getFriendlyAuthError } from '../services/firebaseErrors';
import {
  AdminProfile,
  fetchAdminsList,
  upsertAdminAccount,
  deleteAdminAccount,
} from '../services/authService';

export const AdminPortal: React.FC = () => {
  const {
    isAdminOpen,
    setIsAdminOpen,
    isAdminLoggedIn,
    authReady,
    adminProfile,
    loginWithEmail,
    sendPasswordReset,
    adminLogout,
    orders,
    updateOrderStatus,
    clearAllOrders,
    products,
    updateProduct,
    addProduct,
    deleteProduct,
    clearAllProducts,
    inquiries,
    updateInquiryStatus,
    deleteInquiry,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    deleteNotification,
    siteSettings,
    saveSiteSettings,
    socialPosts,
    upsertSocialPost,
    deleteSocialPost,
    showToast,
  } = useShop();

  // Auth Login & Password Reset state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);

  // Dashboard tabs
  const [activeTab, setActiveTab] = useState<
    'orders' | 'products' | 'inquiries' | 'notifications' | 'settings'
  >('orders');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');

  // Product Create / Edit modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    tagline: '',
    category: 'Jewelry',
    price: 12500,
    originalPrice: undefined,
    materials: '18K Rose Gold Plated',
    description: '',
    isNewArrival: true,
    isBestseller: false,
    rating: 5.0,
    reviewCount: 1,
  });

  // Firebase Storage upload state
  const [productImages, setProductImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quick card photo change
  const editCardFileInputRef = useRef<HTMLInputElement>(null);
  const [quickPhotoProductId, setQuickPhotoProductId] = useState<string | null>(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Admin accounts management state
  const [adminsList, setAdminsList] = useState<AdminProfile[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'super_admin'>('admin');
  const [isAdminTeamBusy, setIsAdminTeamBusy] = useState(false);

  // Gallery upload state
  const galleryFileInputRef = useRef<HTMLInputElement>(null);
  const [newPostCaption, setNewPostCaption] = useState('');
  const [newPostImageUrl, setNewPostImageUrl] = useState('');
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    if (isAdminOpen && isAdminLoggedIn && activeTab === 'settings') {
      fetchAdminsList()
        .then(setAdminsList)
        .catch((err) => console.warn('Could not load admins list:', err));
    }
  }, [isAdminOpen, isAdminLoggedIn, activeTab]);

  if (!isAdminOpen) return null;

  // Email/Password Sign-In or Password Reset
  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthBusy) return;
    setLoginError('');
    setLoginSuccess('');
    setIsAuthBusy(true);

    try {
      if (isResetMode) {
        await sendPasswordReset(email);
        setLoginSuccess(
          `Password reset link sent to ${email.trim()}. Please check your inbox and spam folder.`
        );
        setIsResetMode(false);
      } else {
        await loginWithEmail(email, password);
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setLoginError(getFriendlyAuthError(err));
    } finally {
      setIsAuthBusy(false);
    }
  };

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const filteredOrders =
    orderStatusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  // Upload images to Firebase Storage
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadError('');
    setIsUploadingImage(true);
    setUploadProgress(0);

    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const res = await uploadImageToStorage(files[i], 'products', (pct) => {
          setUploadProgress(pct);
        });
        uploadedUrls.push(res.downloadUrl);
      }
      if (uploadedUrls.length > 0) {
        setProductImages((prev) => [...prev, ...uploadedUrls]);
        showToast('Uploaded to Cloud Storage', `${uploadedUrls.length} image(s) stored securely`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image upload failed.';
      setUploadError(msg);
      showToast('Upload Error', msg);
    } finally {
      setIsUploadingImage(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setProductImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput('');
    showToast('Image Attached', 'URL added to product images');
  };

  const handleRemoveImage = (index: number) => {
    setProductImages((prev) => prev.filter((_, i) => i !== index));
  };

  const openCreateProductModal = () => {
    setEditingProduct(null);
    setProductImages([]);
    setImageUrlInput('');
    setUploadError('');
    setProductForm({
      name: '',
      tagline: '',
      category: 'Jewelry',
      price: 12500,
      originalPrice: undefined,
      materials: '18K Rose Gold Plated',
      description: '',
      isNewArrival: true,
      isBestseller: false,
      rating: 5.0,
      reviewCount: 1,
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setProductImages(prod.images || []);
    setImageUrlInput('');
    setUploadError('');
    setProductForm({
      name: prod.name,
      tagline: prod.tagline,
      category: prod.category,
      price: prod.price,
      originalPrice: prod.originalPrice,
      materials: prod.materials,
      description: prod.description,
      isNewArrival: !!prod.isNewArrival,
      isBestseller: !!prod.isBestseller,
      rating: prod.rating,
      reviewCount: prod.reviewCount,
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProduct) return;

    if (!productForm.name?.trim() || !productForm.price || Number(productForm.price) <= 0) {
      showToast('Validation Error', 'Please provide a valid product title and price');
      return;
    }

    setIsSavingProduct(true);
    try {
      const fallbackImg =
        productForm.category === 'Accessories'
          ? handbagImg
          : productForm.category === 'Beauty'
          ? beautyImg
          : jewelryImg;

      const finalImages = productImages.length > 0 ? productImages : [fallbackImg];

      if (editingProduct) {
        const updated: Product = {
          ...editingProduct,
          name: productForm.name.trim(),
          tagline: productForm.tagline?.trim() || 'Exclusive Flora Luxe Curation',
          category: (productForm.category as Product['category']) || 'Jewelry',
          price: Number(productForm.price),
          originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
          description:
            productForm.description?.trim() ||
            'Handcrafted luxury piece designed for modern elegance.',
          materials: productForm.materials?.trim() || '18K Rose Gold Plated',
          images: finalImages,
          isNewArrival: !!productForm.isNewArrival,
          isBestseller: !!productForm.isBestseller,
        };
        await updateProduct(updated);
      } else {
        const created: Product = {
          id: `fl-prod-${Date.now().toString(36)}`,
          name: productForm.name.trim(),
          tagline: productForm.tagline?.trim() || 'Exclusive Flora Luxe Curation',
          category: (productForm.category as Product['category']) || 'Jewelry',
          price: Number(productForm.price),
          originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
          description:
            productForm.description?.trim() ||
            'Handcrafted luxury piece designed for modern elegance.',
          details: ['Hand-inspected in our atelier', 'Includes luxury keepsake presentation box'],
          materials: productForm.materials?.trim() || '18K Rose Gold Plated',
          images: finalImages,
          isNewArrival: !!productForm.isNewArrival,
          isBestseller: !!productForm.isBestseller,
          rating: 5.0,
          reviewCount: 1,
        };
        await addProduct(created);
      }

      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductImages([]);
      setImageUrlInput('');
    } catch (err) {
      showToast('Save Failed', err instanceof Error ? err.message : 'Unable to save product');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingSettings) return;
    setIsSavingSettings(true);
    try {
      await saveSiteSettings(settingsForm);
    } catch (err) {
      showToast('Save Failed', err instanceof Error ? err.message : 'Unable to save settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminTeamBusy || !newAdminUid.trim() || !newAdminEmail.trim()) return;
    setIsAdminTeamBusy(true);
    try {
      await upsertAdminAccount(
        newAdminUid,
        newAdminEmail,
        newAdminName || 'FLORA Staff',
        newAdminRole
      );
      showToast('Administrator Added', `${newAdminEmail} granted ${newAdminRole} access`);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      const refreshed = await fetchAdminsList();
      setAdminsList(refreshed);
    } catch (err) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Unable to add administrator');
    } finally {
      setIsAdminTeamBusy(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingGallery(true);
    try {
      const res = await uploadImageToStorage(file, 'gallery');
      setNewPostImageUrl(res.downloadUrl);
      showToast('Gallery Photo Uploaded', 'Image ready to publish');
    } catch (err) {
      showToast('Upload Failed', err instanceof Error ? err.message : 'Unable to upload gallery image');
    } finally {
      setIsUploadingGallery(false);
      if (galleryFileInputRef.current) galleryFileInputRef.current.value = '';
    }
  };

  const handlePublishSocialPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostImageUrl.trim() || !newPostCaption.trim()) return;
    const post: SocialPost = {
      id: `post-${Date.now().toString(36)}`,
      handle: settingsForm.instagramHandle || '@flora.luxe44',
      image: newPostImageUrl.trim(),
      caption: newPostCaption.trim(),
      likes: '1.0k',
      order: socialPosts.length,
    };
    try {
      await upsertSocialPost(post);
      setNewPostCaption('');
      setNewPostImageUrl('');
    } catch (err) {
      showToast('Publish Failed', err instanceof Error ? err.message : 'Unable to save post');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#241B20]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.38, ease: LUXE_EASE }}
        className="glass-antigravity glow-border-luxe pink-glow-lg bg-white/95 rounded-[28px] max-w-6xl w-full max-h-[92vh] overflow-y-auto relative flex flex-col"
      >
        {/* Hidden input for quick card cover upload */}
        <input
          ref={editCardFileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file || !quickPhotoProductId) return;
            try {
              const res = await uploadImageToStorage(file, 'products');
              const prod = products.find((p) => p.id === quickPhotoProductId);
              if (prod) {
                await updateProduct({
                  ...prod,
                  images: [res.downloadUrl, ...(prod.images?.slice(1) || [])],
                });
                showToast('Photo Updated', `${prod.name} cover saved to Firebase Storage`);
              }
            } catch (err) {
              showToast('Upload Failed', err instanceof Error ? err.message : 'Could not update photo');
            } finally {
              setQuickPhotoProductId(null);
              if (editCardFileInputRef.current) editCardFileInputRef.current.value = '';
            }
          }}
        />

        {/* Top Portal Bar */}
        <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl px-6 py-4 border-b border-[#F1D6E2] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FloraLogo variant="icon-only" imageClassName="w-8 h-8 rounded-full" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black tracking-[0.2em] uppercase text-[#241B20]">
                  FLORA LUXE · ADMIN PORTAL
                </span>
                <span className="px-2.5 py-0.5 rounded-xl text-[9px] font-bold uppercase tracking-wider bg-[#FFF0F6] text-[#E94F91] border border-[#F1D6E2]">
                  {isAdminLoggedIn ? adminProfile?.role?.replace('_', ' ') : 'Firebase Protected'}
                </span>
              </div>
              <span className="text-[10px] text-[#806F77] block mt-0.5">
                {isAdminLoggedIn
                  ? `Signed in as ${adminProfile?.email}`
                  : 'Executive Maison Management & Real-Time Firestore'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAdminLoggedIn && (
              <>
                <button
                  onClick={() => setActiveTab('notifications')}
                  className="relative p-2 rounded-2xl border border-[#F1D6E2] text-[#241B20] hover:bg-[#FFF0F6] transition-colors"
                  title="Activity Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E94F91] text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => adminLogout()}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border border-[#F1D6E2] text-xs font-bold text-[#806F77] hover:text-[#241B20] hover:bg-[#FFF0F6] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
            <button
              onClick={() => setIsAdminOpen(false)}
              className="p-2 rounded-2xl border border-[#F1D6E2] hover:bg-[#FFF0F6] text-[#241B20] transition-colors"
              aria-label="Close admin portal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 flex-1">
          {!authReady ? (
            <div className="py-20 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#E94F91] animate-spin mx-auto" />
              <p className="text-xs font-bold uppercase tracking-wider text-[#806F77]">
                Verifying Firebase Session...
              </p>
            </div>
          ) : !isAdminLoggedIn ? (
            /* Firebase Admin Authentication Gate */
            <div className="max-w-md mx-auto py-8 glass-antigravity glow-border-luxe rounded-3xl p-6 sm:p-8 bg-white/80">
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-[#FFF0F6] border border-[#F1D6E2] flex items-center justify-center mx-auto mb-4 text-[#E94F91] animate-levitate-gentle pink-glow">
                  {isResetMode ? <KeyRound className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
                </div>
                <h3 className="text-2xl font-black text-[#241B20] uppercase tracking-tight">
                  {isResetMode ? 'Reset Admin Password' : 'Maison Admin Access'}
                </h3>
                <p className="text-xs text-[#806F77] mt-1 font-medium">
                  {isResetMode
                    ? 'Enter your authorized administrator email to receive a reset link.'
                    : 'Protected by Firebase Authentication & Firestore Role Security Rules.'}
                </p>
              </div>

              {loginError && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold leading-relaxed">
                  {loginError}
                </div>
              )}

              {loginSuccess && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold leading-relaxed">
                  {loginSuccess}
                </div>
              )}

              <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#241B20] mb-1.5">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@floraluxe.com"
                    className="w-full px-4 py-3 rounded-xl border border-[#F1D6E2] text-xs text-[#241B20] focus:outline-none focus:border-[#E94F91] transition-colors"
                  />
                </div>

                {!isResetMode && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#241B20]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsResetMode(true);
                          setLoginError('');
                          setLoginSuccess('');
                        }}
                        className="text-[11px] font-bold text-[#E94F91] hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter administrator password"
                        className="w-full pl-4 pr-10 py-3 rounded-xl border border-[#F1D6E2] text-xs text-[#241B20] focus:outline-none focus:border-[#E94F91] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#806F77] hover:text-[#241B20]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isAuthBusy}
                  className="btn-shimmer w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-[0.16em] uppercase pink-glow transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
                >
                  {isAuthBusy
                    ? 'Please Wait...'
                    : isResetMode
                    ? 'Send Password Reset Email'
                    : 'Sign In to Management Portal'}
                </button>

                {isResetMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsResetMode(false);
                      setLoginError('');
                    }}
                    className="w-full py-2.5 text-xs font-bold text-[#806F77] hover:text-[#241B20]"
                  >
                    Back to Sign In
                  </button>
                )}
              </form>
            </div>
          ) : (
            /* Logged-In Firebase Admin Management Dashboard */
            <div className="space-y-6">
              {/* Tab Navigation & Live Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F1D6E2] pb-4">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'orders', label: 'Orders', count: orders.length },
                    { id: 'products', label: 'Catalog', count: products.length },
                    { id: 'inquiries', label: 'Inquiries', count: inquiries.length },
                    { id: 'notifications', label: 'Alerts & Gallery', count: unreadNotificationsCount },
                    { id: 'settings', label: 'Settings & RBAC' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`px-4 py-2 rounded-2xl text-xs font-bold tracking-wider uppercase transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white pink-glow'
                          : 'bg-[#FFF0F6]/80 text-[#806F77] hover:text-[#241B20] border border-[#F1D6E2]/60'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {typeof tab.count === 'number' && (
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                            activeTab === tab.id
                              ? 'bg-white/20 text-white'
                              : 'bg-white text-[#E94F91] border border-[#F1D6E2]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Firestore Live Sync
                  </span>
                  <button
                    onClick={() => adminLogout()}
                    className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#F1D6E2] text-[10px] font-bold text-[#806F77]"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* TAB 1: ORDERS MANAGEMENT */}
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#806F77]">
                          Total Orders
                        </span>
                        <Package className="w-4 h-4 text-[#E94F91]" />
                      </div>
                      <div className="text-2xl font-black text-[#241B20]">{orders.length}</div>
                      <span className="text-[10px] text-[#806F77] font-medium block mt-1">
                        {pendingOrders} awaiting dispatch
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#806F77]">
                          Recorded Revenue
                        </span>
                        <DollarSign className="w-4 h-4 text-[#059669]" />
                      </div>
                      <div className="text-2xl font-black text-[#241B20] tabular-nums">
                        Rs. {totalRevenue.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-[#806F77] font-medium block mt-1">
                        Verified Advance Payment · Pakistan
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#806F77]">
                          Catalog Items
                        </span>
                        <ShoppingBag className="w-4 h-4 text-[#E94F91]" />
                      </div>
                      <div className="text-2xl font-black text-[#241B20]">{products.length}</div>
                      <span className="text-[10px] text-[#806F77] font-medium block mt-1">
                        Live in Firestore
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                      <span className="text-xs font-bold text-[#806F77]">Status:</span>
                      {['All', 'Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'].map(
                        (status) => (
                          <button
                            key={status}
                            onClick={() => setOrderStatusFilter(status)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                              orderStatusFilter === status
                                ? 'bg-[#241B20] text-white'
                                : 'bg-white border border-[#F1D6E2] text-[#806F77] hover:text-[#241B20]'
                            }`}
                          >
                            {status}
                          </button>
                        )
                      )}
                    </div>

                    {orders.length > 0 && (
                      <button
                        onClick={async () => {
                          if (window.confirm('Are you sure you want to delete all order logs from Firestore?')) {
                            try {
                              await clearAllOrders();
                            } catch (err) {
                              showToast('Action Failed', err instanceof Error ? err.message : 'Could not clear orders');
                            }
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear All Orders</span>
                      </button>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#F1D6E2] overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FFF9FC] border-b border-[#F1D6E2] text-[10px] uppercase tracking-wider text-[#806F77] font-bold">
                          <tr>
                            <th className="p-4">Order ID & Date</th>
                            <th className="p-4">Customer Details</th>
                            <th className="p-4">Destination</th>
                            <th className="p-4">Items Ordered</th>
                            <th className="p-4">Total</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1D6E2]/60">
                          {filteredOrders.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="p-8 text-center text-xs text-[#806F77]">
                                No customer orders recorded yet. Checkout orders appear here in real time.
                              </td>
                            </tr>
                          ) : (
                            filteredOrders.map((ord) => {
                              const whatsappCustomerUrl = `https://wa.me/${ord.phone.replace(
                                /[^0-9]/g,
                                ''
                              )}?text=${encodeURIComponent(
                                `Hi ${ord.customerName}, this is FLORA LUXE Customer Concierge regarding your order #${ord.orderNumber || ord.id}. We have received your order for Rs. ${ord.total.toLocaleString()} and are preparing it with care.`
                              )}`;

                              return (
                                <tr key={ord.id} className="hover:bg-[#FFF9FC]/70 transition-colors">
                                  <td className="p-4 font-mono font-bold text-[#241B20] whitespace-nowrap">
                                    <div>{ord.orderNumber || ord.id}</div>
                                    <div className="text-[10px] text-[#806F77] font-normal">
                                      {ord.createdAt}
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <div className="font-bold text-[#241B20]">{ord.customerName}</div>
                                    <div className="text-[#806F77] text-[11px] font-mono">{ord.phone}</div>
                                    {ord.email && (
                                      <div className="text-[#806F77] text-[10px]">{ord.email}</div>
                                    )}
                                  </td>
                                  <td className="p-4 max-w-[200px]">
                                    <div className="font-semibold text-[#241B20]">{ord.city}</div>
                                    <div className="text-[#806F77] text-[11px] truncate">
                                      {ord.address}
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    {ord.items.map((item, i) => (
                                      <div key={i} className="text-[11px] text-[#241B20] whitespace-nowrap">
                                        <span className="font-bold">{item.quantity}x</span>{' '}
                                        {item.product.name}
                                        {item.selectedColor && (
                                          <span className="text-[#806F77]"> ({item.selectedColor})</span>
                                        )}
                                      </div>
                                    ))}
                                  </td>
                                  <td className="p-4 font-black tabular-nums whitespace-nowrap">
                                    Rs. {ord.total.toLocaleString()}
                                    <span className="block text-[10px] text-[#059669] font-bold">
                                      {ord.paymentMethod || 'Advance Payment'}
                                    </span>
                                  </td>
                                  <td className="p-4">
                                    <select
                                      value={ord.status}
                                      onChange={(e) =>
                                        updateOrderStatus(ord.id, e.target.value as OrderStatus)
                                      }
                                      className={`px-3 py-1 rounded-full text-[11px] font-bold border focus:outline-none cursor-pointer ${
                                        ord.status === 'Delivered'
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                          : ord.status === 'Dispatched'
                                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                                          : ord.status === 'Confirmed'
                                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                                          : ord.status === 'Cancelled'
                                          ? 'bg-red-50 text-red-700 border-red-200'
                                          : 'bg-amber-50 text-amber-700 border-amber-200'
                                      }`}
                                    >
                                      <option value="Pending">Pending</option>
                                      <option value="Confirmed">Confirmed</option>
                                      <option value="Dispatched">Dispatched</option>
                                      <option value="Delivered">Delivered</option>
                                      <option value="Cancelled">Cancelled</option>
                                    </select>
                                  </td>
                                  <td className="p-4 text-right">
                                    <a
                                      href={whatsappCustomerUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#25D366] text-white font-bold text-[10px] hover:bg-[#1EBE5D] transition-colors"
                                    >
                                      <MessageCircle className="w-3 h-3" />
                                      <span>WhatsApp</span>
                                    </a>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PRODUCTS CATALOG MANAGEMENT */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20]">
                        Firestore Product Catalog ({products.length} Items)
                      </h3>
                      <p className="text-xs text-[#806F77]">
                        Add, edit, or delete live luxury products with Firebase Storage photo hosting.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {products.length > 0 && (
                        <button
                          onClick={async () => {
                            if (
                              window.confirm(
                                'Are you sure you want to remove all products from Firestore?'
                              )
                            ) {
                              try {
                                await clearAllProducts();
                              } catch (err) {
                                showToast('Action Failed', err instanceof Error ? err.message : 'Could not clear products');
                              }
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Clear All</span>
                        </button>
                      )}
                      <button
                        onClick={openCreateProductModal}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E94F91] text-white text-xs font-bold uppercase tracking-wider shadow-sm hover:bg-[#C93673] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Product</span>
                      </button>
                    </div>
                  </div>

                  {products.length === 0 ? (
                    <div className="p-12 text-center text-xs text-[#806F77] bg-[#FFF9FC] rounded-2xl border border-dashed border-[#F1D6E2]">
                      <ShoppingBag className="w-8 h-8 text-[#E94F91] mx-auto mb-2 opacity-60" />
                      <p className="font-bold text-[#241B20]">No Products in Cloud Catalog</p>
                      <p className="text-[11px] text-[#806F77] mt-1">
                        Click &ldquo;+ Add Product&rdquo; to publish a new creation directly to Firestore.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {products.map((prod) => (
                        <div
                          key={prod.id}
                          className="p-4 rounded-2xl bg-white border border-[#F1D6E2] space-y-3 flex flex-col justify-between relative group"
                        >
                          <div className="flex gap-3">
                            <div className="relative group/img shrink-0">
                              <img
                                src={prod.images[0] || jewelryImg}
                                alt={prod.name}
                                className="w-16 h-20 rounded-xl object-cover border border-[#F1D6E2] bg-[#FFF0F6]"
                                referrerPolicy="no-referrer"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickPhotoProductId(prod.id);
                                  editCardFileInputRef.current?.click();
                                }}
                                title="Upload new cover photo"
                                className="absolute inset-0 bg-black/55 rounded-xl text-white opacity-0 group-hover/img:opacity-100 flex flex-col items-center justify-center text-[9px] font-bold transition-opacity"
                              >
                                <Camera className="w-3.5 h-3.5 mb-0.5" />
                                <span>Change</span>
                              </button>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E94F91] block">
                                  {prod.category}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => openEditProductModal(prod)}
                                    title="Edit product"
                                    className="text-[#806F77] hover:text-[#E94F91] transition-colors p-1"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Delete "${prod.name}"?`)) {
                                        deleteProduct(prod.id);
                                      }
                                    }}
                                    title="Delete product"
                                    className="text-[#806F77] hover:text-red-600 transition-colors p-1"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              <h4 className="text-xs font-bold text-[#241B20] truncate">
                                {prod.name}
                              </h4>
                              <p className="text-[11px] text-[#806F77] truncate mt-0.5">
                                {prod.tagline}
                              </p>
                              <div className="mt-2 flex items-center gap-2">
                                <span className="text-xs font-bold text-[#806F77]">Price:</span>
                                <input
                                  type="number"
                                  defaultValue={prod.price}
                                  onBlur={async (e) => {
                                    const val = Number(e.target.value);
                                    if (val > 0 && val !== prod.price) {
                                      try {
                                        await updateProduct({ ...prod, price: val });
                                      } catch (err) {
                                        showToast('Update Failed', err instanceof Error ? err.message : 'Could not update price');
                                      }
                                    }
                                  }}
                                  className="w-24 px-2 py-0.5 rounded-lg border border-[#F1D6E2] text-xs font-bold text-[#241B20] tabular-nums"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#F1D6E2] flex items-center justify-between text-[11px]">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!prod.isBestseller}
                                onChange={async (e) => {
                                  try {
                                    await updateProduct({ ...prod, isBestseller: e.target.checked });
                                  } catch (err) {
                                    showToast('Update Failed', err instanceof Error ? err.message : 'Could not update flag');
                                  }
                                }}
                                className="rounded text-[#E94F91] focus:ring-[#E94F91]"
                              />
                              <span className="font-semibold text-[#806F77]">Bestseller</span>
                            </label>

                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!prod.isNewArrival}
                                onChange={async (e) => {
                                  try {
                                    await updateProduct({ ...prod, isNewArrival: e.target.checked });
                                  } catch (err) {
                                    showToast('Update Failed', err instanceof Error ? err.message : 'Could not update flag');
                                  }
                                }}
                                className="rounded text-[#E94F91] focus:ring-[#E94F91]"
                              />
                              <span className="font-semibold text-[#806F77]">New Arrival</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: INQUIRIES TAB */}
              {activeTab === 'inquiries' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20]">
                      Client Inquiries & Contact Submissions
                    </h3>
                    <span className="text-xs text-[#806F77]">{inquiries.length} messages</span>
                  </div>

                  {inquiries.length === 0 ? (
                    <div className="p-12 text-center text-xs text-[#806F77] bg-[#FFF9FC] rounded-2xl border border-dashed border-[#F1D6E2]">
                      <MessageCircle className="w-8 h-8 text-[#E94F91] mx-auto mb-2 opacity-60" />
                      <p className="font-bold text-[#241B20]">No Client Messages Yet</p>
                      <p className="text-[11px] text-[#806F77] mt-1">
                        Submissions from the Contact form sync here in real time.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {inquiries.map((inq) => {
                        const whatsappUrl = `https://wa.me/${inq.phone.replace(
                          /[^0-9]/g,
                          ''
                        )}?text=${encodeURIComponent(
                          `Dear ${inq.name}, thank you for contacting FLORA LUXE. We are pleased to assist you regarding your inquiry.`
                        )}`;

                        return (
                          <div
                            key={inq.id}
                            className="p-5 rounded-2xl bg-white border border-[#F1D6E2] space-y-3"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-bold text-sm text-[#241B20]">{inq.name}</h4>
                                <div className="text-xs text-[#806F77] font-mono">
                                  {inq.phone} · {inq.email}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    inq.status === 'Resolved'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : inq.status === 'In Progress'
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-rose-50 text-rose-700'
                                  }`}
                                >
                                  {inq.status}
                                </span>
                                <button
                                  onClick={() => deleteInquiry(inq.id)}
                                  className="text-[#806F77] hover:text-red-600 p-1"
                                  title="Delete inquiry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="bg-[#FFF9FC] p-3 rounded-xl border border-[#F1D6E2]/50 text-xs text-[#241B20]">
                              <p className="text-[#806F77] leading-relaxed">{inq.message}</p>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-[#F1D6E2] text-xs">
                              <span className="text-[10px] text-[#806F77]">{inq.createdAt}</span>
                              <div className="flex items-center gap-2">
                                <select
                                  value={inq.status}
                                  onChange={(e) =>
                                    updateInquiryStatus(
                                      inq.id,
                                      e.target.value as 'New' | 'In Progress' | 'Resolved'
                                    )
                                  }
                                  className="px-2 py-1 rounded-lg border border-[#F1D6E2] text-[11px] font-bold text-[#806F77]"
                                >
                                  <option value="New">New</option>
                                  <option value="In Progress">In Progress</option>
                                  <option value="Resolved">Resolved</option>
                                </select>

                                <a
                                  href={whatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1 rounded-full bg-[#25D366] text-white text-[11px] font-bold flex items-center gap-1 hover:bg-[#1EBE5D] transition-colors"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ACTIVITY NOTIFICATIONS & SOCIAL GALLERY */}
              {activeTab === 'notifications' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Notifications List */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20] flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#E94F91]" />
                      <span>Activity Alerts ({unreadNotificationsCount} Unread)</span>
                    </h3>

                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#806F77] bg-[#FFF9FC] rounded-2xl border border-dashed border-[#F1D6E2]">
                        No activity notifications yet. New orders and inquiries trigger alerts automatically.
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-4 rounded-2xl border transition-colors flex items-start justify-between gap-3 ${
                              n.isRead
                                ? 'bg-white border-[#F1D6E2]'
                                : 'bg-[#FFF0F6] border-[#E94F91]/40'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {!n.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-[#E94F91]" />
                                )}
                                <span className="text-xs font-bold text-[#241B20]">{n.title}</span>
                              </div>
                              <p className="text-[11px] text-[#806F77]">{n.message}</p>
                              <span className="text-[10px] text-[#806F77]/80 block">
                                {n.createdAt}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {!n.isRead && (
                                <button
                                  onClick={() => markNotificationRead(n.id, true)}
                                  title="Mark as read"
                                  className="p-1.5 rounded-full bg-white border border-[#F1D6E2] text-[#059669] hover:bg-emerald-50"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(n.id)}
                                title="Delete alert"
                                className="p-1.5 rounded-full bg-white border border-[#F1D6E2] text-[#806F77] hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Website Social Gallery Management */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20] flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[#E94F91]" />
                      <span>Lifestyle Gallery Manager ({socialPosts.length})</span>
                    </h3>

                    <form
                      onSubmit={handlePublishSocialPost}
                      className="p-4 rounded-2xl bg-[#FFF9FC] border border-[#F1D6E2] space-y-3 text-xs"
                    >
                      <input
                        ref={galleryFileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleGalleryUpload}
                      />
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={newPostImageUrl}
                          onChange={(e) => setNewPostImageUrl(e.target.value)}
                          placeholder="Paste image URL or upload to Firebase Storage"
                          className="flex-1 px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => galleryFileInputRef.current?.click()}
                          disabled={isUploadingGallery}
                          className="px-3 py-2 rounded-xl bg-white border border-[#F1D6E2] text-[#241B20] font-bold hover:bg-[#FFF0F6] flex items-center gap-1 shrink-0"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#E94F91]" />
                          <span>{isUploadingGallery ? '...' : 'Upload'}</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={newPostCaption}
                        onChange={(e) => setNewPostCaption(e.target.value)}
                        placeholder="Gallery caption (e.g. Autumn Atelier #FloraLuxe)"
                        className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs"
                      />
                      <button
                        type="submit"
                        disabled={!newPostImageUrl.trim() || !newPostCaption.trim()}
                        className="w-full py-2.5 rounded-full bg-[#E94F91] hover:bg-[#C93673] text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                      >
                        Publish Gallery Post
                      </button>
                    </form>

                    <div className="grid grid-cols-3 gap-2.5 max-h-[260px] overflow-y-auto">
                      {socialPosts.map((post) => (
                        <div
                          key={post.id}
                          className="relative aspect-square rounded-xl overflow-hidden border border-[#F1D6E2] group"
                        >
                          <img
                            src={post.image}
                            alt={post.caption}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            onClick={() => deleteSocialPost(post.id)}
                            className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                            title="Delete post from Firestore"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: SETTINGS & RBAC TAB */}
              {activeTab === 'settings' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Website Settings Form */}
                  <form
                    onSubmit={handleSaveSettingsSubmit}
                    className="p-6 rounded-2xl bg-white border border-[#F1D6E2] space-y-4 text-xs"
                  >
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20]">
                      Website & Maison Settings
                    </h3>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-[#806F77] mb-1">
                        Announcement Bar Text
                      </label>
                      <input
                        type="text"
                        required
                        value={settingsForm.announcementText || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                        }
                        className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#806F77] mb-1">
                          WhatsApp Concierge
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.whatsappNumber}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#806F77] mb-1">
                          Executive Office
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.ceoName}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, ceoName: e.target.value })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#806F77] mb-1">
                          Instagram Handle
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.instagramHandle}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#806F77] mb-1">
                          Payment Preference
                        </label>
                        <input
                          type="text"
                          required
                          value={settingsForm.paymentPreference}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              paymentPreference: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingSettings}
                      className="w-full py-3 rounded-full bg-[#E94F91] hover:bg-[#C93673] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSavingSettings ? 'Saving to Firestore...' : 'Save Settings'}</span>
                    </button>
                  </form>

                  {/* Admin Roles & RBAC Management */}
                  <div className="p-6 rounded-2xl bg-white border border-[#F1D6E2] space-y-4 text-xs">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#E94F91]" />
                      <span>Authorized Admin Accounts (RBAC)</span>
                    </h3>

                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {adminsList.map((adm) => (
                        <div
                          key={adm.uid}
                          className="p-3 rounded-xl bg-[#FFF9FC] border border-[#F1D6E2] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#241B20] truncate">
                              {adm.displayName || adm.email}
                            </div>
                            <div className="text-[10px] text-[#806F77] font-mono truncate">
                              {adm.email} · {adm.role}
                            </div>
                          </div>
                          {adm.uid !== adminProfile?.uid && (
                            <button
                              onClick={async () => {
                                try {
                                  await deleteAdminAccount(adm.uid);
                                  setAdminsList((prev) => prev.filter((a) => a.uid !== adm.uid));
                                  showToast('Admin Removed', adm.email);
                                } catch (err) {
                                  showToast('Action Failed', err instanceof Error ? err.message : 'Could not remove admin');
                                }
                              }}
                              className="p-1.5 text-[#806F77] hover:text-red-600"
                              title="Revoke admin access"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleAddAdminSubmit} className="space-y-2.5 pt-2 border-t border-[#F1D6E2]">
                      <span className="text-[11px] font-bold uppercase text-[#241B20] block">
                        Grant Admin Role by Firebase UID
                      </span>
                      <input
                        type="text"
                        required
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        placeholder="Firebase Auth UID"
                        className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="email"
                          required
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          placeholder="Staff Email"
                          className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2]"
                        />
                        <select
                          value={newAdminRole}
                          onChange={(e) =>
                            setNewAdminRole(e.target.value as 'admin' | 'super_admin')
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white"
                        >
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="Display Name (optional)"
                        className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2]"
                      />
                      <button
                        type="submit"
                        disabled={isAdminTeamBusy}
                        className="w-full py-2.5 rounded-full bg-[#241B20] hover:bg-black text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                      >
                        {isAdminTeamBusy ? 'Saving...' : 'Authorize Administrator'}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Add / Edit Product Modal with Firebase Storage Upload */}
        {isProductModalOpen && (
          <div className="fixed inset-0 z-60 bg-[#241B20]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            <div className="glass-antigravity glow-border-luxe pink-glow-lg bg-white/95 rounded-3xl max-w-lg w-full p-6 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#F1D6E2]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#FFF0F6] flex items-center justify-center text-[#E94F91]">
                    {editingProduct ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#241B20]">
                    {editingProduct ? 'Edit Catalog Product' : 'Add New Catalog Product'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsProductModalOpen(false)}
                  className="p-1.5 rounded-full text-[#806F77] hover:text-[#241B20] hover:bg-[#FFF0F6] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#241B20] mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. Royal Rose Gold Diamond Pendant"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2] text-xs focus:outline-none focus:border-[#E94F91]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#241B20] mb-1">
                      Category *
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          category: e.target.value as Product['category'],
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2] text-xs focus:outline-none focus:border-[#E94F91]"
                    >
                      <option value="Jewelry">Jewelry</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Beauty">Beauty</option>
                      <option value="Fashion">Fashion</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#241B20] mb-1">
                      Price (Rs. PKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm({ ...productForm, price: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2] text-xs focus:outline-none focus:border-[#E94F91]"
                    />
                  </div>
                </div>

                {/* Firebase Storage Photo Upload */}
                <div className="space-y-2 pt-1 border-t border-[#F1D6E2]/70">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase text-[#241B20] flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#E94F91]" />
                      <span>Firebase Storage Photos *</span>
                    </label>
                    <span className="text-[10px] text-[#806F77] font-semibold">
                      {productImages.length} attached (Max 5 MB)
                    </span>
                  </div>

                  {uploadError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-semibold">
                      {uploadError}
                    </div>
                  )}

                  <div
                    onClick={() => !isUploadingImage && fileInputRef.current?.click()}
                    className="p-4 rounded-2xl border-2 border-dashed border-[#F1D6E2] hover:border-[#E94F91] bg-[#FFF9FC] hover:bg-[#FFF0F6] cursor-pointer transition-all flex flex-col items-center justify-center text-center group"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      className="hidden"
                      onChange={handleImageFileUpload}
                    />
                    <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-[#F1D6E2] group-hover:scale-110 flex items-center justify-center text-[#E94F91] mb-2 transition-transform">
                      {isUploadingImage ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-[#241B20]">
                      {isUploadingImage
                        ? `Uploading to Firebase Storage (${uploadProgress}%)...`
                        : 'Click to Upload Photo to Firebase Storage'}
                    </span>
                    <span className="text-[10px] text-[#806F77] mt-0.5">
                      JPG, PNG, WEBP, GIF up to 5 MB
                    </span>
                  </div>

                  {isUploadingImage && (
                    <div className="w-full h-1.5 bg-[#FDE7F1] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#E94F91] transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <div className="relative flex-1">
                      <LinkIcon className="w-3.5 h-3.5 text-[#806F77] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="Or paste image link (https://...)"
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#F1D6E2] text-[11px] focus:outline-none focus:border-[#E94F91]"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      disabled={!imageUrlInput.trim()}
                      className="px-3 py-2 rounded-xl bg-[#241B20] text-white text-[11px] font-bold hover:bg-[#E94F91] disabled:opacity-40 transition-colors shrink-0"
                    >
                      Attach URL
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] text-[#806F77] font-semibold">Quick Presets:</span>
                    <button
                      type="button"
                      onClick={() => setProductImages((prev) => [...prev, jewelryImg])}
                      className="px-2.5 py-1 rounded-lg bg-[#FFF0F6] border border-[#F1D6E2] text-[10px] font-bold text-[#E94F91] hover:bg-[#E94F91] hover:text-white transition-colors"
                    >
                      + Jewelry
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductImages((prev) => [...prev, handbagImg])}
                      className="px-2.5 py-1 rounded-lg bg-[#FFF0F6] border border-[#F1D6E2] text-[10px] font-bold text-[#E94F91] hover:bg-[#E94F91] hover:text-white transition-colors"
                    >
                      + Handbag
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductImages((prev) => [...prev, beautyImg])}
                      className="px-2.5 py-1 rounded-lg bg-[#FFF0F6] border border-[#F1D6E2] text-[10px] font-bold text-[#E94F91] hover:bg-[#E94F91] hover:text-white transition-colors"
                    >
                      + Beauty
                    </button>
                  </div>

                  {productImages.length > 0 && (
                    <div className="pt-2">
                      <span className="text-[10px] font-bold text-[#806F77] uppercase block mb-1.5">
                        Selected Photos Preview ({productImages.length})
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {productImages.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative w-16 h-20 rounded-xl overflow-hidden border-2 border-[#E94F91] bg-white group shadow-sm"
                          >
                            <img
                              src={img}
                              alt={`Upload preview ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            {idx === 0 && (
                              <span className="absolute top-1 left-1 bg-[#E94F91] text-white text-[8px] font-black px-1 rounded uppercase">
                                Cover
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              title="Remove photo"
                              className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 hover:bg-red-600 text-white transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#241B20] mb-1">
                    Tagline / Subtitle
                  </label>
                  <input
                    type="text"
                    value={productForm.tagline}
                    onChange={(e) => setProductForm({ ...productForm, tagline: e.target.value })}
                    placeholder="e.g. Handcrafted in 18K Solid Rose Gold"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2] text-xs focus:outline-none focus:border-[#E94F91]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#241B20] mb-1">
                    Materials & Finishes
                  </label>
                  <input
                    type="text"
                    value={productForm.materials}
                    onChange={(e) => setProductForm({ ...productForm, materials: e.target.value })}
                    placeholder="e.g. 18K Rose Gold, Natural Pearls"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#F1D6E2] text-xs focus:outline-none focus:border-[#E94F91]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#241B20] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    placeholder="Crafted with luminous finishes..."
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] text-xs focus:outline-none focus:border-[#E94F91] resize-none"
                  />
                </div>

                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={!!productForm.isNewArrival}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isNewArrival: e.target.checked })
                      }
                      className="rounded text-[#E94F91]"
                    />
                    <span>New Arrival</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={!!productForm.isBestseller}
                      onChange={(e) =>
                        setProductForm({ ...productForm, isBestseller: e.target.checked })
                      }
                      className="rounded text-[#E94F91]"
                    />
                    <span>Bestseller</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-[#F1D6E2]">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#F1D6E2] text-xs font-bold text-[#806F77] hover:text-[#241B20]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProduct || isUploadingImage}
                    className="px-6 py-2 rounded-full bg-[#E94F91] text-white text-xs font-bold tracking-wider uppercase shadow-md hover:bg-[#C93673] transition-colors disabled:opacity-50"
                  >
                    {isSavingProduct
                      ? 'Saving...'
                      : editingProduct
                      ? 'Update Product'
                      : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
