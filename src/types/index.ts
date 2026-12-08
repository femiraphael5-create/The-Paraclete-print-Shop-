export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_path?: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductOption {
  label: string;
  value: string;
  priceModifier?: number;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price: number;
  price_unit: string; // e.g. "per square metre", "per 1,000 copies", "per 100 cards"
  price_label: string; // e.g. "Starting from"
  image_path: string;
  image_alt: string;
  gallery: string[];
  available_sizes: string[];
  available_materials: string[];
  finishing_options: string[];
  minimum_quantity: number;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  size?: string;
  material?: string;
  finishing?: string;
  unit_price: number;
  estimated_price?: number;
}

export interface Order {
  id: string;
  order_reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  state: string;
  city: string;
  delivery_address?: string;
  delivery_method: 'pickup' | 'delivery';
  items: OrderItem[];
  design_preference: 'ready_artwork' | 'needs_assistance' | 'needs_new_design';
  artwork_path?: string;
  preferred_completion_date?: string;
  additional_instructions?: string;
  status: 'pending' | 'contacted' | 'confirmed' | 'in_production' | 'completed' | 'cancelled';
  whatsapp_opened_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface ContactEnquiry {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  preferred_contact_method: 'whatsapp' | 'phone' | 'email';
  status: 'new' | 'contacted' | 'resolved';
  created_at: string;
  updated_at?: string;
}

export interface SiteSettings {
  business_name: string;
  phone_number: string;
  whatsapp_number: string;
  business_hours: string;
  physical_address: string;
  contact_email: string;
  social_links: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
  };
  hero_headline: string;
  hero_subheadline: string;
  trust_message: string;
  custom_logo_url?: string;
  custom_logo_alt?: string;
  hovering_frame_image_url?: string;
  hovering_frame_title?: string;
  hovering_frame_subtitle?: string;
  hovering_frame_plaque?: string;
  hovering_frame_badge?: string;
}

export interface RecentProject {
  id: string;
  title: string;
  category: string;
  client_name?: string;
  description: string;
  image_path: string;
  completion_date: string;
  specs?: string;
  sort_order: number;
  is_featured: boolean;
  created_at?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  organization: string;
  location: string;
  project: string;
  rating: number;
  content: string;
  image_url?: string; // Picture section for testimonial (client or finished print job photo)
  initials?: string;
  category: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  display_name: string;
  role: 'admin';
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'printing_times' | 'delivery' | 'artwork' | 'ordering' | 'general' | string;
  category_label?: string;
  sort_order: number;
  is_active: boolean;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
}

