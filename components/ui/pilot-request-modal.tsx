'use client';

import React from 'react';
import { Modal } from '@/components/ui/modal';
import { ContactForm } from '@/components/sections/contact-form';

interface PilotRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  defaultService?: string;
  defaultSource?: string;
  submitLabel?: string;
  mode?: 'contact' | 'pilot';
}

export function PilotRequestModal({
  isOpen,
  onClose,
  title = 'Request a Free 100-Sample Pilot',
  subtitle = 'Share your data requirements and receive a sample batch or custom scope estimate within 24 hours.',
  defaultService = 'Free Pilot / Sample Dataset',
  defaultSource = 'Free Pilot Modal',
  submitLabel = 'Request Free Pilot',
  mode = 'pilot',
}: PilotRequestModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="bg-[#0B0B1E] border border-white/10 rounded-3xl p-4 md:p-6">
        <div className="px-2 md:px-4 mb-4">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-400 mt-1.5">{subtitle}</p>
          )}
        </div>
        <ContactForm
          key={`${mode}-${defaultService}`}
          onSuccess={onClose}
          defaultService={defaultService}
          defaultSource={defaultSource}
          submitLabel={submitLabel}
          mode={mode}
          className="w-full max-w-full backdrop-blur-none bg-transparent border-none p-2 md:p-4 shadow-none"
        />
      </div>
    </Modal>
  );
}
