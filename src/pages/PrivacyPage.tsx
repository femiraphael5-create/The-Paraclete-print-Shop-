import React from 'react';
import { Shield } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <div className="space-y-2 border-b border-neutral-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#D71920] font-bold">
          <Shield className="w-4 h-4" />
          <span>Legal & Privacy</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-[#151515] font-heading">
          Privacy Policy
        </h1>
        <p className="text-xs text-neutral-500">
          Last updated: October 2026 · The Paraclete Print Shop
        </p>
      </div>

      <div className="prose prose-neutral text-xs sm:text-sm text-neutral-700 space-y-6 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            1. Introduction
          </h2>
          <p>
            The Paraclete Print Shop (“we”, “us”, or “our”) respects the privacy of our clients, customers, and website visitors. This Privacy Policy describes how we collect, use, and safeguard personal information submitted through our website and associated ordering channels.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            2. Information We Collect
          </h2>
          <p>When you place an order, request a quotation, or submit an enquiry, we may collect:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Customer Contact Details:</strong> Full name, WhatsApp phone number, and optional email address.</li>
            <li><strong>Delivery Information:</strong> State, city/town, and physical delivery address when courier or doorstep delivery is requested.</li>
            <li><strong>Print Specifications & Artwork:</strong> Quantities, sizes, paper preferences, design requirements, and customer-uploaded graphics or artwork files.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            3. WhatsApp Integration Disclosure
          </h2>
          <p>
            When you complete an order form or click to contact us via WhatsApp, your selected product specifications, quantity, name, and delivery preferences are safely encoded and transmitted into WhatsApp Messenger to open a conversation directly with our business line (<strong>09027771959</strong>). Your interaction on WhatsApp is also governed by WhatsApp’s own privacy policies and terms of service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            4. How We Use Your Information
          </h2>
          <p>We use your submitted details exclusively to:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Prepare accurate commercial quotations and invoices.</li>
            <li>Verify print dimensions, resolution, and design proofs with you before production.</li>
            <li>Coordinate shipping, dispatch, or local pickup.</li>
            <li>Respond to customer service requests and provide post-production support.</li>
          </ul>
          <p>We do not sell, rent, or trade customer contact details with third-party marketing companies.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            5. Data Storage & Retention
          </h2>
          <p>
            Order references and customer contact information are stored securely on our database to facilitate order tracking and reprint requests. Customer-supplied artwork files are retained only as long as necessary to complete and confirm production.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            6. Contact for Privacy Inquiries
          </h2>
          <p>
            If you have questions regarding this Privacy Policy or wish to request the modification or deletion of your records, please contact us at <strong>09027771959</strong> or via WhatsApp.
          </p>
        </section>
      </div>
    </div>
  );
};
