import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle, 
  MessageCircle, 
  ArrowRight, 
  Upload, 
  AlertCircle, 
  Clock, 
  MapPin, 
  Layers 
} from 'lucide-react';
import { Product, Order } from '../types';
import { dataService } from '../services/dataService';

interface OrderModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
];

export const OrderModal: React.FC<OrderModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [state, setState] = useState('Lagos');
  const [city, setCity] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [selectedFinishing, setSelectedFinishing] = useState('');
  const [designPreference, setDesignPreference] = useState<'ready_artwork' | 'needs_assistance' | 'needs_new_design'>('ready_artwork');
  const [preferredDate, setPreferredDate] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [artworkFile, setArtworkFile] = useState<File | null>(null);

  // Status & UI State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  // Sync defaults when product changes
  useEffect(() => {
    if (product) {
      setQuantity(product.minimum_quantity || 1);
      setSelectedSize(product.available_sizes[0] || 'Standard');
      setSelectedMaterial(product.available_materials[0] || 'Standard');
      setSelectedFinishing(product.finishing_options[0] || 'Standard Finish');
      setErrors({});
      setSubmittedOrder(null);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!customerName.trim()) {
      newErrors.customerName = 'Please enter your full name.';
    }

    // Phone validation for Nigerian numbers (e.g. 080..., 090..., 070..., 081..., +234...)
    const cleanPhone = customerPhone.replace(/\s+/g, '');
    if (!cleanPhone) {
      newErrors.customerPhone = 'WhatsApp phone number is required.';
    } else if (!/^(\+?234|0)[789][01]\d{8}$/.test(cleanPhone)) {
      newErrors.customerPhone = 'Enter a valid Nigerian phone number (e.g., 09027771959).';
    }

    if (!state) {
      newErrors.state = 'Please select your state.';
    }

    if (!city.trim()) {
      newErrors.city = 'Please enter your city or town.';
    }

    if (deliveryMethod === 'delivery' && !deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'Delivery address is required for doorstep delivery.';
    }

    if (!quantity || quantity < (product.minimum_quantity || 1)) {
      newErrors.quantity = `Minimum order quantity is ${product.minimum_quantity || 1}.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleArtworkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 20 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, artwork: 'File must be under 20MB.' }));
        return;
      }
      setArtworkFile(file);
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.artwork;
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // 1. Record order in database
      const orderPayload: Omit<Order, 'id' | 'order_reference' | 'created_at'> = {
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim() || undefined,
        state,
        city: city.trim(),
        delivery_address: deliveryMethod === 'delivery' ? deliveryAddress.trim() : undefined,
        delivery_method: deliveryMethod,
        items: [
          {
            product_id: product.id,
            product_name: product.name,
            quantity: Number(quantity),
            size: selectedSize,
            material: selectedMaterial,
            finishing: selectedFinishing,
            unit_price: product.price,
          },
        ],
        design_preference: designPreference,
        artwork_path: artworkFile ? artworkFile.name : undefined,
        preferred_completion_date: preferredDate || undefined,
        additional_instructions: additionalInstructions.trim() || undefined,
        status: 'pending',
        whatsapp_opened_at: new Date().toISOString(),
      };

      const recordedOrder = await dataService.createOrder(orderPayload);
      setSubmittedOrder(recordedOrder);

      // 2. Format WhatsApp message
      const designPrefLabel = 
        designPreference === 'ready_artwork' 
          ? 'I have ready-to-print artwork' 
          : designPreference === 'needs_assistance' 
          ? 'I have content, need design adjustments' 
          : 'I need a brand new custom design';

      const whatsappText = `NEW PRINT ORDER — THE PARACLETE PRINT SHOP
Order Reference: ${recordedOrder.order_reference}
Customer Name: ${customerName.trim()}
WhatsApp Number: ${customerPhone.trim()}
Location: ${city.trim()}, ${state} State
Delivery Method: ${deliveryMethod === 'delivery' ? `Delivery to: ${deliveryAddress.trim()}` : 'Self Pickup'}

Product: ${product.name}
Quantity: ${quantity}
Size: ${selectedSize || 'Standard'}
Material: ${selectedMaterial || 'Standard'}
Finishing: ${selectedFinishing || 'Standard'}
Design Preference: ${designPrefLabel}
${preferredDate ? `Preferred Completion Date: ${preferredDate}` : ''}
${additionalInstructions.trim() ? `Additional Instructions: ${additionalInstructions.trim()}` : ''}

Please confirm the final quotation, availability, payment arrangements, and production timeline.`;

      const businessWhatsAppNumber = '2349027771959';
      const encodedMessage = encodeURIComponent(whatsappText);
      const whatsappUrl = `https://wa.me/${businessWhatsAppNumber}?text=${encodedMessage}`;

      // Open WhatsApp in a new tab/window safely
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      console.error('Order submission error:', err);
      setErrors({ form: err?.message || 'Failed to submit order. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-neutral-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/50">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-neutral-900 font-heading">
              Order Printing Specifications
            </h3>
            <p className="text-xs text-neutral-500">
              {product.name} · <span className="text-[#D71920] font-semibold">from ₦{product.price.toLocaleString()}</span> ({product.price_unit})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {submittedOrder ? (
            /* Order Success State */
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#138A43] flex items-center justify-center mx-auto border-2 border-emerald-200">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xl font-black text-neutral-900 font-heading">
                  Order Successfully Initiated!
                </h4>
                <p className="text-xs text-neutral-600 max-w-md mx-auto">
                  Your order has been recorded with reference number:
                </p>
                <div className="inline-block px-4 py-2 bg-neutral-100 border border-neutral-300 rounded-lg text-sm font-mono font-bold text-neutral-900 my-2">
                  {submittedOrder.order_reference}
                </div>
              </div>

              <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-xl text-left text-xs text-emerald-900 space-y-2">
                <p className="font-semibold flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-[#138A43]" />
                  WhatsApp Conversation Opened
                </p>
                <p className="text-emerald-800 leading-relaxed">
                  We have forwarded your specifications to our WhatsApp desk. Our print team will review your quantities, verify artwork requirements, and provide your final confirmed invoice and production schedule.
                </p>
                <p className="text-[11px] text-emerald-700 italic">
                  Note: Final pricing and production timelines are confirmed on WhatsApp upon artwork verification.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-center">
                <a
                  href={`https://wa.me/2349027771959?text=${encodeURIComponent(
                    `Hello The Paraclete Print Shop, I submitted order ${submittedOrder.order_reference} for ${product.name}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Reopen WhatsApp Chat</span>
                </a>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* Order Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {errors.form && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errors.form}</span>
                </div>
              )}

              {/* SECTION 1: Product Specifications */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
                  <Layers className="w-4 h-4 text-[#D71920]" />
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-neutral-700">
                    1. Print Specifications
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Quantity */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={product.minimum_quantity || 1}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent font-mono"
                      required
                    />
                    <p className="text-[11px] text-neutral-500 mt-1">
                      Min. quantity: {product.minimum_quantity || 1} {product.price_unit}
                    </p>
                    {errors.quantity && <p className="text-[11px] text-red-500 mt-0.5">{errors.quantity}</p>}
                  </div>

                  {/* Size Options */}
                  {product.available_sizes?.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        Preferred Dimensions / Size
                      </label>
                      <select
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent bg-white"
                      >
                        {product.available_sizes.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Material / Paper */}
                  {product.available_materials?.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        Material / Paper Grade
                      </label>
                      <select
                        value={selectedMaterial}
                        onChange={(e) => setSelectedMaterial(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent bg-white"
                      >
                        {product.available_materials.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Finishing */}
                  {product.finishing_options?.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">
                        Finishing Option
                      </label>
                      <select
                        value={selectedFinishing}
                        onChange={(e) => setSelectedFinishing(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent bg-white"
                      >
                        {product.finishing_options.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Design Preference */}
                <div className="pt-2">
                  <label className="block text-xs font-medium text-neutral-700 mb-2">
                    Design & Artwork Preference <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    {[
                      { id: 'ready_artwork', label: 'I have a ready design' },
                      { id: 'needs_assistance', label: 'I need design assistance' },
                      { id: 'needs_new_design', label: 'I need a new design' },
                    ].map((pref) => (
                      <button
                        key={pref.id}
                        type="button"
                        onClick={() => setDesignPreference(pref.id as any)}
                        className={`p-2.5 rounded-lg border text-left transition-all ${
                          designPreference === pref.id
                            ? 'border-[#D71920] bg-red-50 text-[#D71920] font-semibold'
                            : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {pref.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Upload Artwork (Optional) */}
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Upload Sample Artwork / Logo (Optional, PDF, PNG, JPG max 20MB)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border border-neutral-300 rounded-lg text-xs font-medium text-neutral-700 hover:bg-neutral-50 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-neutral-500" />
                      <span>{artworkFile ? artworkFile.name : 'Choose File'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        onChange={handleArtworkChange}
                        className="hidden"
                      />
                    </label>
                    {artworkFile && (
                      <button
                        type="button"
                        onClick={() => setArtworkFile(null)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {errors.artwork && <p className="text-[11px] text-red-500 mt-1">{errors.artwork}</p>}
                </div>
              </div>

              {/* SECTION 2: Customer Contact & Location */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
                  <MapPin className="w-4 h-4 text-[#D71920]" />
                  <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-neutral-700">
                    2. Customer Contact & Delivery Details
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Babatunde Adebayo"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
                      required
                    />
                    {errors.customerName && <p className="text-[11px] text-red-500 mt-0.5">{errors.customerName}</p>}
                  </div>

                  {/* WhatsApp Phone */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      WhatsApp Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 09027771959 or 08031234567"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent font-mono"
                      required
                    />
                    {errors.customerPhone && <p className="text-[11px] text-red-500 mt-0.5">{errors.customerPhone}</p>}
                  </div>

                  {/* Email (Optional) */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. yourname@gmail.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
                    />
                  </div>

                  {/* Delivery Method */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Delivery Method <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('delivery')}
                        className={`flex-1 py-2 text-xs font-medium rounded-lg border text-center transition-colors ${
                          deliveryMethod === 'delivery'
                            ? 'bg-[#151515] text-white border-[#151515]'
                            : 'bg-white text-neutral-700 border-neutral-300'
                        }`}
                      >
                        Doorstep Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('pickup')}
                        className={`flex-1 py-2 text-xs font-medium rounded-lg border text-center transition-colors ${
                          deliveryMethod === 'pickup'
                            ? 'bg-[#151515] text-white border-[#151515]'
                            : 'bg-white text-neutral-700 border-neutral-300'
                        }`}
                      >
                        Self Pickup
                      </button>
                    </div>
                  </div>

                  {/* State */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      State in Nigeria <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent bg-white"
                      required
                    >
                      {NIGERIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      City / Town <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ikeja, Lekki, Ibadan, Abuja"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
                      required
                    />
                    {errors.city && <p className="text-[11px] text-red-500 mt-0.5">{errors.city}</p>}
                  </div>
                </div>

                {/* Delivery Address (if Delivery) */}
                {deliveryMethod === 'delivery' && (
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Full Delivery Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Street number, building, landmark, area"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
                      required
                    />
                    {errors.deliveryAddress && <p className="text-[11px] text-red-500 mt-0.5">{errors.deliveryAddress}</p>}
                  </div>
                )}

                {/* Preferred Date & Instructions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Preferred Completion Date (Optional)</span>
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Additional Instructions / Color Codes (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Special packaging, metallic accents, etc."
                      value={additionalInstructions}
                      onChange={(e) => setAdditionalInstructions(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Notice & Disclaimer */}
              <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-[11px] text-neutral-600 space-y-1">
                <p className="font-semibold text-neutral-800">
                  How WhatsApp Ordering Works:
                </p>
                <p>
                  When you submit, your order details are logged with a unique reference number and automatically formatted into WhatsApp for immediate review with our print production desk (09027771959).
                </p>
              </div>

              {/* Submit Buttons */}
              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-6 text-xs font-semibold text-white bg-[#138A43] hover:bg-[#0f6e35] disabled:opacity-50 rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{isSubmitting ? 'Recording Order...' : 'Submit & Chat on WhatsApp'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
