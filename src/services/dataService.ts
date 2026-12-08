import { supabase, isSupabaseConfigured, supabaseProjectUrl } from '../lib/supabase';
import {
  Category,
  Product,
  Order,
  ContactEnquiry,
  SiteSettings,
  AdminUser,
  RecentProject,
  Testimonial,
  FAQItem,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_RECENT_PROJECTS,
  INITIAL_TESTIMONIALS,
  INITIAL_FAQS,
} from '../data/seedData';

// Local storage keys (used ONLY when Supabase env vars are not configured)
const STORAGE_KEYS = {
  CATEGORIES: 'paraclete_categories_v1',
  PRODUCTS: 'paraclete_products_v1',
  ORDERS: 'paraclete_orders_v1',
  ENQUIRIES: 'paraclete_enquiries_v1',
  SETTINGS: 'paraclete_settings_v1',
  RECENT_PROJECTS: 'paraclete_projects_v1',
  TESTIMONIALS: 'paraclete_testimonials_v1',
  FAQS: 'paraclete_faqs_v1',
};

export interface TableHealthStatus {
  table: string;
  ok: boolean;
  count: number | null;
  error?: string;
}

export interface SupabaseDiagnostics {
  configured: boolean;
  projectUrl: string;
  authenticatedEmail: string | null;
  isAdminRole: boolean;
  storageBucketOk: boolean;
  storageError?: string;
  tables: TableHealthStatus[];
}

class DataService {
  private getLocal<T>(key: string, defaultVal: T): T {
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultVal;
      return JSON.parse(item) as T;
    } catch {
      return defaultVal;
    }
  }

  private setLocal<T>(key: string, val: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  // Check if live Supabase database is active
  isUsingLiveSupabase(): boolean {
    return isSupabaseConfigured && supabase !== null;
  }

  getSupabaseProjectUrl(): string {
    return supabaseProjectUrl;
  }

  /**
   * Logs full Supabase error details to browser console and returns a clear,
   * actionable Error message for the UI. Never hides database or storage failures.
   */
  private formatSupabaseError(context: string, error: any): Error {
    console.error(`[Supabase Error] ${context}:`, error);

    const code = error?.code || error?.statusCode || '';
    const message: string = error?.message || error?.error_description || 'Unknown Supabase error';
    const details: string = error?.details || '';
    const lower = `${message} ${details}`.toLowerCase();

    if (code === '42501' && lower.includes('permission denied for table')) {
      return new Error(
        `Supabase permission denied (${context}): Table GRANT privileges have not been applied yet. Run the GRANT SQL script in your Supabase SQL Editor.`
      );
    }

    if (
      code === '42501' ||
      lower.includes('row-level security') ||
      lower.includes('violates row-level security policy')
    ) {
      return new Error(
        `Supabase RLS blocked ${context}: Make sure you are signed in with a Supabase Auth account whose public.profiles.role is set to 'admin'.`
      );
    }

    if (code === '23505' || lower.includes('duplicate key')) {
      return new Error(
        `Duplicate value in ${context}: A record with the same unique slug or reference already exists. Please choose a unique URL slug.`
      );
    }

    if (code === '23503' || lower.includes('foreign key')) {
      return new Error(
        `Missing related record in ${context}: The selected category does not exist in Supabase yet. Save or sync categories first.`
      );
    }

    if (code === '42P01' || lower.includes('does not exist') || lower.includes('could not find the table')) {
      return new Error(
        `Supabase table missing (${context}): Please run the full SQL migration script in your Supabase SQL Editor.`
      );
    }

    if (lower.includes('bucket not found')) {
      return new Error(
        `Supabase Storage bucket 'product-images' was not found. Please run the Storage Bucket section of the SQL migration script.`
      );
    }

    return new Error(`Supabase ${context} failed: ${message}`);
  }

  /**
   * Verify that a real Supabase Auth session exists before attempting admin writes.
   */
  private async requireLiveAdminSession(actionLabel: string): Promise<void> {
    if (!this.isUsingLiveSupabase()) return;

    const { data, error } = await supabase!.auth.getSession();
    if (error) {
      throw this.formatSupabaseError(`${actionLabel} (session check)`, error);
    }
    if (!data.session?.user) {
      throw new Error(
        `Your Supabase admin session is not active. Please sign out and sign back in with your Supabase Auth admin email and password before ${actionLabel}.`
      );
    }
  }

  // --- CATEGORIES ---
  async getCategories(): Promise<Category[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('[Supabase Read Fallback] categories:', error.code, error.message);
        return this.getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
      }

      if (data && data.length > 0) {
        return data as Category[];
      }
      // Table is connected & empty: provide starter categories for UI dropdowns until seeded/saved
      return INITIAL_CATEGORIES;
    }
    return this.getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }

  async saveCategory(category: Category): Promise<Category> {
    const cleanName = category.name.trim();
    const rawSlug = (category.slug || cleanName).trim();
    const cleanSlug =
      rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `category-${Date.now()}`;

    const cleanCategory: Category = {
      id: category.id || `cat-${Date.now()}`,
      name: cleanName,
      slug: cleanSlug,
      description: category.description?.trim() || '',
      image_path: category.image_path || undefined,
      sort_order: Number(category.sort_order) || 0,
      is_active: category.is_active !== false,
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('saving a category');

      const { data, error } = await supabase!
        .from('categories')
        .upsert(cleanCategory, { onConflict: 'id' })
        .select()
        .single();

      if (error || !data) {
        throw this.formatSupabaseError('save category', error || new Error('No row returned from Supabase.'));
      }
      return data as Category;
    }

    const categories = this.getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    const existingIndex = categories.findIndex((c) => c.id === cleanCategory.id);
    const updated =
      existingIndex >= 0
        ? categories.map((c, idx) => (idx === existingIndex ? cleanCategory : c))
        : [...categories, { ...cleanCategory, created_at: new Date().toISOString() }];
    this.setLocal(STORAGE_KEYS.CATEGORIES, updated);
    return cleanCategory;
  }

  async deleteCategory(categoryId: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('deleting a category');

      const { data: linkedProducts, error: checkError } = await supabase!
        .from('products')
        .select('id')
        .eq('category_id', categoryId)
        .limit(1);

      if (checkError) {
        throw this.formatSupabaseError('check category references', checkError);
      }
      if (linkedProducts && linkedProducts.length > 0) {
        throw new Error('Cannot delete category: products are still assigned to it.');
      }

      const { error } = await supabase!
        .from('categories')
        .delete()
        .eq('id', categoryId);

      if (error) {
        throw this.formatSupabaseError('delete category', error);
      }
      return true;
    }

    const products = await this.getProducts();
    if (products.some((p) => p.category_id === categoryId)) {
      throw new Error('Cannot delete category: products are still assigned to it.');
    }
    const categories = this.getLocal<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    this.setLocal(
      STORAGE_KEYS.CATEGORIES,
      categories.filter((c) => c.id !== categoryId)
    );
    return true;
  }

  // --- PRODUCTS ---
  async getProducts(): Promise<Product[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('[Supabase Read Fallback] products:', error.code, error.message);
        return this.getLocal<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
      }

      if (data && data.length > 0) {
        return (data as Product[]).map((p) => ({
          ...p,
          price: Number(p.price) || 0,
          gallery: Array.isArray(p.gallery) ? p.gallery : [],
          available_sizes: Array.isArray(p.available_sizes) ? p.available_sizes : [],
          available_materials: Array.isArray(p.available_materials) ? p.available_materials : [],
          finishing_options: Array.isArray(p.finishing_options) ? p.finishing_options : [],
        }));
      }
      return INITIAL_PRODUCTS;
    }
    return this.getLocal<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await this.getProducts();
    const decoded = (() => {
      try {
        return decodeURIComponent(slug).trim();
      } catch {
        return slug.trim();
      }
    })();
    const normalized = decoded
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return (
      products.find(
        (p) =>
          p.is_active &&
          (p.slug === decoded ||
            p.slug.trim().toLowerCase() === decoded.toLowerCase() ||
            p.slug
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '') === normalized)
      ) || null
    );
  }

  async saveProduct(product: Product): Promise<Product> {
    const cleanName = product.name.trim();
    const rawSlug = (product.slug || cleanName).trim();
    const cleanSlug =
      rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `product-${Date.now()}`;

    const cleanProduct: Product = {
      id: product.id || `prod-${Date.now()}`,
      category_id: product.category_id,
      name: cleanName,
      slug: cleanSlug,
      short_description: product.short_description?.trim() || cleanName,
      description: product.description?.trim() || product.short_description?.trim() || cleanName,
      price: Math.max(0, Number(product.price) || 0),
      price_unit: product.price_unit?.trim() || 'per unit',
      price_label: product.price_label?.trim() || 'Starting from',
      image_path: product.image_path?.trim() || 'banner_flex',
      image_alt: product.image_alt?.trim() || cleanName,
      gallery: Array.isArray(product.gallery) ? product.gallery : [],
      available_sizes: Array.isArray(product.available_sizes) ? product.available_sizes : [],
      available_materials: Array.isArray(product.available_materials) ? product.available_materials : [],
      finishing_options: Array.isArray(product.finishing_options) ? product.finishing_options : [],
      minimum_quantity: Math.max(1, Number(product.minimum_quantity) || 1),
      is_featured: Boolean(product.is_featured),
      is_active: product.is_active !== false,
      sort_order: Number(product.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('saving a product');

      // Ensure parent category exists in public.categories to prevent FK violation (23503) on fresh DBs
      const { data: existingCat, error: catLookupErr } = await supabase!
        .from('categories')
        .select('id')
        .eq('id', cleanProduct.category_id)
        .maybeSingle();

      if (catLookupErr) {
        throw this.formatSupabaseError('verify product category', catLookupErr);
      }

      if (!existingCat) {
        const seedCategory = INITIAL_CATEGORIES.find((c) => c.id === cleanProduct.category_id);
        if (seedCategory) {
          const { error: catInsertErr } = await supabase!
            .from('categories')
            .upsert(
              {
                ...seedCategory,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'id' }
            );
          if (catInsertErr) {
            throw this.formatSupabaseError('auto-create product category', catInsertErr);
          }
        } else {
          throw new Error(
            'Selected category does not exist in Supabase. Please create the category first in the Categories tab.'
          );
        }
      }

      const { data, error } = await supabase!
        .from('products')
        .upsert(cleanProduct, { onConflict: 'id' })
        .select()
        .single();

      if (error || !data) {
        throw this.formatSupabaseError('save product', error || new Error('No row returned from Supabase.'));
      }

      return {
        ...(data as Product),
        price: Number((data as Product).price) || 0,
      };
    }

    const products = this.getLocal<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const existingIndex = products.findIndex((p) => p.id === cleanProduct.id);
    const updated =
      existingIndex >= 0
        ? products.map((p, idx) => (idx === existingIndex ? cleanProduct : p))
        : [...products, { ...cleanProduct, created_at: new Date().toISOString() }];
    this.setLocal(STORAGE_KEYS.PRODUCTS, updated);
    return cleanProduct;
  }

  async deleteProduct(productId: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('deleting a product');

      const { error } = await supabase!
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) {
        throw this.formatSupabaseError('delete product', error);
      }
      return true;
    }

    const products = this.getLocal<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    this.setLocal(
      STORAGE_KEYS.PRODUCTS,
      products.filter((p) => p.id !== productId)
    );
    return true;
  }

  // --- ORDERS ---
  async getOrders(): Promise<Order[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[Supabase Read Error] orders:', error);
        throw this.formatSupabaseError('load orders', error);
      }
      return (data || []) as Order[];
    }
    return this.getLocal<Order[]>(STORAGE_KEYS.ORDERS, []);
  }

  generateOrderReference(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    return `PPS-${year}-${random}`;
  }

  async createOrder(orderInput: Omit<Order, 'id' | 'order_reference' | 'created_at'>): Promise<Order> {
    const newOrder: Order = {
      ...orderInput,
      id: 'ord-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      order_reference: this.generateOrderReference(),
      preferred_completion_date: orderInput.preferred_completion_date || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      // Do NOT call .select() after .insert() here because public visitors only have INSERT permission on orders (SELECT is admin-only via RLS)
      const { error } = await supabase!.from('orders').insert(newOrder);
      if (error) {
        throw this.formatSupabaseError('create order', error);
      }
      return newOrder;
    }

    const orders = this.getLocal<Order[]>(STORAGE_KEYS.ORDERS, []);
    this.setLocal(STORAGE_KEYS.ORDERS, [newOrder, ...orders]);
    return newOrder;
  }

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('updating order status');

      const { error } = await supabase!
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) {
        throw this.formatSupabaseError('update order status', error);
      }
      return true;
    }

    const orders = this.getLocal<Order[]>(STORAGE_KEYS.ORDERS, []);
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status, updated_at: new Date().toISOString() } : o
    );
    this.setLocal(STORAGE_KEYS.ORDERS, updated);
    return true;
  }

  // --- CONTACT ENQUIRIES ---
  async getContactEnquiries(): Promise<ContactEnquiry[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('contact_enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[Supabase Read Error] contact_enquiries:', error);
        throw this.formatSupabaseError('load enquiries', error);
      }
      return (data || []) as ContactEnquiry[];
    }
    return this.getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
  }

  async createContactEnquiry(
    enquiryInput: Omit<ContactEnquiry, 'id' | 'created_at'>
  ): Promise<ContactEnquiry> {
    const newEnquiry: ContactEnquiry = {
      ...enquiryInput,
      id: 'enq-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      // Do NOT call .select() after .insert() here because public visitors only have INSERT permission on contact_enquiries (SELECT is admin-only via RLS)
      const { error } = await supabase!.from('contact_enquiries').insert(newEnquiry);
      if (error) {
        throw this.formatSupabaseError('submit enquiry', error);
      }
      return newEnquiry;
    }

    const enquiries = this.getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    this.setLocal(STORAGE_KEYS.ENQUIRIES, [newEnquiry, ...enquiries]);
    return newEnquiry;
  }

  async updateEnquiryStatus(enquiryId: string, status: ContactEnquiry['status']): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('updating enquiry status');

      const { error } = await supabase!
        .from('contact_enquiries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', enquiryId);

      if (error) {
        throw this.formatSupabaseError('update enquiry status', error);
      }
      return true;
    }

    const enquiries = this.getLocal<ContactEnquiry[]>(STORAGE_KEYS.ENQUIRIES, []);
    const updated = enquiries.map((e) =>
      e.id === enquiryId ? { ...e, status, updated_at: new Date().toISOString() } : e
    );
    this.setLocal(STORAGE_KEYS.ENQUIRIES, updated);
    return true;
  }

  // --- SITE SETTINGS ---
  async getSiteSettings(): Promise<SiteSettings> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('site_settings')
        .select('value')
        .eq('key', 'general')
        .maybeSingle();

      if (error) {
        console.warn('[Supabase Read Fallback] site_settings:', error.code, error.message);
        return this.getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SITE_SETTINGS);
      }
      if (data?.value) {
        const merged: SiteSettings = { ...INITIAL_SITE_SETTINGS, ...(data.value as SiteSettings) };
        if (merged.phone_number?.replace(/\D/g, '') === '09027772959' || merged.phone_number?.replace(/\D/g, '') === '2349027772959') {
          merged.phone_number = '09027771959';
        }
        if (merged.whatsapp_number?.replace(/\D/g, '') === '2349027772959' || merged.whatsapp_number?.replace(/\D/g, '') === '09027772959') {
          merged.whatsapp_number = '2349027771959';
        }
        return merged;
      }
      return INITIAL_SITE_SETTINGS;
    }
    const localSettings = this.getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SITE_SETTINGS);
    if (localSettings.phone_number?.replace(/\D/g, '') === '09027772959' || localSettings.phone_number?.replace(/\D/g, '') === '2349027772959') {
      localSettings.phone_number = '09027771959';
    }
    if (localSettings.whatsapp_number?.replace(/\D/g, '') === '2349027772959' || localSettings.whatsapp_number?.replace(/\D/g, '') === '09027772959') {
      localSettings.whatsapp_number = '2349027771959';
    }
    return localSettings;
  }

  async saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('saving website settings');

      const { data: sessionData } = await supabase!.auth.getSession();
      const { data, error } = await supabase!
        .from('site_settings')
        .upsert(
          {
            id: 'general',
            key: 'general',
            value: settings,
            updated_at: new Date().toISOString(),
            updated_by: sessionData.session?.user?.id || null,
          },
          { onConflict: 'key' }
        )
        .select('value')
        .single();

      if (error || !data) {
        throw this.formatSupabaseError('save site settings', error || new Error('No row returned from Supabase.'));
      }
      return data.value as SiteSettings;
    }

    this.setLocal(STORAGE_KEYS.SETTINGS, settings);
    return settings;
  }

  // --- RECENT PROJECTS ---
  async getRecentProjects(): Promise<RecentProject[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('recent_projects')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('[Supabase Read Fallback] recent_projects:', error.code, error.message);
        return this.getLocal<RecentProject[]>(STORAGE_KEYS.RECENT_PROJECTS, INITIAL_RECENT_PROJECTS);
      }
      if (data && data.length > 0) {
        return data as RecentProject[];
      }
      return INITIAL_RECENT_PROJECTS;
    }
    return this.getLocal<RecentProject[]>(STORAGE_KEYS.RECENT_PROJECTS, INITIAL_RECENT_PROJECTS);
  }

  async saveRecentProject(project: RecentProject): Promise<RecentProject> {
    const cleanProject = {
      id: project.id || `proj-${Date.now()}`,
      title: project.title.trim(),
      category: project.category?.trim() || 'General Printing',
      client_name: project.client_name?.trim() || null,
      description: project.description.trim(),
      image_path: project.image_path?.trim() || 'banner_flex',
      completion_date: project.completion_date?.trim() || '',
      specs: project.specs?.trim() || null,
      sort_order: Number(project.sort_order) || 0,
      is_featured: Boolean(project.is_featured),
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('saving a recent project');

      const { data, error } = await supabase!
        .from('recent_projects')
        .upsert(cleanProject, { onConflict: 'id' })
        .select()
        .single();

      if (error || !data) {
        throw this.formatSupabaseError('save recent project', error || new Error('No row returned from Supabase.'));
      }
      return data as RecentProject;
    }

    const projects = this.getLocal<RecentProject[]>(STORAGE_KEYS.RECENT_PROJECTS, INITIAL_RECENT_PROJECTS);
    const existingIndex = projects.findIndex((p) => p.id === cleanProject.id);
    const updated =
      existingIndex >= 0
        ? projects.map((p, idx) => (idx === existingIndex ? (cleanProject as RecentProject) : p))
        : [...projects, { ...(cleanProject as RecentProject), created_at: new Date().toISOString() }];
    this.setLocal(STORAGE_KEYS.RECENT_PROJECTS, updated);
    return cleanProject as RecentProject;
  }

  async deleteRecentProject(projectId: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('deleting a recent project');

      const { error } = await supabase!
        .from('recent_projects')
        .delete()
        .eq('id', projectId);

      if (error) {
        throw this.formatSupabaseError('delete recent project', error);
      }
      return true;
    }

    const projects = this.getLocal<RecentProject[]>(STORAGE_KEYS.RECENT_PROJECTS, INITIAL_RECENT_PROJECTS);
    this.setLocal(
      STORAGE_KEYS.RECENT_PROJECTS,
      projects.filter((p) => p.id !== projectId)
    );
    return true;
  }

  // --- TESTIMONIALS ---
  async getTestimonials(): Promise<Testimonial[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('testimonials')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('[Supabase Read Fallback] testimonials:', error.code, error.message);
        return this.getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
      }
      if (data && data.length > 0) {
        return data as Testimonial[];
      }
      return INITIAL_TESTIMONIALS;
    }
    return this.getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
  }

  async saveTestimonial(testimonial: Testimonial): Promise<Testimonial> {
    const cleanName = testimonial.name.trim();
    const derivedInitials =
      testimonial.initials?.trim() ||
      cleanName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const cleanTestimonial = {
      id: testimonial.id || `testim-${Date.now()}`,
      name: cleanName,
      role: testimonial.role?.trim() || 'Client',
      organization: testimonial.organization?.trim() || '',
      location: testimonial.location?.trim() || '',
      project: testimonial.project?.trim() || '',
      rating: Math.min(5, Math.max(1, Number(testimonial.rating) || 5)),
      content: testimonial.content.trim(),
      image_url: testimonial.image_url?.trim() || '',
      initials: derivedInitials,
      category: testimonial.category?.trim() || 'General Printing',
      sort_order: Number(testimonial.sort_order) || 0,
      is_active: testimonial.is_active !== false,
      updated_at: new Date().toISOString(),
    };

    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('saving a testimonial');

      const { data, error } = await supabase!
        .from('testimonials')
        .upsert(cleanTestimonial, { onConflict: 'id' })
        .select()
        .single();

      if (error || !data) {
        throw this.formatSupabaseError('save testimonial', error || new Error('No row returned from Supabase.'));
      }
      return data as Testimonial;
    }

    const testimonials = this.getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    const existingIndex = testimonials.findIndex((t) => t.id === cleanTestimonial.id);
    const updated =
      existingIndex >= 0
        ? testimonials.map((t, idx) => (idx === existingIndex ? (cleanTestimonial as Testimonial) : t))
        : [...testimonials, { ...(cleanTestimonial as Testimonial), created_at: new Date().toISOString() }];
    this.setLocal(STORAGE_KEYS.TESTIMONIALS, updated);
    return cleanTestimonial as Testimonial;
  }

  async deleteTestimonial(testimonialId: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('deleting a testimonial');

      const { error } = await supabase!
        .from('testimonials')
        .delete()
        .eq('id', testimonialId);

      if (error) {
        throw this.formatSupabaseError('delete testimonial', error);
      }
      return true;
    }

    const testimonials = this.getLocal<Testimonial[]>(STORAGE_KEYS.TESTIMONIALS, INITIAL_TESTIMONIALS);
    this.setLocal(
      STORAGE_KEYS.TESTIMONIALS,
      testimonials.filter((t) => t.id !== testimonialId)
    );
    return true;
  }

  // --- FAQS ---
  async getFAQs(): Promise<FAQItem[]> {
    if (this.isUsingLiveSupabase()) {
      const { data, error } = await supabase!
        .from('faqs')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) {
        console.warn('[Supabase Read Fallback] faqs:', error.code, error.message);
        return this.getLocal<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
      }
      if (data && data.length > 0) {
        return data as FAQItem[];
      }
      return INITIAL_FAQS;
    }
    const faqs = this.getLocal<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    return faqs.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }

  async saveFAQ(faqData: Partial<FAQItem> & { question: string; answer: string }): Promise<FAQItem> {
    const now = new Date().toISOString();
    const id = faqData.id || `faq-${Date.now()}`;
    const cleanFaq: FAQItem = {
      id,
      question: faqData.question.trim(),
      answer: faqData.answer.trim(),
      category: faqData.category || 'general',
      category_label:
        faqData.category_label ||
        (faqData.category === 'printing_times'
          ? 'Printing Times'
          : faqData.category === 'delivery'
          ? 'Delivery & Shipping'
          : faqData.category === 'artwork'
          ? 'Artwork Requirements'
          : faqData.category === 'ordering'
          ? 'Ordering & Pricing'
          : 'General Questions'),
      sort_order: Number(faqData.sort_order) || 1,
      is_active: faqData.is_active !== undefined ? faqData.is_active : true,
      tags: Array.isArray(faqData.tags) ? faqData.tags : [],
      created_at: faqData.created_at || now,
      updated_at: now,
    };

    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('saving an FAQ');

      const { data, error } = await supabase!
        .from('faqs')
        .upsert(cleanFaq, { onConflict: 'id' })
        .select()
        .single();

      if (error || !data) {
        throw this.formatSupabaseError('save FAQ', error || new Error('No row returned from Supabase.'));
      }
      return data as FAQItem;
    }

    const currentFaqs = this.getLocal<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    const existingIndex = currentFaqs.findIndex((f) => f.id === id);
    const updated =
      existingIndex >= 0
        ? currentFaqs.map((f, idx) => (idx === existingIndex ? cleanFaq : f))
        : [...currentFaqs, cleanFaq];
    this.setLocal(STORAGE_KEYS.FAQS, updated);
    return cleanFaq;
  }

  async deleteFAQ(faqId: string): Promise<boolean> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('deleting an FAQ');

      const { error } = await supabase!.from('faqs').delete().eq('id', faqId);
      if (error) {
        throw this.formatSupabaseError('delete FAQ', error);
      }
      return true;
    }

    const currentFaqs = this.getLocal<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    this.setLocal(
      STORAGE_KEYS.FAQS,
      currentFaqs.filter((f) => f.id !== faqId)
    );
    return true;
  }

  async resetFAQs(): Promise<FAQItem[]> {
    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('resetting FAQs');

      const now = new Date().toISOString();
      const rows = INITIAL_FAQS.map((f) => ({ ...f, updated_at: now }));
      const { data, error } = await supabase!
        .from('faqs')
        .upsert(rows, { onConflict: 'id' })
        .select();

      if (error) {
        throw this.formatSupabaseError('reset FAQs', error);
      }
      return (data || INITIAL_FAQS) as FAQItem[];
    }
    this.setLocal(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    return INITIAL_FAQS;
  }

  // --- STORAGE / IMAGE UPLOADS ---
  async uploadProductImage(file: File, folder = 'uploads'): Promise<string> {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      throw new Error('Invalid file format. Please upload JPEG, PNG, WebP, GIF, or SVG images.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must be less than 5MB.');
    }

    if (this.isUsingLiveSupabase()) {
      await this.requireLiveAdminSession('uploading an image');

      const rawExt = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const safeFolder = folder.replace(/[^a-z0-9-_]/gi, '');
      const filePath = `${safeFolder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${rawExt}`;

      const { error: uploadError } = await supabase!.storage
        .from('product-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw this.formatSupabaseError('upload image to product-images bucket', uploadError);
      }

      const { data: urlData } = supabase!.storage
        .from('product-images')
        .getPublicUrl(filePath);

      if (!urlData?.publicUrl) {
        throw new Error('Image uploaded to Supabase Storage, but public URL could not be retrieved.');
      }

      return urlData.publicUrl;
    }

    // Local-only fallback when Supabase is NOT configured
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  }

  // --- ONE-CLICK SEED STARTER CATALOGUE INTO LIVE SUPABASE ---
  async seedInitialDataToSupabase(): Promise<{
    categories: number;
    products: number;
    projects: number;
    testimonials: number;
    faqs: number;
  }> {
    if (!this.isUsingLiveSupabase()) {
      throw new Error('Supabase is not configured in environment variables.');
    }
    await this.requireLiveAdminSession('seeding starter catalogue');

    const now = new Date().toISOString();

    const { error: catErr } = await supabase!
      .from('categories')
      .upsert(INITIAL_CATEGORIES.map((c) => ({ ...c, updated_at: now })), { onConflict: 'id' });
    if (catErr) throw this.formatSupabaseError('seed categories', catErr);

    const { error: prodErr } = await supabase!
      .from('products')
      .upsert(INITIAL_PRODUCTS.map((p) => ({ ...p, updated_at: now })), { onConflict: 'id' });
    if (prodErr) throw this.formatSupabaseError('seed products', prodErr);

    const { error: projErr } = await supabase!
      .from('recent_projects')
      .upsert(INITIAL_RECENT_PROJECTS.map((p) => ({ ...p, updated_at: now })), { onConflict: 'id' });
    if (projErr) throw this.formatSupabaseError('seed recent_projects', projErr);

    const { error: testErr } = await supabase!
      .from('testimonials')
      .upsert(INITIAL_TESTIMONIALS.map((t) => ({ ...t, updated_at: now })), { onConflict: 'id' });
    if (testErr) throw this.formatSupabaseError('seed testimonials', testErr);

    const { error: faqErr } = await supabase!
      .from('faqs')
      .upsert(INITIAL_FAQS.map((f) => ({ ...f, updated_at: now })), { onConflict: 'id' });
    if (faqErr) throw this.formatSupabaseError('seed faqs', faqErr);

    const { data: sessionData } = await supabase!.auth.getSession();
    const { error: setErr } = await supabase!
      .from('site_settings')
      .upsert(
        {
          id: 'general',
          key: 'general',
          value: INITIAL_SITE_SETTINGS,
          updated_at: now,
          updated_by: sessionData.session?.user?.id || null,
        },
        { onConflict: 'key' }
      );
    if (setErr) throw this.formatSupabaseError('seed site_settings', setErr);

    return {
      categories: INITIAL_CATEGORIES.length,
      products: INITIAL_PRODUCTS.length,
      projects: INITIAL_RECENT_PROJECTS.length,
      testimonials: INITIAL_TESTIMONIALS.length,
      faqs: INITIAL_FAQS.length,
    };
  }

  // --- LIVE SUPABASE DIAGNOSTICS ---
  async checkConnectionHealth(): Promise<SupabaseDiagnostics> {
    if (!this.isUsingLiveSupabase()) {
      return {
        configured: false,
        projectUrl: '',
        authenticatedEmail: null,
        isAdminRole: false,
        storageBucketOk: false,
        storageError: 'Supabase environment variables are not configured.',
        tables: [],
      };
    }

    const { data: sessionData } = await supabase!.auth.getSession();
    const user = sessionData.session?.user || null;
    let isAdminRole = false;

    if (user) {
      const { data: profile } = await supabase!
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      isAdminRole = profile?.role === 'admin';
    }

    const tableNames = [
      'categories',
      'products',
      'orders',
      'contact_enquiries',
      'site_settings',
      'recent_projects',
      'testimonials',
      'faqs',
      'profiles',
    ];

    const tables: TableHealthStatus[] = await Promise.all(
      tableNames.map(async (table) => {
        const { count, error } = await supabase!
          .from(table)
          .select('*', { count: 'exact', head: true });
        if (error) {
          return { table, ok: false, count: null, error: `${error.code || ''} ${error.message}`.trim() };
        }
        return { table, ok: true, count: count ?? 0 };
      })
    );

    const { error: storageErr } = await supabase!.storage
      .from('product-images')
      .list('', { limit: 1 });

    return {
      configured: true,
      projectUrl: supabaseProjectUrl,
      authenticatedEmail: user?.email || null,
      isAdminRole,
      storageBucketOk: !storageErr,
      storageError: storageErr?.message,
      tables,
    };
  }

  // --- AUTHENTICATION ---
  async loginAdmin(identifier: string, pass: string): Promise<AdminUser> {
    const trimmedEmail = identifier.trim().toLowerCase();

    if (!this.isUsingLiveSupabase()) {
      throw new Error(
        'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to sign in.'
      );
    }

    if (!trimmedEmail.includes('@')) {
      throw new Error('Please sign in using your full Supabase Auth email address.');
    }

    const { data, error } = await supabase!.auth.signInWithPassword({
      email: trimmedEmail,
      password: pass,
    });

    if (error || !data.user) {
      console.error('[Supabase Auth Error] signInWithPassword:', error);
      throw new Error(
        error?.message ||
          'Invalid email or password. Make sure this account exists in Supabase Dashboard → Authentication → Users.'
      );
    }

    // Verify the authenticated user has role = 'admin' in public.profiles
    const { data: profile, error: profileError } = await supabase!
      .from('profiles')
      .select('role, display_name')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) {
      await supabase!.auth.signOut();
      throw this.formatSupabaseError('verify admin profile role', profileError);
    }

    if (!profile || profile.role !== 'admin') {
      await supabase!.auth.signOut();
      throw new Error(
        `Signed into Supabase Auth as ${data.user.email}, but your profile role is '${profile?.role || 'not set'}' instead of 'admin'. Run the admin role UPDATE query in Supabase SQL Editor.`
      );
    }

    return {
      id: data.user.id,
      email: data.user.email || trimmedEmail,
      display_name: profile.display_name || data.user.user_metadata?.display_name || 'Administrator',
      role: 'admin',
    };
  }

  async restoreAdminSession(): Promise<AdminUser | null> {
    if (!this.isUsingLiveSupabase()) return null;

    const { data, error } = await supabase!.auth.getSession();
    if (error || !data.session?.user) {
      return null;
    }

    const user = data.session.user;
    const { data: profile, error: profileError } = await supabase!
      .from('profiles')
      .select('role, display_name')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      console.error('[Supabase Auth] Failed to verify admin profile:', profileError);
      return null;
    }

    if (!profile || profile.role !== 'admin') {
      return null;
    }

    return {
      id: user.id,
      email: user.email || '',
      display_name: profile.display_name || user.user_metadata?.display_name || 'Administrator',
      role: 'admin',
    };
  }

  async logoutAdmin(): Promise<void> {
    if (this.isUsingLiveSupabase()) {
      const { error } = await supabase!.auth.signOut();
      if (error) {
        console.error('[Supabase Auth Error] signOut:', error);
      }
    }
    // Remove any legacy local session key if present
    localStorage.removeItem('paraclete_admin_session_v1');
  }
}

export const dataService = new DataService();
