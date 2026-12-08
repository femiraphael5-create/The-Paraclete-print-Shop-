import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  ShoppingBag, 
  Mail, 
  Settings, 
  LogOut, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Upload, 
  ExternalLink, 
  Database, 
  AlertCircle, 
  CheckCircle,
  Copy,
  Layers,
  ArrowUpRight,
  MessageSquareQuote,
  Sparkles,
  Star,
  Image as ImageIcon,
  FolderKanban,
  RotateCcw,
  Eye,
  HelpCircle,
  FileQuestion,
  Search,
  RefreshCw
} from 'lucide-react';
import { 
  Product, 
  Category, 
  Order, 
  ContactEnquiry, 
  SiteSettings, 
  AdminUser,
  Testimonial,
  RecentProject,
  FAQItem
} from '../types';
import { dataService, SupabaseDiagnostics } from '../services/dataService';
import { ProductVisual } from '../components/ProductVisual';
import { BrandLogo } from '../components/BrandLogo';
import { FloatingPictureFrame } from '../components/FloatingPictureFrame';

interface AdminDashboardPageProps {
  adminUser: AdminUser;
  products: Product[];
  categories: Category[];
  recentProjects?: RecentProject[];
  testimonials?: Testimonial[];
  faqs?: FAQItem[];
  settings: SiteSettings;
  onRefreshData: () => Promise<void>;
  onLogout: () => void;
  navigate: (route: string) => void;
}

type TabType = 
  | 'overview' 
  | 'products' 
  | 'categories' 
  | 'testimonials' 
  | 'projects' 
  | 'faqs'
  | 'orders' 
  | 'enquiries' 
  | 'settings' 
  | 'supabase';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  adminUser,
  products,
  categories,
  recentProjects = [],
  testimonials = [],
  faqs = [],
  settings,
  onRefreshData,
  onLogout,
  navigate,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [testimonialsList, setTestimonialsList] = useState<Testimonial[]>(testimonials);
  const [projectsList, setProjectsList] = useState<RecentProject[]>(recentProjects);
  const [faqsList, setFaqsList] = useState<FAQItem[]>(faqs);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [diagnostics, setDiagnostics] = useState<SupabaseDiagnostics | null>(null);
  const [isCheckingDiagnostics, setIsCheckingDiagnostics] = useState(false);
  const [isSeedingSupabase, setIsSeedingSupabase] = useState(false);

  // Editing state for products
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productFormImagePreview, setProductFormImagePreview] = useState<string>('');

  // Editing state for categories
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Editing state for testimonials
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);
  const [isTestimonialModalOpen, setIsTestimonialModalOpen] = useState(false);
  const [testimonialImagePreview, setTestimonialImagePreview] = useState<string>('');

  // Editing state for recent projects
  const [editingProject, setEditingProject] = useState<Partial<RecentProject> | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectImagePreview, setProjectImagePreview] = useState<string>('');

  // Editing state for FAQs
  const [editingFaq, setEditingFaq] = useState<Partial<FAQItem> | null>(null);
  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<string>('all');
  const [faqSearch, setFaqSearch] = useState<string>('');
  const [faqTagsInput, setFaqTagsInput] = useState<string>('');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Status of database connection
  const isLiveSupabase = dataService.isUsingLiveSupabase();

  // Sync settings when external props update
  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, type === 'error' ? 7000 : 3500);
  };

  const showError = (err: any, fallbackMessage: string) => {
    const msg = err?.message || fallbackMessage;
    console.error('[AdminDashboard Error]', msg, err);
    showToast(msg, 'error');
  };

  const runDiagnostics = async () => {
    setIsCheckingDiagnostics(true);
    try {
      const result = await dataService.checkConnectionHealth();
      setDiagnostics(result);
    } catch (err) {
      showError(err, 'Failed to check Supabase connection status.');
    } finally {
      setIsCheckingDiagnostics(false);
    }
  };

  const handleSeedStarterData = async () => {
    setIsSeedingSupabase(true);
    try {
      const counts = await dataService.seedInitialDataToSupabase();
      await Promise.all([loadRecords(), onRefreshData(), runDiagnostics()]);
      showToast(
        `Synced to Supabase: ${counts.categories} categories, ${counts.products} products, ${counts.projects} projects, ${counts.testimonials} testimonials, and ${counts.faqs} FAQs.`
      );
    } catch (err) {
      showError(err, 'Failed to sync starter catalogue to Supabase.');
    } finally {
      setIsSeedingSupabase(false);
    }
  };

  // Load orders, enquiries, testimonials, projects, and FAQs
  const loadRecords = async () => {
    setIsLoading(true);
    try {
      const [fetchedOrders, fetchedEnquiries, fetchedTestimonials, fetchedProjects, fetchedFaqs] = await Promise.all([
        dataService.getOrders().catch((err) => {
          console.error('[AdminDashboard] Load orders error:', err);
          return [] as Order[];
        }),
        dataService.getContactEnquiries().catch((err) => {
          console.error('[AdminDashboard] Load enquiries error:', err);
          return [] as ContactEnquiry[];
        }),
        dataService.getTestimonials(),
        dataService.getRecentProjects(),
        dataService.getFAQs(),
      ]);
      setOrders(fetchedOrders);
      setEnquiries(fetchedEnquiries);
      setTestimonialsList(fetchedTestimonials);
      setProjectsList(fetchedProjects);
      setFaqsList(fetchedFaqs);
    } catch (err) {
      showError(err, 'Failed to load dashboard records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
    if (isLiveSupabase) {
      runDiagnostics();
    }
  }, []);

  // --- PRODUCT ACTIONS ---
  const handleOpenAddProduct = () => {
    setEditingProduct({
      id: 'prod-' + Date.now(),
      category_id: categories[0]?.id || '',
      name: '',
      slug: '',
      short_description: '',
      description: '',
      price: 10000,
      price_unit: 'per 100 pieces',
      price_label: 'Starting from',
      image_path: 'banner_flex',
      image_alt: 'Print product photograph',
      gallery: [],
      available_sizes: ['Standard Size', 'Custom Size'],
      available_materials: ['Standard Paper/Vinyl', 'Heavy Duty Stock'],
      finishing_options: ['Matte Finish', 'Gloss Finish'],
      minimum_quantity: 1,
      is_featured: false,
      is_active: true,
      sort_order: products.length + 1,
    });
    setProductFormImagePreview('');
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct({ ...prod });
    setProductFormImagePreview(prod.image_path.startsWith('http') || prod.image_path.startsWith('data:') ? prod.image_path : '');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name?.trim() || !editingProduct?.slug?.trim() || !editingProduct?.category_id) {
      showToast('Please fill in product name, URL slug, and category.', 'error');
      return;
    }

    setIsSavingRecord(true);
    try {
      const saved = await dataService.saveProduct(editingProduct as Product);
      await onRefreshData();
      if (isLiveSupabase) await runDiagnostics();
      setIsProductModalOpen(false);
      showToast(`Product "${saved.name}" saved to Supabase successfully!`);
    } catch (err: any) {
      showError(err, 'Failed to save product to Supabase.');
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
      try {
        await dataService.deleteProduct(productId);
        await onRefreshData();
        if (isLiveSupabase) await runDiagnostics();
        showToast('Product deleted from Supabase.');
      } catch (err: any) {
        showError(err, 'Failed to delete product.');
      }
    }
  };

  const handleToggleProductActive = async (product: Product) => {
    try {
      const updated = { ...product, is_active: !product.is_active };
      await dataService.saveProduct(updated);
      await onRefreshData();
      showToast(`Product ${updated.is_active ? 'activated' : 'deactivated'}.`);
    } catch (err: any) {
      showError(err, 'Failed to update product status.');
    }
  };

  const handleToggleProductFeatured = async (product: Product) => {
    try {
      const updated = { ...product, is_featured: !product.is_featured };
      await dataService.saveProduct(updated);
      await onRefreshData();
      showToast(`Product ${updated.is_featured ? 'marked as featured' : 'unfeatured'}.`);
    } catch (err: any) {
      showError(err, 'Failed to update featured state.');
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploadingImage(true);
      try {
        const uploadedUrl = await dataService.uploadProductImage(file, 'products');
        setEditingProduct((prev) => prev ? { ...prev, image_path: uploadedUrl } : null);
        setProductFormImagePreview(uploadedUrl);
        showToast('Product image uploaded to Supabase Storage!');
      } catch (err: any) {
        showError(err, 'Product image upload failed.');
      } finally {
        setIsUploadingImage(false);
        e.target.value = '';
      }
    }
  };

  // --- CATEGORY ACTIONS ---
  const handleOpenAddCategory = () => {
    setEditingCategory({
      id: 'cat-' + Date.now(),
      name: '',
      slug: '',
      description: '',
      sort_order: categories.length + 1,
      is_active: true,
    });
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setEditingCategory({ ...cat });
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name?.trim() || !editingCategory?.slug?.trim()) {
      showToast('Please fill in category name and slug.', 'error');
      return;
    }

    setIsSavingRecord(true);
    try {
      await dataService.saveCategory(editingCategory as Category);
      await onRefreshData();
      if (isLiveSupabase) await runDiagnostics();
      setIsCategoryModalOpen(false);
      showToast('Category saved to Supabase successfully!');
    } catch (err: any) {
      showError(err, 'Failed to save category.');
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteCategory = async (catId: string, catName: string) => {
    if (confirm(`Are you sure you want to delete category "${catName}"?`)) {
      try {
        await dataService.deleteCategory(catId);
        await onRefreshData();
        if (isLiveSupabase) await runDiagnostics();
        showToast('Category deleted from Supabase.');
      } catch (err: any) {
        showError(err, 'Failed to delete category.');
      }
    }
  };

  // --- TESTIMONIAL ACTIONS (EDITABLE BY ADMIN WITH PICTURE SECTION) ---
  const handleOpenAddTestimonial = () => {
    setEditingTestimonial({
      id: 'testim-' + Date.now(),
      name: '',
      role: 'Client',
      organization: 'Individual / Business',
      location: 'Lagos, Nigeria',
      project: 'Custom Print Job',
      rating: 5,
      content: '',
      image_url: '',
      initials: '',
      category: 'General Printing',
      sort_order: testimonialsList.length + 1,
      is_active: true,
    });
    setTestimonialImagePreview('');
    setIsTestimonialModalOpen(true);
  };

  const handleOpenEditTestimonial = (t: Testimonial) => {
    setEditingTestimonial({ ...t });
    setTestimonialImagePreview(t.image_url || '');
    setIsTestimonialModalOpen(true);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial?.name?.trim() || !editingTestimonial?.content?.trim()) {
      showToast('Please provide client name and testimonial feedback.', 'error');
      return;
    }

    setIsSavingRecord(true);
    try {
      const saved = await dataService.saveTestimonial(editingTestimonial as Testimonial);
      await loadRecords();
      await onRefreshData();
      setIsTestimonialModalOpen(false);
      showToast(`Testimonial for ${saved.name} saved to Supabase!`);
    } catch (err: any) {
      showError(err, 'Failed to save testimonial.');
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteTestimonial = async (id: string, name: string) => {
    if (confirm(`Delete testimonial from "${name}"?`)) {
      try {
        await dataService.deleteTestimonial(id);
        await loadRecords();
        await onRefreshData();
        showToast('Testimonial deleted from Supabase.');
      } catch (err: any) {
        showError(err, 'Failed to delete testimonial.');
      }
    }
  };

  const handleToggleTestimonialActive = async (t: Testimonial) => {
    try {
      const updated = { ...t, is_active: !t.is_active };
      await dataService.saveTestimonial(updated);
      await loadRecords();
      await onRefreshData();
      showToast(`Testimonial ${updated.is_active ? 'displayed in carousel' : 'hidden from carousel'}.`);
    } catch (err) {
      showError(err, 'Failed to update testimonial status.');
    }
  };

  const handleTestimonialImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploadingImage(true);
      try {
        const uploadedUrl = await dataService.uploadProductImage(file, 'testimonials');
        setEditingTestimonial((prev) => prev ? { ...prev, image_url: uploadedUrl } : null);
        setTestimonialImagePreview(uploadedUrl);
        showToast('Testimonial photo uploaded to Supabase Storage!');
      } catch (err: any) {
        showError(err, 'Testimonial image upload failed.');
      } finally {
        setIsUploadingImage(false);
        e.target.value = '';
      }
    }
  };

  // --- RECENT PROJECTS ACTIONS ---
  const handleOpenAddProject = () => {
    setEditingProject({
      id: 'proj-' + Date.now(),
      title: '',
      category: 'Banners & Large-Format',
      client_name: '',
      description: '',
      image_path: 'banner_flex',
      completion_date: 'October 2026',
      specs: 'High-Definition Print Finishing',
      sort_order: projectsList.length + 1,
      is_featured: true,
    });
    setProjectImagePreview('');
    setIsProjectModalOpen(true);
  };

  const handleOpenEditProject = (proj: RecentProject) => {
    setEditingProject({ ...proj });
    setProjectImagePreview(proj.image_path.startsWith('http') || proj.image_path.startsWith('data:') ? proj.image_path : '');
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.title?.trim() || !editingProject?.description?.trim()) {
      showToast('Please provide project title and description.', 'error');
      return;
    }

    setIsSavingRecord(true);
    try {
      const saved = await dataService.saveRecentProject(editingProject as RecentProject);
      await loadRecords();
      await onRefreshData();
      setIsProjectModalOpen(false);
      showToast(`Project "${saved.title}" saved to Supabase!`);
    } catch (err: any) {
      showError(err, 'Failed to save recent project.');
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (confirm(`Delete project "${title}" from Recent Projects gallery?`)) {
      try {
        await dataService.deleteRecentProject(id);
        await loadRecords();
        await onRefreshData();
        showToast('Project removed from Supabase.');
      } catch (err: any) {
        showError(err, 'Failed to delete project.');
      }
    }
  };

  const handleToggleProjectFeatured = async (proj: RecentProject) => {
    try {
      const updated = { ...proj, is_featured: !proj.is_featured };
      await dataService.saveRecentProject(updated);
      await loadRecords();
      await onRefreshData();
      showToast(`Project ${updated.is_featured ? 'marked as featured' : 'unfeatured'}.`);
    } catch (err) {
      showError(err, 'Failed to update project status.');
    }
  };

  const handleProjectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploadingImage(true);
      try {
        const uploadedUrl = await dataService.uploadProductImage(file, 'projects');
        setEditingProject((prev) => prev ? { ...prev, image_path: uploadedUrl } : null);
        setProjectImagePreview(uploadedUrl);
        showToast('Project photo uploaded to Supabase Storage!');
      } catch (err: any) {
        showError(err, 'Project image upload failed.');
      } finally {
        setIsUploadingImage(false);
        e.target.value = '';
      }
    }
  };

  // --- BRAND LOGO UPLOAD & EDIT ---
  const handleLogoImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploadingImage(true);
      try {
        const uploadedUrl = await dataService.uploadProductImage(file, 'branding');
        setSettingsForm((prev) => ({ ...prev, custom_logo_url: uploadedUrl }));
        showToast('Logo uploaded to Supabase Storage! Click "Save Settings" to publish.');
      } catch (err: any) {
        showError(err, 'Logo upload failed.');
      } finally {
        setIsUploadingImage(false);
        e.target.value = '';
      }
    }
  };

  const handleResetToDefaultLogo = () => {
    setSettingsForm((prev) => ({ ...prev, custom_logo_url: '' }));
    showToast('Reset to default logo. Click "Save Settings" to persist.');
  };

  // --- HOVERING FRAME PICTURE UPLOAD & EDIT ---
  const handleFrameImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploadingImage(true);
      try {
        const uploadedUrl = await dataService.uploadProductImage(file, 'frames');
        setSettingsForm((prev) => ({ ...prev, hovering_frame_image_url: uploadedUrl }));
        showToast('Frame photo uploaded to Supabase Storage! Click "Save Settings" to publish.');
      } catch (err: any) {
        showError(err, 'Frame image upload failed.');
      } finally {
        setIsUploadingImage(false);
        e.target.value = '';
      }
    }
  };

  const handleResetToDefaultFrameImage = () => {
    setSettingsForm((prev) => ({ ...prev, hovering_frame_image_url: '' }));
    showToast('Reset frame artwork. Click "Save Settings" to persist.');
  };

  // --- FAQ ACTIONS (EDITABLE BY ADMIN) ---
  const handleOpenAddFaq = () => {
    setEditingFaq({
      id: 'faq-' + Date.now(),
      question: '',
      answer: '',
      category: 'printing_times',
      category_label: 'Printing Times',
      sort_order: faqsList.length + 1,
      is_active: true,
      tags: [],
    });
    setFaqTagsInput('');
    setIsFaqModalOpen(true);
  };

  const handleOpenEditFaq = (faq: FAQItem) => {
    setEditingFaq({ ...faq });
    setFaqTagsInput(faq.tags ? faq.tags.join(', ') : '');
    setIsFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq?.question?.trim() || !editingFaq?.answer?.trim()) {
      showToast('Please provide both question and answer.', 'error');
      return;
    }

    const tags = faqTagsInput
      ? faqTagsInput.split(',').map((t) => t.trim()).filter(Boolean)
      : (editingFaq.tags || []);

    setIsSavingRecord(true);
    try {
      await dataService.saveFAQ({
        ...editingFaq,
        question: editingFaq.question.trim(),
        answer: editingFaq.answer.trim(),
        tags,
      } as FAQItem);
      await loadRecords();
      await onRefreshData();
      setIsFaqModalOpen(false);
      showToast('FAQ saved to Supabase successfully!');
    } catch (err: any) {
      showError(err, 'Failed to save FAQ.');
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteFaq = async (faqId: string, question: string) => {
    if (confirm(`Are you sure you want to delete FAQ:\n"${question}"?`)) {
      try {
        await dataService.deleteFAQ(faqId);
        await loadRecords();
        await onRefreshData();
        showToast('FAQ deleted from Supabase.');
      } catch (err: any) {
        showError(err, 'Failed to delete FAQ.');
      }
    }
  };

  const handleToggleFaqActive = async (faq: FAQItem) => {
    try {
      await dataService.saveFAQ({
        ...faq,
        is_active: !faq.is_active,
      });
      await loadRecords();
      await onRefreshData();
      showToast(`FAQ is now ${!faq.is_active ? 'Active on Homepage' : 'Hidden from Homepage'}.`);
    } catch (err: any) {
      showError(err, 'Failed to update FAQ status.');
    }
  };

  const handleResetFaqs = async () => {
    if (confirm('Reset all FAQs to the default printing times, nationwide delivery, and artwork specification questions?')) {
      try {
        await dataService.resetFAQs();
        await loadRecords();
        await onRefreshData();
        showToast('FAQs synced to defaults in Supabase.');
      } catch (err: any) {
        showError(err, 'Failed to reset FAQs.');
      }
    }
  };

  // --- ORDER STATUS UPDATES ---
  const handleUpdateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      await dataService.updateOrderStatus(orderId, newStatus);
      await loadRecords();
      showToast(`Order status updated to ${newStatus}.`);
    } catch (err) {
      showError(err, 'Failed to update order status.');
    }
  };

  // --- ENQUIRY STATUS UPDATES ---
  const handleUpdateEnquiryStatus = async (enquiryId: string, newStatus: ContactEnquiry['status']) => {
    try {
      await dataService.updateEnquiryStatus(enquiryId, newStatus);
      await loadRecords();
      showToast(`Enquiry marked as ${newStatus}.`);
    } catch (err) {
      showError(err, 'Failed to update enquiry status.');
    }
  };

  // --- SETTINGS ACTIONS ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await dataService.saveSiteSettings(settingsForm);
      await onRefreshData();
      showToast('Website settings, brand logo, and hovering frame saved to Supabase!');
    } catch (err: any) {
      showError(err, 'Failed to save website settings.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col">
      {/* Toast Notification (Success or Error — never hides failed saves) */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[60] max-w-md text-xs px-4 py-3 rounded-xl shadow-2xl flex items-start gap-2.5 border ${
            toast.type === 'error'
              ? 'bg-red-950 text-red-50 border-red-700'
              : 'bg-[#151515] text-white border-neutral-800'
          }`}
          role="alert"
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-neutral-400 hover:text-white shrink-0"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Admin Bar */}
      <header className="bg-white border-b border-neutral-200 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center hover:opacity-90 transition-opacity"
            title="Return to Public Website"
          >
            <BrandLogo 
              size="sm" 
              customLogoUrl={settingsForm.custom_logo_url}
              altText={settingsForm.custom_logo_alt}
            />
          </button>
          <span className="hidden sm:inline-block text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded font-mono">
            Admin Console
          </span>
          {isLiveSupabase ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Supabase Connected</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>Local Storage Mode</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="text-xs text-neutral-600 hover:text-neutral-900 flex items-center gap-1"
          >
            <span>View Public Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold px-2.5 py-1.5 rounded hover:bg-red-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Admin Content Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-white rounded-xl border border-neutral-200 p-2 space-y-1 shadow-sm">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'products', label: 'Products', count: products.length, icon: Package },
              { id: 'categories', label: 'Categories', count: categories.length, icon: FolderTree },
              { id: 'testimonials', label: 'Testimonials (Editable)', count: testimonialsList.length, icon: MessageSquareQuote },
              { id: 'projects', label: 'Recent Projects Gallery', count: projectsList.length, icon: FolderKanban },
              { id: 'faqs', label: 'FAQ Section (Editable)', count: faqsList.length, icon: HelpCircle },
              { id: 'orders', label: 'Orders', count: orders.length, icon: ShoppingBag },
              { id: 'enquiries', label: 'Enquiries', count: enquiries.length, icon: Mail },
              { id: 'settings', label: 'Settings & Branding (Logo & Frame)', icon: Settings },
              { id: 'supabase', label: 'Supabase & SQL', icon: Database },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#151515] text-white shadow-sm'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                      isActive ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-700'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-white rounded-xl border border-neutral-200 text-[11px] text-neutral-500 space-y-1">
            <p className="font-semibold text-neutral-800">Admin Session:</p>
            <p className="font-medium text-neutral-600 truncate">{adminUser.display_name || 'Administrator'}</p>
          </div>
        </aside>

        {/* Tab Content Area */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-neutral-500 uppercase font-mono">Active Products</span>
                  <div className="text-2xl font-black text-[#151515] font-mono">
                    {products.filter((p) => p.is_active).length}
                  </div>
                  <span className="text-[10px] text-neutral-400">Total: {products.length}</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-neutral-500 uppercase font-mono">Testimonials</span>
                  <div className="text-2xl font-black text-[#D71920] font-mono">
                    {testimonialsList.length}
                  </div>
                  <span className="text-[10px] text-neutral-400">Active: {testimonialsList.filter(t => t.is_active).length}</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-neutral-500 uppercase font-mono">Recent Projects</span>
                  <div className="text-2xl font-black text-[#138A43] font-mono">
                    {projectsList.length}
                  </div>
                  <span className="text-[10px] text-neutral-400">Featured: {projectsList.filter(p => p.is_featured).length}</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-neutral-500 uppercase font-mono">Pending Orders</span>
                  <div className="text-2xl font-black text-amber-600 font-mono">
                    {orders.filter((o) => o.status === 'pending').length}
                  </div>
                  <span className="text-[10px] text-neutral-400">Total: {orders.length}</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-1">
                  <span className="text-[11px] text-neutral-500 uppercase font-mono">FAQs</span>
                  <div className="text-2xl font-black text-blue-600 font-mono">
                    {faqsList.length}
                  </div>
                  <span className="text-[10px] text-neutral-400">Active: {faqsList.filter(f => f.is_active).length}</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 font-mono">
                  Quick Actions
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={handleOpenAddProduct}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D71920] hover:bg-[#b8141a] text-white text-xs font-semibold rounded-lg shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Product</span>
                  </button>
                  <button
                    onClick={handleOpenAddTestimonial}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm"
                  >
                    <MessageSquareQuote className="w-3.5 h-3.5 text-[#D71920]" />
                    <span>Add Customer Testimonial</span>
                  </button>
                  <button
                    onClick={handleOpenAddProject}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm"
                  >
                    <FolderKanban className="w-3.5 h-3.5 text-[#138A43]" />
                    <span>Add Recent Print Job</span>
                  </button>
                  <button
                    onClick={handleOpenAddFaq}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
                    <span>Add FAQ Question</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold rounded-lg shadow-xs"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Edit Brand Logo & Hovering Frame</span>
                  </button>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-900 font-heading">
                    Latest Customer Orders
                  </h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs text-[#D71920] hover:underline font-semibold"
                  >
                    View All Orders ({orders.length})
                  </button>
                </div>
                {orders.length === 0 ? (
                  <div className="p-8 text-center text-xs text-neutral-500">
                    No orders recorded yet. As customers click "Order on WhatsApp", orders appear here.
                  </div>
                ) : (
                  <div className="divide-y divide-neutral-100 text-xs">
                    {orders.slice(0, 5).map((ord) => (
                      <div key={ord.id} className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-mono font-bold text-neutral-900">{ord.order_reference}</p>
                          <p className="text-neutral-600">{ord.customer_name} • {ord.customer_phone}</p>
                          <p className="text-[11px] text-neutral-400">
                            {ord.items.map(i => `${i.product_name} (${i.quantity})`).join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            ord.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                            ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                            'bg-neutral-100 text-neutral-800'
                          }`}>
                            {ord.status}
                          </span>
                          <p className="text-[10px] text-neutral-400 mt-1">
                            {new Date(ord.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    Products Catalogue ({products.length})
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Manage prices in Naira (₦), specifications, materials, and product photography.
                  </p>
                </div>
                <button
                  onClick={handleOpenAddProduct}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D71920] hover:bg-[#b8141a] text-white text-xs font-semibold rounded-lg shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-mono text-[11px] uppercase">
                      <tr>
                        <th className="py-3 px-4">Item Visual</th>
                        <th className="py-3 px-4">Product Name & Category</th>
                        <th className="py-3 px-4">Price (₦)</th>
                        <th className="py-3 px-4">Min Qty</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {products.map((prod) => {
                        const cat = categories.find((c) => c.id === prod.category_id);
                        return (
                          <tr key={prod.id} className="hover:bg-neutral-50/70 transition-colors">
                            <td className="py-3 px-4">
                              <div className="w-12 h-10 rounded overflow-hidden bg-neutral-100 border border-neutral-200">
                                <ProductVisual
                                  imageKey={prod.image_path}
                                  name={prod.name}
                                  className="w-full h-full"
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-neutral-900">{prod.name}</p>
                              <p className="text-[11px] text-neutral-500 font-mono">
                                {cat?.name || 'Uncategorized'} • /{prod.slug}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-neutral-900">
                              ₦{prod.price.toLocaleString()}
                              <span className="text-[10px] text-neutral-500 font-normal block">
                                {prod.price_unit}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-700">
                              {prod.minimum_quantity}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-col gap-1">
                                <button
                                  onClick={() => handleToggleProductActive(prod)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold w-fit ${
                                    prod.is_active
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-neutral-200 text-neutral-600'
                                  }`}
                                >
                                  {prod.is_active ? 'Active' : 'Inactive'}
                                </button>
                                {prod.is_featured && (
                                  <span className="text-[9px] font-mono text-[#D71920] font-semibold">
                                    ★ Featured on Home
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right space-x-1">
                              <button
                                onClick={() => handleToggleProductFeatured(prod)}
                                title={prod.is_featured ? 'Remove from Featured' : 'Feature on Homepage'}
                                className={`p-1.5 rounded hover:bg-neutral-100 ${
                                  prod.is_featured ? 'text-amber-500' : 'text-neutral-400'
                                }`}
                              >
                                ★
                              </button>
                              <button
                                onClick={() => handleOpenEditProduct(prod)}
                                className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded"
                                title="Edit Product"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    Categories ({categories.length})
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Product catalogue grouping and menu navigation filters.
                  </p>
                </div>
                <button
                  onClick={handleOpenAddCategory}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => {
                  const productCount = products.filter((p) => p.category_id === cat.id).length;
                  return (
                    <div
                      key={cat.id}
                      className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-neutral-900">{cat.name}</h4>
                          <span className="text-[10px] font-mono bg-neutral-100 px-2 py-0.5 rounded text-neutral-600">
                            {productCount} products
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 line-clamp-2">{cat.description}</p>
                        <p className="text-[11px] font-mono text-neutral-400">Slug: /{cat.slug}</p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleOpenEditCategory(cat)}
                          className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded"
                          title="Edit Category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: TESTIMONIALS (EDITABLE BY ADMIN WITH PICTURE SECTION) */}
          {activeTab === 'testimonials' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    Customer Testimonials ({testimonialsList.length})
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Showcase client feedback in the homepage carousel. Each testimonial has a picture section for client headshots or finished print job photos.
                  </p>
                </div>
                <button
                  onClick={handleOpenAddTestimonial}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D71920] hover:bg-[#b8141a] text-white text-xs font-semibold rounded-lg shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Testimonial</span>
                </button>
              </div>

              {testimonialsList.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-neutral-200 text-center space-y-3">
                  <MessageSquareQuote className="w-10 h-10 text-neutral-400 mx-auto" />
                  <p className="text-sm font-semibold text-neutral-700">No testimonials yet</p>
                  <button
                    onClick={handleOpenAddTestimonial}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#D71920] rounded-lg"
                  >
                    Create First Testimonial
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {testimonialsList.map((testim) => (
                    <div
                      key={testim.id}
                      className={`bg-white rounded-xl border p-4 shadow-sm flex flex-col justify-between space-y-3 ${
                        testim.is_active ? 'border-neutral-200' : 'border-neutral-200 bg-neutral-50/70 opacity-70'
                      }`}
                    >
                      {/* Top Row: Picture + Client Info */}
                      <div className="flex items-start gap-3.5">
                        {/* Picture Section */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0 relative">
                          {testim.image_url ? (
                            <img
                              src={testim.image_url}
                              alt={testim.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-tr from-[#D71920] to-rose-600 flex items-center justify-center text-white font-bold text-sm font-mono">
                              {testim.initials || testim.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="absolute bottom-0 right-0 p-0.5 bg-black/60 text-white rounded-tl text-[8px]">
                            <ImageIcon className="w-2.5 h-2.5" />
                          </div>
                        </div>

                        {/* Name & Role */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-neutral-900 text-sm truncate">{testim.name}</h4>
                            <div className="flex text-amber-400">
                              {[...Array(testim.rating || 5)].map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-amber-400" />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-[#D71920] font-medium truncate">{testim.role}</p>
                          <p className="text-[11px] text-neutral-500 truncate">{testim.organization} • {testim.location}</p>
                          <span className="inline-block mt-1 text-[10px] font-mono bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
                            {testim.category}
                          </span>
                        </div>
                      </div>

                      {/* Content Quote */}
                      <p className="text-xs text-neutral-700 italic border-l-2 border-[#D71920]/40 pl-2.5 py-0.5 line-clamp-3">
                        “{testim.content}”
                      </p>

                      {/* Delivered Project Note */}
                      <div className="text-[11px] font-mono text-neutral-500 bg-neutral-50 p-2 rounded border border-neutral-100">
                        <span className="font-semibold text-neutral-700">Project: </span>
                        <span>{testim.project}</span>
                      </div>

                      {/* Footer Actions */}
                      <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs">
                        <button
                          onClick={() => handleToggleTestimonialActive(testim)}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            testim.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {testim.is_active ? 'Visible in Carousel' : 'Hidden'}
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditTestimonial(testim)}
                            className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded"
                            title="Edit Testimonial & Picture"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteTestimonial(testim.id, testim.name)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                            title="Delete Testimonial"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: RECENT PROJECTS GALLERY */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    Recent Print Projects ({projectsList.length})
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Manage the gallery of real print jobs displayed on the homepage to build trust with new clients.
                  </p>
                </div>
                <button
                  onClick={handleOpenAddProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#138A43] hover:bg-[#0f6e35] text-white text-xs font-semibold rounded-lg shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Print Project</span>
                </button>
              </div>

              {projectsList.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-neutral-200 text-center space-y-3">
                  <FolderKanban className="w-10 h-10 text-neutral-400 mx-auto" />
                  <p className="text-sm font-semibold text-neutral-700">No print projects in gallery</p>
                  <button
                    onClick={handleOpenAddProject}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#138A43] rounded-lg"
                  >
                    Add First Project
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projectsList.map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Project Photo / Visual */}
                        <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
                          {proj.image_path.startsWith('http') || proj.image_path.startsWith('data:') ? (
                            <img
                              src={proj.image_path}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ProductVisual
                              imageKey={proj.image_path}
                              name={proj.title}
                              className="w-full h-full"
                            />
                          )}
                          <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-sm rounded text-[10px] font-mono text-white">
                            {proj.category}
                          </span>
                        </div>

                        <div className="p-4 space-y-2">
                          <h4 className="font-bold text-sm text-neutral-900 line-clamp-1">{proj.title}</h4>
                          {proj.client_name && (
                            <p className="text-[11px] text-[#D71920] font-medium">{proj.client_name}</p>
                          )}
                          <p className="text-xs text-neutral-600 line-clamp-2">{proj.description}</p>
                          {proj.specs && (
                            <p className="text-[10px] font-mono text-neutral-500 bg-neutral-50 p-1.5 rounded border border-neutral-100">
                              {proj.specs}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-4 py-3 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between text-xs">
                        <button
                          onClick={() => handleToggleProjectFeatured(proj)}
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            proj.is_featured ? 'bg-amber-100 text-amber-800' : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {proj.is_featured ? 'Featured' : 'Standard'}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditProject(proj)}
                            className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200 rounded"
                            title="Edit Project"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProject(proj.id, proj.title)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                            title="Delete Project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: FAQ MANAGER (EDITABLE BY ADMIN) */}
          {activeTab === 'faqs' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    FAQ Knowledge Base ({faqsList.length})
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Manage questions and verified answers displayed in the customer FAQ accordion on the homepage.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetFaqs}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-lg transition-colors"
                    title="Restore default questions for turnaround, delivery, and artwork"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>

                  <button
                    onClick={handleOpenAddFaq}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D71920] hover:bg-[#b8141a] text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New FAQ</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Bar */}
              <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                  {/* Category Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
                    {[
                      { id: 'all', label: 'All FAQs', count: faqsList.length },
                      { id: 'printing_times', label: 'Printing Times', count: faqsList.filter(f => f.category === 'printing_times').length },
                      { id: 'delivery', label: 'Delivery & Shipping', count: faqsList.filter(f => f.category === 'delivery').length },
                      { id: 'artwork', label: 'Artwork Specs', count: faqsList.filter(f => f.category === 'artwork').length },
                      { id: 'ordering', label: 'Ordering & Pricing', count: faqsList.filter(f => f.category === 'ordering').length },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setFaqCategoryFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                          faqCategoryFilter === tab.id
                            ? 'bg-[#151515] text-white shadow-xs'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                          faqCategoryFilter === tab.id ? 'bg-neutral-800 text-neutral-200' : 'bg-neutral-200 text-neutral-700'
                        }`}>
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
                    <input
                      type="text"
                      value={faqSearch}
                      onChange={(e) => setFaqSearch(e.target.value)}
                      placeholder="Search question, keyword..."
                      className="w-full pl-9 pr-8 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#D71920]"
                    />
                    {faqSearch && (
                      <button
                        onClick={() => setFaqSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* FAQ List Cards */}
              {faqsList.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-neutral-200 text-center space-y-3">
                  <FileQuestion className="w-10 h-10 text-neutral-400 mx-auto" />
                  <h4 className="text-sm font-bold text-neutral-800">No FAQ questions found</h4>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                    Your FAQ list is currently empty. Add your first customer question or reset to our printing and delivery defaults.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      onClick={handleResetFaqs}
                      className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                    >
                      Reset Default FAQs
                    </button>
                    <button
                      onClick={handleOpenAddFaq}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg"
                    >
                      + Add New FAQ
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {faqsList
                    .filter((f) => {
                      const matchesCategory = faqCategoryFilter === 'all' || f.category === faqCategoryFilter;
                      const q = faqSearch.toLowerCase().trim();
                      const matchesSearch = 
                        !q || 
                        f.question.toLowerCase().includes(q) || 
                        f.answer.toLowerCase().includes(q) ||
                        (f.tags && f.tags.some(t => t.toLowerCase().includes(q)));
                      return matchesCategory && matchesSearch;
                    })
                    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
                    .map((faq) => {
                      const categoryColors = {
                        printing_times: 'bg-amber-50 text-amber-800 border-amber-200',
                        delivery: 'bg-blue-50 text-blue-800 border-blue-200',
                        artwork: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        ordering: 'bg-purple-50 text-purple-800 border-purple-200',
                        general: 'bg-neutral-100 text-neutral-700 border-neutral-200',
                      }[faq.category] || 'bg-neutral-100 text-neutral-700 border-neutral-200';

                      return (
                        <div
                          key={faq.id}
                          className="bg-white rounded-xl border border-neutral-200 shadow-sm p-4 sm:p-5 hover:border-neutral-300 transition-all space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border uppercase ${categoryColors}`}>
                                {faq.category_label || faq.category}
                              </span>
                              <span className="text-[10px] font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                                Order: {faq.sort_order}
                              </span>
                              <button
                                onClick={() => handleToggleFaqActive(faq)}
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${
                                  faq.is_active
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-neutral-100 text-neutral-500 border border-neutral-200'
                                }`}
                                title="Click to toggle active state on public website"
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${faq.is_active ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                                <span>{faq.is_active ? 'Active on Homepage' : 'Hidden'}</span>
                              </button>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => handleOpenEditFaq(faq)}
                                className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded transition-colors"
                                title="Edit Question & Answer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteFaq(faq.id, faq.question)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                                title="Delete FAQ"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold text-neutral-900 font-heading">
                              {faq.question}
                            </h4>
                            <p className="text-xs text-neutral-600 leading-relaxed pt-1 whitespace-pre-line">
                              {faq.answer}
                            </p>
                          </div>

                          {faq.tags && faq.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-neutral-100 text-[10px]">
                              <span className="text-neutral-400 font-mono">Tags:</span>
                              {faq.tags.map((tag) => (
                                <span key={tag} className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded font-mono">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-neutral-900 font-heading">
                  Orders ({orders.length})
                </h3>
                <p className="text-xs text-neutral-500">
                  Customer order tickets generated via WhatsApp & online order modal.
                </p>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-neutral-200 text-center space-y-2">
                  <ShoppingBag className="w-8 h-8 text-neutral-400 mx-auto" />
                  <p className="text-xs text-neutral-600">No customer orders recorded yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div key={ord.id} className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-neutral-900">{ord.order_reference}</span>
                            <span className="text-[11px] text-neutral-500">
                              {new Date(ord.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-600">
                            <strong>{ord.customer_name}</strong> • Phone: <a href={`tel:${ord.customer_phone}`} className="text-[#D71920] underline">{ord.customer_phone}</a>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-neutral-500">Status:</span>
                          <select
                            value={ord.status}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as any)}
                            className="px-2.5 py-1 text-xs border border-neutral-300 rounded font-semibold bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="in_production">In Production</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Items & Delivery Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                          <span className="font-bold text-neutral-800 block text-[11px] uppercase font-mono">
                            Order Items:
                          </span>
                          {ord.items.map((it, idx) => (
                            <div key={idx} className="space-y-0.5">
                              <p className="font-semibold text-neutral-900">{it.product_name} (Qty: {it.quantity})</p>
                              <p className="text-[11px] text-neutral-600">
                                Size: {it.size || 'Standard'} · Material: {it.material || 'Standard'} · Finishing: {it.finishing || 'Standard'}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-1 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                          <span className="font-bold text-neutral-800 block text-[11px] uppercase font-mono">
                            Fulfillment & Design:
                          </span>
                          <p className="text-neutral-700">
                            <strong>Method:</strong> {ord.delivery_method === 'delivery' ? 'Doorstep Delivery' : 'Self Pickup'}
                          </p>
                          <p className="text-neutral-700">
                            <strong>Location:</strong> {ord.city}, {ord.state} State
                          </p>
                          {ord.delivery_address && (
                            <p className="text-neutral-600 text-[11px]">Address: {ord.delivery_address}</p>
                          )}
                          <p className="text-neutral-700 text-[11px]">
                            <strong>Design:</strong> {ord.design_preference}
                          </p>
                          {ord.additional_instructions && (
                            <p className="text-neutral-600 text-[11px]">Note: {ord.additional_instructions}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-neutral-900 font-heading">
                  Contact Form Enquiries ({enquiries.length})
                </h3>
                <p className="text-xs text-neutral-500">
                  Customer quotation requests and general printing messages.
                </p>
              </div>

              {enquiries.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-neutral-200 text-center space-y-2">
                  <Mail className="w-8 h-8 text-neutral-400 mx-auto" />
                  <p className="text-xs text-neutral-600">No contact enquiries received yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((enq) => (
                    <div key={enq.id} className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-2">
                        <div>
                          <span className="font-semibold text-neutral-900 text-sm">{enq.full_name}</span>
                          <span className="text-xs text-neutral-500 ml-2">
                            {new Date(enq.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-neutral-500">Status:</span>
                          <select
                            value={enq.status}
                            onChange={(e) => handleUpdateEnquiryStatus(enq.id, e.target.value as any)}
                            className="px-2.5 py-1 text-xs border border-neutral-300 rounded font-semibold bg-white"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </div>

                      <div className="text-xs space-y-1.5">
                        <div className="flex flex-wrap gap-4 text-neutral-600">
                          <p><strong>Phone:</strong> {enq.phone}</p>
                          {enq.email && <p><strong>Email:</strong> {enq.email}</p>}
                          <p><strong>Subject:</strong> {enq.subject}</p>
                          <p><strong>Preferred:</strong> {enq.preferred_contact_method}</p>
                        </div>
                        <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100 text-neutral-800">
                          <p className="whitespace-pre-line">{enq.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: WEBSITE SETTINGS & BRANDING (BRAND LOGO + HOVERING FRAME EDITABLE) */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              
              {/* SECTION A: BRAND LOGO CUSTOMIZATION (HEADER & FOOTER) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Branding & Identity</span>
                    </div>
                    <h3 className="text-base font-bold text-neutral-900 font-heading">
                      Header & Footer Brand Logo
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Upload your official logo file (PNG, JPG, SVG, WebP) or provide an image URL. Updates both Header and Footer automatically.
                    </p>
                  </div>

                  {settingsForm.custom_logo_url && (
                    <button
                      type="button"
                      onClick={handleResetToDefaultLogo}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset to Default Logo</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  {/* Upload Controls */}
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">
                        Upload Brand Logo (Accepts PNG, JPG, SVG, WebP)
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-sm">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Choose Logo Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">
                        Or Logo Image URL
                      </label>
                      <input
                        type="text"
                        value={settingsForm.custom_logo_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, custom_logo_url: e.target.value })}
                        placeholder="https://... or data:image/..."
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                      />
                    </div>

                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">
                        Logo Alt Text / Brand Label
                      </label>
                      <input
                        type="text"
                        value={settingsForm.custom_logo_alt || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, custom_logo_alt: e.target.value })}
                        placeholder="The Paraclete Print Shop Int'l Logo"
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                      />
                    </div>
                  </div>

                  {/* Live Previews: Header & Footer Preview */}
                  <div className="space-y-3">
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-neutral-500 font-bold">
                      Live Logo Previews
                    </label>

                    {/* Header Preview (Light) */}
                    <div className="p-4 bg-white border border-neutral-200 rounded-xl shadow-xs space-y-1">
                      <span className="text-[10px] text-neutral-400 font-mono block">In Header (Light Background):</span>
                      <div className="py-2">
                        <BrandLogo
                          size="md"
                          customLogoUrl={settingsForm.custom_logo_url}
                          altText={settingsForm.custom_logo_alt}
                        />
                      </div>
                    </div>

                    {/* Footer Preview (Dark) */}
                    <div className="p-4 bg-[#151515] border border-neutral-800 rounded-xl shadow-xs space-y-1">
                      <span className="text-[10px] text-neutral-400 font-mono block">In Footer (Dark Background):</span>
                      <div className="py-2 inline-block bg-white p-2 rounded-lg">
                        <BrandLogo
                          size="sm"
                          customLogoUrl={settingsForm.custom_logo_url}
                          altText={settingsForm.custom_logo_alt}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION B: HOVERING PICTURE FRAME CUSTOMIZATION */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Interactive Art Element</span>
                    </div>
                    <h3 className="text-base font-bold text-neutral-900 font-heading">
                      Header & Hero Hovering Picture Frame
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Customize the big handcrafted wooden picture frame that floats up and down in the header and hero section. Upload photo, change title, plaque engraving, and badge text.
                    </p>
                  </div>

                  {settingsForm.hovering_frame_image_url && (
                    <button
                      type="button"
                      onClick={handleResetToDefaultFrameImage}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset to Sample Photo</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  
                  {/* Frame Form Fields */}
                  <div className="md:col-span-8 space-y-4 text-xs">
                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">
                        Upload Photo Inside Frame (Customer Portrait, Wedding, Artwork)
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-[#D71920] hover:bg-[#b8141a] text-white text-xs font-semibold rounded-lg shadow-sm">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Frame Picture</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFrameImageUpload}
                            className="hidden"
                          />
                        </label>
                        {settingsForm.hovering_frame_image_url && (
                          <span className="text-[11px] text-emerald-600 font-medium">✓ Image Attached</span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-medium text-neutral-700 mb-1">
                          Frame Title
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hovering_frame_title || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hovering_frame_title: e.target.value })}
                          placeholder="e.g. Family Portrait"
                          className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-neutral-700 mb-1">
                          Frame Subtitle / Glass Finish
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hovering_frame_subtitle || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hovering_frame_subtitle: e.target.value })}
                          placeholder="e.g. Museum Glass Finish"
                          className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-neutral-700 mb-1">
                          Engraved Gold Plaque Text
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hovering_frame_plaque || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hovering_frame_plaque: e.target.value })}
                          placeholder="e.g. The Paraclete Print"
                          className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                        />
                      </div>

                      <div>
                        <label className="block font-medium text-neutral-700 mb-1">
                          Floating Corner Badge Text
                        </label>
                        <input
                          type="text"
                          value={settingsForm.hovering_frame_badge || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, hovering_frame_badge: e.target.value })}
                          placeholder="e.g. Frames or Hot Seller"
                          className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">
                        Or Image URL
                      </label>
                      <input
                        type="text"
                        value={settingsForm.hovering_frame_image_url || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, hovering_frame_image_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Live Hovering Interactive Frame Preview */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-neutral-50 to-neutral-100 rounded-xl border border-neutral-200">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-4 font-bold">
                      Live Hovering Up & Down Preview:
                    </span>
                    <FloatingPictureFrame
                      size="header"
                      customImageUrl={settingsForm.hovering_frame_image_url}
                      title={settingsForm.hovering_frame_title || 'Family Portrait'}
                      subtitle={settingsForm.hovering_frame_subtitle || 'Museum Glass Finish'}
                      plaqueText={settingsForm.hovering_frame_plaque || 'The Paraclete Print'}
                      badgeText={settingsForm.hovering_frame_badge || 'Frames'}
                    />
                    <p className="text-[10px] text-neutral-400 mt-4 text-center">
                      Floats up and down smoothly on Header & Hero.
                    </p>
                  </div>

                </div>
              </div>

              {/* SECTION C: CONTACT & GENERAL BUSINESS SETTINGS */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    Business Contact Details & Copy
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Update business phone numbers, hours, address, and headline copy across the website.
                  </p>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">Business Name</label>
                      <input
                        type="text"
                        value={settingsForm.business_name}
                        onChange={(e) => setSettingsForm({ ...settingsForm, business_name: e.target.value })}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={settingsForm.phone_number}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone_number: e.target.value })}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">WhatsApp International Number (e.g. 2349027771959)</label>
                      <input
                        type="text"
                        value={settingsForm.whatsapp_number}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-medium text-neutral-700 mb-1">Contact Email</label>
                      <input
                        type="email"
                        value={settingsForm.contact_email}
                        onChange={(e) => setSettingsForm({ ...settingsForm, contact_email: e.target.value })}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Business Hours</label>
                    <input
                      type="text"
                      value={settingsForm.business_hours}
                      onChange={(e) => setSettingsForm({ ...settingsForm, business_hours: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Physical Address / Workshop Note</label>
                    <input
                      type="text"
                      value={settingsForm.physical_address}
                      onChange={(e) => setSettingsForm({ ...settingsForm, physical_address: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Homepage Hero Headline</label>
                    <input
                      type="text"
                      value={settingsForm.hero_headline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_headline: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-neutral-700 mb-1">Homepage Hero Subheadline</label>
                    <textarea
                      rows={2}
                      value={settingsForm.hero_subheadline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_subheadline: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    />
                  </div>

                  <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <p className="text-[11px] text-neutral-500">
                      Saves business info, custom brand logo, and hovering picture frame.
                    </p>
                    <button
                      type="submit"
                      disabled={isSavingSettings}
                      className="px-6 py-2.5 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg shadow transition-all cursor-pointer"
                    >
                      {isSavingSettings ? 'Saving Settings...' : 'Save All Settings'}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* TAB 9: SUPABASE STATUS & LIVE DIAGNOSTICS */}
          {activeTab === 'supabase' && (
            <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    Supabase Database &amp; Storage Integration
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Live connection check, table row counts, Storage bucket status, and starter catalogue sync.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={runDiagnostics}
                    disabled={isCheckingDiagnostics}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-lg disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingDiagnostics ? 'animate-spin' : ''}`} />
                    <span>{isCheckingDiagnostics ? 'Testing...' : 'Test Connection'}</span>
                  </button>
                  {isLiveSupabase && (
                    <button
                      type="button"
                      onClick={handleSeedStarterData}
                      disabled={isSeedingSupabase}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D71920] hover:bg-[#b8141a] text-white rounded-lg disabled:opacity-50"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>{isSeedingSupabase ? 'Syncing...' : 'Sync Starter Catalogue to Supabase'}</span>
                    </button>
                  )}
                </div>
              </div>

              {diagnostics && (
                <div className="space-y-4">
                  {/* Project, Auth & Storage Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50 space-y-1">
                      <p className="text-[10px] font-mono uppercase text-neutral-500">Project URL</p>
                      <p className="font-mono text-[11px] text-neutral-900 truncate">
                        {diagnostics.projectUrl || 'Not configured'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50 space-y-1">
                      <p className="text-[10px] font-mono uppercase text-neutral-500">Auth &amp; Admin Role</p>
                      <p className={`font-semibold ${diagnostics.isAdminRole ? 'text-emerald-700' : 'text-red-600'}`}>
                        {diagnostics.authenticatedEmail
                          ? `${diagnostics.authenticatedEmail} (${diagnostics.isAdminRole ? 'admin' : 'not admin'})`
                          : 'No active Supabase Auth session'}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50 space-y-1">
                      <p className="text-[10px] font-mono uppercase text-neutral-500">Storage Bucket (product-images)</p>
                      <p className={`font-semibold ${diagnostics.storageBucketOk ? 'text-emerald-700' : 'text-red-600'}`}>
                        {diagnostics.storageBucketOk ? 'Connected & Accessible' : diagnostics.storageError || 'Unavailable'}
                      </p>
                    </div>
                  </div>

                  {/* Per-Table Status Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    {diagnostics.tables.map((t) => (
                      <div
                        key={t.table}
                        className={`p-3 rounded-lg border flex items-center justify-between ${
                          t.ok
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-mono font-bold text-neutral-900 text-[11px]">public.{t.table}</p>
                          {t.ok ? (
                            <p className="text-[10px] text-emerald-700">Ready · {t.count} rows</p>
                          ) : (
                            <p className="text-[10px] text-red-700 truncate" title={t.error}>
                              {t.error}
                            </p>
                          )}
                        </div>
                        {t.ok ? (
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase font-bold text-neutral-700">
                    Required Table Privileges &amp; Admin Role SQL:
                  </span>
                  <span className="text-neutral-500 font-mono">9 Tables · RLS Enabled · 2 Storage Buckets</span>
                </div>
                <pre className="p-3 bg-neutral-900 text-neutral-200 rounded-xl font-mono text-[11px] overflow-x-auto max-h-60 leading-relaxed">
{`-- 1. Grant table privileges for PostgREST (RLS remains enforced on every table)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT SELECT ON public.categories, public.products, public.site_settings, public.recent_projects, public.testimonials, public.faqs TO anon, authenticated;
GRANT INSERT ON public.orders, public.contact_enquiries TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- 2. Promote your Supabase Auth user to admin (replace email if needed)
INSERT INTO public.profiles (id, display_name, role)
SELECT id, 'The Paraclete Administrator', 'admin'
FROM auth.users WHERE email = 'femiraphael5@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';`}
                </pre>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* PRODUCT ADD/EDIT MODAL */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-neutral-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="text-base font-bold text-neutral-900 font-heading">
                {editingProduct.id?.startsWith('prod-') && products.some(p => p.id === editingProduct.id) ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={editingProduct.name || ''}
                    onChange={(e) => {
                      const name = e.target.value;
                      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                      setEditingProduct({ ...editingProduct, name, slug: editingProduct.slug ? editingProduct.slug : slug });
                    }}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">URL Slug *</label>
                  <input
                    type="text"
                    value={editingProduct.slug || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Category *</label>
                  <select
                    value={editingProduct.category_id || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category_id: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] bg-white"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Starting Price in Naira (₦) *</label>
                  <input
                    type="number"
                    value={editingProduct.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Price Unit Label *</label>
                  <input
                    type="text"
                    value={editingProduct.price_unit || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price_unit: e.target.value })}
                    placeholder="e.g. per 100 cards, per sq metre"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Minimum Order Quantity *</label>
                  <input
                    type="number"
                    value={editingProduct.minimum_quantity || 1}
                    onChange={(e) => setEditingProduct({ ...editingProduct, minimum_quantity: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Short Description</label>
                <input
                  type="text"
                  value={editingProduct.short_description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, short_description: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                />
              </div>

              {/* Product Photo Upload */}
              <div className="space-y-2">
                <label className="block font-medium text-neutral-700">Product Image Upload or Path</label>
                <div className="flex items-center gap-3">
                  <label className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-semibold ${isUploadingImage ? 'opacity-60 pointer-events-none' : ''}`}>
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      disabled={isUploadingImage}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={editingProduct.image_path || ''}
                    onChange={(e) => {
                      setEditingProduct({ ...editingProduct, image_path: e.target.value });
                      if (e.target.value.startsWith('http')) {
                        setProductFormImagePreview(e.target.value);
                      }
                    }}
                    placeholder="https://... or preset key"
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none font-mono text-[11px]"
                  />
                </div>
                {productFormImagePreview && (
                  <div className="mt-2 w-20 h-16 rounded overflow-hidden border border-neutral-200">
                    <img src={productFormImagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  disabled={isSavingRecord}
                  className="px-4 py-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingRecord || isUploadingImage}
                  className="px-5 py-2 text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg font-semibold disabled:opacity-50"
                >
                  {isSavingRecord ? 'Saving to Supabase...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY ADD/EDIT MODAL */}
      {isCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="text-base font-bold text-neutral-900 font-heading">
                {editingCategory.id && categories.some(c => c.id === editingCategory.id) ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block font-medium text-neutral-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  value={editingCategory.name || ''}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    setEditingCategory({ ...editingCategory, name, slug: editingCategory.slug ? editingCategory.slug : slug });
                  }}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Slug *</label>
                <input
                  type="text"
                  value={editingCategory.slug || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Sort Order (Number)</label>
                <input
                  type="number"
                  value={editingCategory.sort_order || 0}
                  onChange={(e) => setEditingCategory({ ...editingCategory, sort_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-neutral-900 hover:bg-black rounded-lg font-semibold"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TESTIMONIAL ADD/EDIT MODAL (WITH PICTURE SECTION) */}
      {isTestimonialModalOpen && editingTestimonial && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-neutral-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="text-base font-bold text-neutral-900 font-heading">
                {editingTestimonial.id && testimonialsList.some(t => t.id === editingTestimonial.id) ? 'Edit Customer Testimonial' : 'Add Customer Testimonial'}
              </h3>
              <button
                onClick={() => setIsTestimonialModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTestimonial} className="space-y-4 pt-4 text-xs">
              
              {/* Picture Section */}
              <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-neutral-800 text-[11px] uppercase font-mono">
                    Picture Section (Client Photo or Delivered Print Job)
                  </label>
                  {testimonialImagePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTestimonial({ ...editingTestimonial, image_url: '' });
                        setTestimonialImagePreview('');
                      }}
                      className="text-[10px] text-red-600 hover:underline"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-neutral-200 overflow-hidden border border-neutral-300 shrink-0 flex items-center justify-center">
                    {testimonialImagePreview ? (
                      <img src={testimonialImagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-neutral-400" />
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#D71920] hover:bg-[#b8141a] text-white rounded-lg text-xs font-semibold shadow-xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleTestimonialImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={editingTestimonial.image_url || ''}
                      onChange={(e) => {
                        setEditingTestimonial({ ...editingTestimonial, image_url: e.target.value });
                        setTestimonialImagePreview(e.target.value);
                      }}
                      placeholder="Or paste image URL"
                      className="w-full px-2.5 py-1.5 border border-neutral-300 rounded font-mono text-[11px] bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    value={editingTestimonial.name || ''}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, name: e.target.value })}
                    placeholder="e.g. Olumide Adeleke"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Role / Designation</label>
                  <input
                    type="text"
                    value={editingTestimonial.role || ''}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, role: e.target.value })}
                    placeholder="e.g. Marketing Lead / Pastor / Event Planner"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Organization / Brand</label>
                  <input
                    type="text"
                    value={editingTestimonial.organization || ''}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, organization: e.target.value })}
                    placeholder="e.g. Apex Corporate Solutions / Private Client"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={editingTestimonial.location || ''}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, location: e.target.value })}
                    placeholder="e.g. Ikeja, Lagos"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Delivered Project *</label>
                  <input
                    type="text"
                    value={editingTestimonial.project || ''}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, project: e.target.value })}
                    placeholder="e.g. 500 Luxury Matte Business Cards"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Category Badge</label>
                  <select
                    value={editingTestimonial.category || 'Corporate Branding'}
                    onChange={(e) => setEditingTestimonial({ ...editingTestimonial, category: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] bg-white"
                  >
                    <option value="Corporate Branding">Corporate Branding</option>
                    <option value="Church & Religious">Church & Religious</option>
                    <option value="Events & Weddings">Events & Weddings</option>
                    <option value="Picture Framing">Picture Framing</option>
                    <option value="School Materials">School Materials</option>
                    <option value="Packaging & Labels">Packaging & Labels</option>
                    <option value="Large-Format Banners">Large-Format Banners</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Star Rating (1 - 5)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEditingTestimonial({ ...editingTestimonial, rating: star })}
                      className="p-1 focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          (editingTestimonial.rating || 5) >= star
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-neutral-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-mono font-bold ml-2">
                    {editingTestimonial.rating || 5} Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Feedback Quote / Review *</label>
                <textarea
                  rows={4}
                  value={editingTestimonial.content || ''}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, content: e.target.value })}
                  placeholder="Share the customer's exact praise, experience, turnaround speed, and print finishing feedback..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="testimActive"
                  checked={editingTestimonial.is_active !== false}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, is_active: e.target.checked })}
                  className="w-4 h-4 rounded text-[#D71920]"
                />
                <label htmlFor="testimActive" className="text-xs text-neutral-700 font-medium">
                  Show in Customer Testimonial Carousel on Homepage
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsTestimonialModalOpen(false)}
                  className="px-4 py-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg font-semibold"
                >
                  Save Testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECENT PROJECT ADD/EDIT MODAL */}
      {isProjectModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-neutral-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="text-base font-bold text-neutral-900 font-heading">
                {editingProject.id && projectsList.some(p => p.id === editingProject.id) ? 'Edit Print Project' : 'Add Print Project to Gallery'}
              </h3>
              <button
                onClick={() => setIsProjectModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block font-medium text-neutral-700 mb-1">Project Title *</label>
                <input
                  type="text"
                  value={editingProject.title || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  placeholder="e.g. 10ft x 20ft Crusade Mega Banner"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#138A43]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Category *</label>
                  <select
                    value={editingProject.category || 'Banners & Large-Format'}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#138A43] bg-white"
                  >
                    <option value="Banners & Large-Format">Banners & Large-Format</option>
                    <option value="Corporate Stationery">Corporate Stationery</option>
                    <option value="Picture Framing">Picture Framing</option>
                    <option value="Wedding & Social">Wedding & Social</option>
                    <option value="Flyers & Promotional">Flyers & Promotional</option>
                    <option value="Packaging & Labels">Packaging & Labels</option>
                    <option value="Church Materials">Church Materials</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Client Name / Location</label>
                  <input
                    type="text"
                    value={editingProject.client_name || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, client_name: e.target.value })}
                    placeholder="e.g. Living Word Assembly, Bodija"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#138A43]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Completion Date</label>
                  <input
                    type="text"
                    value={editingProject.completion_date || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, completion_date: e.target.value })}
                    placeholder="e.g. October 2026"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#138A43]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">Specifications Tag</label>
                  <input
                    type="text"
                    value={editingProject.specs || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, specs: e.target.value })}
                    placeholder="e.g. 510 GSM Vinyl • 10ft x 20ft"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#138A43]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  value={editingProject.description || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  placeholder="Details of materials, ink, finishing, and delivery..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#138A43]"
                  required
                />
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="block font-medium text-neutral-700">Project Photograph</label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 bg-neutral-900 hover:bg-black text-white rounded-lg text-xs font-semibold">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Project Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProjectImageUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={editingProject.image_path || ''}
                    onChange={(e) => {
                      setEditingProject({ ...editingProject, image_path: e.target.value });
                      setProjectImagePreview(e.target.value);
                    }}
                    placeholder="image URL or preset"
                    className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg font-mono text-[11px]"
                  />
                </div>
                {projectImagePreview && (
                  <div className="w-24 h-18 rounded-lg overflow-hidden border border-neutral-200 mt-2">
                    <img src={projectImagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="projFeatured"
                  checked={editingProject.is_featured !== false}
                  onChange={(e) => setEditingProject({ ...editingProject, is_featured: e.target.checked })}
                  className="w-4 h-4 rounded text-[#138A43]"
                />
                <label htmlFor="projFeatured" className="text-xs text-neutral-700 font-medium">
                  Feature this project prominently on the homepage gallery
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-4 py-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-lg font-semibold"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FAQ ADD/EDIT MODAL */}
      {isFaqModalOpen && editingFaq && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-neutral-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#D71920] flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-900 font-heading">
                    {editingFaq.id && faqsList.some(f => f.id === editingFaq.id) ? 'Edit FAQ Item' : 'Add New FAQ Item'}
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Provide clear instructions for customer questions regarding print times, delivery, and artwork.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsFaqModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-neutral-700 mb-1">
                    Category Topic *
                  </label>
                  <select
                    value={editingFaq.category || 'printing_times'}
                    onChange={(e) => {
                      const cat = e.target.value;
                      const label = 
                        cat === 'printing_times' ? 'Printing Times' :
                        cat === 'delivery' ? 'Delivery & Shipping' :
                        cat === 'artwork' ? 'Artwork Requirements' :
                        cat === 'ordering' ? 'Ordering & Pricing' : 'General Questions';
                      setEditingFaq({ ...editingFaq, category: cat, category_label: label });
                    }}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] bg-white"
                    required
                  >
                    <option value="printing_times">Printing Times & Rush Turnaround</option>
                    <option value="delivery">Delivery, Logistics & Packaging</option>
                    <option value="artwork">Artwork Requirements & Specs (Bleed, CMYK, DPI)</option>
                    <option value="ordering">Ordering, WhatsApp & Pricing</option>
                    <option value="general">General Print Questions</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 mb-1">
                    Sort Order (Sequence on Homepage)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingFaq.sort_order ?? 1}
                    onChange={(e) => setEditingFaq({ ...editingFaq, sort_order: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  Customer Question *
                </label>
                <input
                  type="text"
                  value={editingFaq.question || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  placeholder="e.g., How long does printing usually take for standard orders?"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  Detailed Answer *
                </label>
                <textarea
                  rows={4}
                  value={editingFaq.answer || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  placeholder="Provide an informative, reassuring answer explaining the turnaround, delivery method, or artwork specs clearly..."
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  Search Tags (Comma separated)
                </label>
                <input
                  type="text"
                  value={faqTagsInput}
                  onChange={(e) => setFaqTagsInput(e.target.value)}
                  placeholder="Turnaround, Same-Day, 300 DPI, CMYK, Bleed, Lagos Delivery"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg font-mono text-neutral-600 focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                />
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  Helps customers find this question quickly using the search bar.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="faqIsActive"
                  checked={editingFaq.is_active !== false}
                  onChange={(e) => setEditingFaq({ ...editingFaq, is_active: e.target.checked })}
                  className="w-4 h-4 rounded text-[#D71920]"
                />
                <label htmlFor="faqIsActive" className="text-xs text-neutral-700 font-medium">
                  Active (Display this question publicly on the homepage FAQ accordion)
                </label>
              </div>

              {/* Live Preview Box */}
              {editingFaq.question && (
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1.5">
                  <div className="text-[10px] uppercase font-mono text-neutral-400 font-bold flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    <span>Live Accordion Card Preview</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-neutral-200 space-y-1">
                    <p className="font-bold text-neutral-900 text-xs">
                      {editingFaq.question}
                    </p>
                    {editingFaq.answer && (
                      <p className="text-[11px] text-neutral-600 leading-relaxed whitespace-pre-line">
                        {editingFaq.answer}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsFaqModalOpen(false)}
                  className="px-4 py-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg font-semibold shadow-sm"
                >
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
