'use client';

import React, { useState } from 'react';
import { Hero } from '@/components/sections/hero';
import { trackCtaClick } from '@/lib/analytics';
import { PilotRequestModal } from '@/components/ui/pilot-request-modal';

export function ContactHeroWithModal() {
  const [modalMode, setModalMode] = useState<'contact' | 'pilot' | null>(null);

  return (
    <>
      <Hero
        headline="Get in Touch"
        highlightedText=""
        description="Ready to scale your AI initiatives with high-quality training data? Start a conversation with our global team of experts today."
        primaryCTA={{
          label: 'Message Us',
          onClick: () => {
            trackCtaClick('Message Us', 'contact_hero', 'modal');
            setModalMode('contact');
          },
        }}
        secondaryCTA={{
          label: 'Request Free Sample Pilot',
          onClick: () => {
            trackCtaClick('Request Free Sample Pilot', 'contact_hero', 'modal');
            setModalMode('pilot');
          },
        }}
      />

      <PilotRequestModal
        isOpen={modalMode !== null}
        onClose={() => setModalMode(null)}
        title={
          modalMode === 'pilot'
            ? 'Request a Free 100-Sample Pilot'
            : 'Send us a message'
        }
        subtitle={
          modalMode === 'pilot'
            ? 'Test our annotation accuracy on your own dataset with a complimentary sample batch.'
            : 'Share your requirements and our team will reply within 24 hours.'
        }
        defaultService={
          modalMode === 'pilot' ? 'Free Pilot / Sample Dataset' : ''
        }
        defaultSource={
          modalMode === 'pilot' ? 'Contact Hero Pilot Modal' : 'Contact Hero Modal'
        }
        submitLabel={modalMode === 'pilot' ? 'Request Free Pilot' : 'Send Message'}
        mode={modalMode === 'pilot' ? 'pilot' : 'contact'}
      />
    </>
  );
}
