import React from 'react';
import { FileText } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <div className="space-y-2 border-b border-neutral-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#D71920] font-bold">
          <FileText className="w-4 h-4" />
          <span>Terms of Business</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-[#151515] font-heading">
          Terms and Conditions
        </h1>
        <p className="text-xs text-neutral-500">
          Last updated: October 2026 · The Paraclete Print Shop
        </p>
      </div>

      <div className="prose prose-neutral text-xs sm:text-sm text-neutral-700 space-y-6 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            1. Scope of Services & Starting Prices
          </h2>
          <p>
            Prices displayed on the website are baseline starting estimates in Nigerian Naira (₦). Final prices are determined by actual dimensions, paper grammage, finishing options, quantity tiers, and artwork readiness. No order is binding until a final invoice and specification sheet is confirmed with the customer on WhatsApp or official communication.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            2. Customer-Supplied Artwork & Proof Approvals
          </h2>
          <p>
            Clients supplying their own design files are responsible for submitting print-ready artwork (recommended CMYK color mode, minimum 300 DPI resolution, and appropriate 3mm bleed margins).
          </p>
          <p>
            Before printing commences, a digital mock-up or proof will be sent to the client via WhatsApp or email for final approval. Once approved in writing, The Paraclete Print Shop is not liable for typographical errors, misspelled names, wrong contact details, or omissions already present in the approved proof.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            3. Payment Terms
          </h2>
          <p>
            Because customized print products cannot be resold, an agreed deposit (typically 70% to 100% depending on the project scope and material costs) is required before production commences. Outstanding balances must be settled prior to dispatch or upon pickup.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            4. Production Timelines & Turnaround
          </h2>
          <p>
            Standard turnaround times vary from 24 to 72 hours for flyers, business cards, and flex banners, and 3 to 7 business days for hardcover programs, custom picture frames, and bulk packaging orders. While we endeavor to meet all target dates, timelines may occasionally be influenced by public power outages, fuel availability, or courier logistics.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            5. Delivery, Pickup & Inspection
          </h2>
          <p>
            Customers may opt for pickup or delivery via third-party logistics partners across Nigeria. Shipping costs are paid by the customer unless otherwise agreed in writing. Customers are advised to inspect items upon receipt and report any discrepancies within 48 hours.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-neutral-900 font-heading">
            6. Reprints & Defective Jobs
          </h2>
          <p>
            In the rare event of a clear manufacturing defect caused by our workshop (such as machine banding, smudges, or wrong cuts deviating from the approved proof), we will reprint the defective portion at no additional cost upon return and inspection of the affected items.
          </p>
        </section>
      </div>
    </div>
  );
};
