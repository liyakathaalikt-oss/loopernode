'use client';

import React, { useState } from 'react';
import { Calendar, ArrowUpRight } from 'lucide-react';
import { DiscoveryCallModal } from '@/components/ui/discovery-call-modal';
import { trackCtaClick } from '@/lib/analytics';

export function DiscoveryCallCard({
  bookingUrl = 'https://calendly.com/arjunds-loopernode/30min',
  bookingEmail = 'arjunds@loopernode.in',
}: {
  bookingUrl?: string;
  bookingEmail?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/25 rounded-2xl p-6 mb-8">
        <div className="flex items-start gap-3.5 mb-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-50 whitespace-nowrap">
              Book a 30-Min Discovery Call
            </h3>
            <p className="text-xs sm:text-sm font-medium text-indigo-300 mt-0.5">
              Arjun DS - Business Development &amp; Strategic Partnerships
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-300">
              Schedule a live call on Calendly to discuss your dataset requirements, timeline, and a free sample pilot.
            </p>
            {bookingEmail && (
              <p className="text-xs text-slate-400 mt-1.5">
                Hosted by{' '}
                <a
                  href={`mailto:${bookingEmail}`}
                  className="text-indigo-300 hover:text-indigo-200 underline-offset-2 hover:underline"
                >
                  {bookingEmail}
                </a>
              </p>
            )}
          </div>

          {bookingUrl ? (
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackCtaClick('Book 30-Min Call', 'contact_discovery_card', bookingUrl)
              }
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              Book on Calendly
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                trackCtaClick('Book 30-Min Call', 'contact_discovery_card', 'calendar_modal');
                setIsOpen(true);
              }}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              Open Calendar
            </button>
          )}
        </div>
      </div>

      <DiscoveryCallModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        bookingEmail={bookingEmail}
      />
    </>
  );
}
