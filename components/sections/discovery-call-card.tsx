'use client';

import React, { useState } from 'react';
import { Calendar, ArrowUpRight } from 'lucide-react';
import { PilotRequestModal } from '@/components/ui/pilot-request-modal';
import { trackCtaClick } from '@/lib/analytics';

export function DiscoveryCallCard({
  bookingUrl,
  bookingEmail = 'arjunds@loopernode.in',
}: {
  bookingUrl?: string;
  bookingEmail?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/25 rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0 mt-0.5">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-50">
                Book a 15-Min Discovery Call
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Discuss your dataset requirements, timeline, and a free sample pilot directly with our solutions team.
              </p>
              {!bookingUrl && bookingEmail && (
                <p className="text-xs text-slate-400 mt-1.5">
                  Booking requests go directly to{' '}
                  <a
                    href={`mailto:${bookingEmail}`}
                    className="text-indigo-300 hover:text-indigo-200 underline-offset-2 hover:underline"
                  >
                    {bookingEmail}
                  </a>
                </p>
              )}
            </div>
          </div>

          {bookingUrl ? (
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackCtaClick('Book 15-Min Call', 'contact_discovery_card', bookingUrl)
              }
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              Book Time Slot
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                trackCtaClick('Book 15-Min Call', 'contact_discovery_card', 'modal');
                setIsOpen(true);
              }}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              Schedule Call
            </button>
          )}
        </div>
      </div>

      <PilotRequestModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Schedule a 15-Min Discovery Call"
        subtitle="Share your preferred date, timezone & project scope—our team will send your calendar invite shortly."
        defaultService="AI Consultancy"
        defaultSource="Discovery Call Booking (/contact)"
        submitLabel="Request Call Invite"
        mode="contact"
      />
    </>
  );
}
