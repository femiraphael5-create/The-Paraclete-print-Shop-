import React, { useState } from 'react';
import { 
  Phone, 
  MessageCircle, 
  Mail, 
  Clock, 
  MapPin, 
  Send, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';
import { SiteSettings } from '../types';
import { dataService } from '../services/dataService';

interface ContactPageProps {
  settings: SiteSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Print Product Enquiry');
  const [message, setMessage] = useState('');
  const [preferredMethod, setPreferredMethod] = useState<'whatsapp' | 'phone' | 'email'>('whatsapp');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !message.trim()) {
      setErrorMessage('Please fill in your name, phone number, and message.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await dataService.createContactEnquiry({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        subject: subject.trim(),
        message: message.trim(),
        preferred_contact_method: preferredMethod,
        status: 'new',
      });

      setIsSuccess(true);

      if (preferredMethod === 'whatsapp') {
        const prefilled = `ENQUIRY — THE PARACLETE PRINT SHOP
Name: ${fullName.trim()}
Phone: ${phone.trim()}
Email: ${email.trim() || 'N/A'}
Subject: ${subject.trim()}

Message:
${message.trim()}`;

        const waDigits = (settings.whatsapp_number || '2349027771959').replace(/\D/g, '');
        const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(prefilled)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Page Heading */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-mono uppercase tracking-widest text-[#D71920] font-bold">
          Get in Touch
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#151515] font-heading">
          Let's Talk About Your Printing Needs
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          Have a printing project in mind? Contact The Paraclete Print Shop for product enquiries, custom orders, bulk printing, and quotations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Contact Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200 space-y-6">
            <h3 className="text-base font-bold text-neutral-900 font-heading">
              Contact Channels
            </h3>

            <div className="space-y-4 text-xs">
              {/* Phone */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-red-100 text-[#D71920] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">Direct Telephone Line</p>
                  <a href={`tel:${settings.phone_number}`} className="text-neutral-600 hover:text-[#D71920] font-mono">
                    {settings.phone_number}
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#138A43] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">WhatsApp Print Desk</p>
                  <a 
                    href={`https://wa.me/${(settings.whatsapp_number || '2349027771959').replace(/\D/g, '')}?text=${encodeURIComponent('Hello The Paraclete Print Shop, I would like to make an enquiry.')}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-neutral-600 hover:text-[#138A43] font-mono"
                  >
                    {settings.phone_number} (Click to Chat)
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-neutral-200 text-neutral-700 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">Business Availability</p>
                  <p className="text-neutral-600">{settings.business_hours}</p>
                </div>
              </div>

              {/* Address Note */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-neutral-200 text-neutral-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">Workshop & Collection Point</p>
                  <p className="text-neutral-600">{settings.physical_address}</p>
                </div>
              </div>
            </div>

            {/* WhatsApp Quick CTA */}
            <div className="pt-2">
              <a
                href={`https://wa.me/${(settings.whatsapp_number || '2349027771959').replace(/\D/g, '')}?text=${encodeURIComponent('Hello The Paraclete Print Shop, I need printing assistance.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-[#138A43] hover:bg-[#0f6e35] rounded-xl transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Chat Instantly on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form Column */}
        <div className="lg:col-span-7">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200 shadow-sm">
            {isSuccess ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#138A43] flex items-center justify-center mx-auto border border-emerald-200">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 font-heading">
                  Thank You for Reaching Out!
                </h3>
                <p className="text-xs text-neutral-600 max-w-md mx-auto">
                  Your enquiry has been logged successfully. Our team will review your project requirements and follow up with you shortly via {preferredMethod === 'whatsapp' ? 'WhatsApp' : 'Phone'}.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setIsSuccess(false);
                      setMessage('');
                    }}
                    className="px-5 py-2 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-base font-bold text-neutral-900 font-heading border-b border-neutral-100 pb-2">
                  Send an Enquiry or Quotation Request
                </h3>

                {errorMessage && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Adeola Williams"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 09027771959"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920] font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="your.email@example.ng"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Your Message / Print Specifications <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about your printing requirements (quantities, sizes, materials, delivery timeline)..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D71920]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Preferred Contact Method
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {(['whatsapp', 'phone', 'email'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPreferredMethod(method)}
                        className={`p-2 rounded-lg border text-center capitalize transition-colors ${
                          preferredMethod === method
                            ? 'border-[#D71920] bg-red-50 text-[#D71920] font-semibold'
                            : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-6 text-xs font-semibold text-white bg-[#D71920] hover:bg-[#b8141a] rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending Enquiry...' : 'Submit Enquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
