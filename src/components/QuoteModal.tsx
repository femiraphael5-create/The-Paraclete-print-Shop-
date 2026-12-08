import React, { useState } from 'react';
import { X, MessageCircle, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { dataService } from '../services/dataService';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefillTitle?: string;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ isOpen, onClose, prefillTitle = '' }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [projectDescription, setProjectDescription] = useState(
    prefillTitle ? `Hello, I would like to request a quotation for: ${prefillTitle}. Specifications: ` : ''
  );
  const [preferredMethod, setPreferredMethod] = useState<'whatsapp' | 'phone'>('whatsapp');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  // Sync prefillTitle when it opens
  React.useEffect(() => {
    if (prefillTitle && isOpen) {
      setProjectDescription(`Hello, I would like to request a quotation for: ${prefillTitle}. Specifications: `);
    }
  }, [prefillTitle, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !projectDescription.trim()) {
      setError('Please fill in your name, phone number, and project details.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await dataService.createContactEnquiry({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        subject: 'Custom Quotation Request',
        message: projectDescription.trim(),
        preferred_contact_method: preferredMethod,
        status: 'new',
      });

      setIsSuccess(true);

      if (preferredMethod === 'whatsapp') {
        const message = `QUOTATION REQUEST — THE PARACLETE PRINT SHOP
Name: ${fullName.trim()}
Phone: ${phone.trim()}
Email: ${email.trim() || 'N/A'}

Project Details:
${projectDescription.trim()}

Please provide an estimated quotation and production lead time.`;

        const whatsappUrl = `https://wa.me/2349027771959?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit quote request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
          <div>
            <h3 className="text-lg font-bold text-neutral-900 font-heading">
              Request a Custom Print Quotation
            </h3>
            <p className="text-xs text-neutral-500">
              Bulk orders, custom dimensions, corporate branding & special finishes
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-50 text-[#138A43] rounded-full flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-neutral-900">Enquiry Received!</h4>
              <p className="text-xs text-neutral-600 mt-1 max-w-xs mx-auto">
                Thank you! Our print team has received your enquiry and will respond via {preferredMethod === 'whatsapp' ? 'WhatsApp' : 'Phone'} shortly.
              </p>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-[#151515] rounded-lg hover:bg-neutral-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {error && (
              <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Your Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Samuel Okafor"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Phone / WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="09027771959"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="client@organization.ng"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Print Project Details & Quantities <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Tell us about the items you need (e.g. 5,000 brochures, 10 roll-up banners, special paper type, timeline)"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1">
                Preferred Response Channel
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPreferredMethod('whatsapp')}
                  className={`p-2 rounded-lg border text-center transition-colors ${
                    preferredMethod === 'whatsapp'
                      ? 'border-[#138A43] bg-emerald-50 text-[#138A43] font-semibold'
                      : 'border-neutral-200 text-neutral-600'
                  }`}
                >
                  WhatsApp Message
                </button>
                <button
                  type="button"
                  onClick={() => setPreferredMethod('phone')}
                  className={`p-2 rounded-lg border text-center transition-colors ${
                    preferredMethod === 'phone'
                      ? 'border-[#151515] bg-neutral-100 text-neutral-900 font-semibold'
                      : 'border-neutral-200 text-neutral-600'
                  }`}
                >
                  Direct Phone Call
                </button>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg shadow-sm flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Sending Request...' : 'Send Quote Request'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
