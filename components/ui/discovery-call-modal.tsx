'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  ChevronLeft,
  ChevronRight,
  Globe,
  CheckCircle2,
  Download,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { trackLeadConversion } from '@/lib/analytics';
import { cn } from '@/lib/utils';

interface DiscoveryCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingEmail?: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const PRESET_TIMEZONES = [
  { label: 'India (IST)', value: 'Asia/Kolkata' },
  { label: 'US Eastern (ET)', value: 'America/New_York' },
  { label: 'US Pacific (PT)', value: 'America/Los_Angeles' },
  { label: 'UK (GMT / BST)', value: 'Europe/London' },
  { label: 'Central Europe (CET)', value: 'Europe/Berlin' },
  { label: 'Singapore (SGT)', value: 'Asia/Singapore' },
];

const SERVICES = [
  'Data Labeling',
  'Data Collection',
  'Data Processing',
  'OTS & Custom Egocentric Video',
  'Free Pilot / Sample Dataset',
  'AI Consultancy',
];

function getTimeZoneOffsetMs(dateUtc: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(dateUtc);

  const lookup: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      lookup[part.type] = Number(part.value);
    }
  }

  const hour = lookup.hour === 24 ? 0 : lookup.hour;
  const asUtc = Date.UTC(
    lookup.year,
    lookup.month - 1,
    lookup.day,
    hour,
    lookup.minute,
    lookup.second
  );
  return asUtc - dateUtc.getTime();
}

function zonedDateTimeToUtc(
  year: number,
  monthZeroBased: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string
): Date {
  const approxUtc = new Date(Date.UTC(year, monthZeroBased, day, hour, minute, 0));
  const offset = getTimeZoneOffsetMs(approxUtc, timeZone);
  return new Date(approxUtc.getTime() - offset);
}

function formatIcsDateUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function buildClientSideIcs(params: {
  startIso: string;
  name: string;
  email: string;
  service: string;
  bookingEmail: string;
}): string {
  const start = new Date(params.startIso);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const uid = `loopernode-${start.getTime()}@loopernode.in`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Loopernode//Discovery Call//EN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsDateUtc(new Date())}`,
    `DTSTART:${formatIcsDateUtc(start)}`,
    `DTEND:${formatIcsDateUtc(end)}`,
    `SUMMARY:Loopernode 30-Min Discovery Call (${params.service})`,
    `DESCRIPTION:30-minute discovery call with Loopernode (${params.bookingEmail}).`,
    `ORGANIZER;CN=Arjun (Loopernode):mailto:${params.bookingEmail}`,
    `ATTENDEE;CN=${params.name}:mailto:${params.email}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function getDefaultBusinessDate(): Date {
  const candidate = new Date();
  candidate.setHours(0, 0, 0, 0);
  candidate.setDate(candidate.getDate() + 1);
  while (candidate.getDay() === 0 || candidate.getDay() === 6) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

export function DiscoveryCallModal({
  isOpen,
  onClose,
  bookingEmail = 'arjunds@loopernode.in',
}: DiscoveryCallModalProps) {
  const browserTimezone = useMemo(() => {
    if (typeof Intl === 'undefined') return 'Asia/Kolkata';
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  }, []);

  const timezoneOptions = useMemo(() => {
    const exists = PRESET_TIMEZONES.some((tz) => tz.value === browserTimezone);
    return exists
      ? PRESET_TIMEZONES
      : [{ label: `Local (${browserTimezone})`, value: browserTimezone }, ...PRESET_TIMEZONES];
  }, [browserTimezone]);

  const initialDate = useMemo(() => getDefaultBusinessDate(), []);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [timeZone, setTimeZone] = useState<string>(browserTimezone);
  const [selectedSlotIso, setSelectedSlotIso] = useState<string | null>(null);
  const [step, setStep] = useState<'calendar' | 'details' | 'booked'>('calendar');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState('Data Labeling');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const todayMidnight = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const maxDate = useMemo(() => {
    const d = new Date(todayMidnight);
    d.setDate(d.getDate() + 60);
    return d;
  }, [todayMidnight]);

  const monthDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstDayIndex; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [viewMonth]);

  const timeSlots = useMemo(() => {
    const slots: Array<{ iso: string; label: string }> = [];
    const y = selectedDate.getFullYear();
    const m = selectedDate.getMonth();
    const d = selectedDate.getDate();
    const minFutureMs = Date.now() + 30 * 60 * 1000;

    for (let hour = 9; hour <= 19; hour++) {
      for (const minute of [0, 30]) {
        if (hour === 19 && minute === 30) continue;
        const slotUtc = zonedDateTimeToUtc(y, m, d, hour, minute, timeZone);
        if (slotUtc.getTime() <= minFutureMs) continue;

        const label = new Intl.DateTimeFormat('en-US', {
          timeZone,
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(slotUtc);

        slots.push({ iso: slotUtc.toISOString(), label });
      }
    }
    return slots;
  }, [selectedDate, timeZone]);

  const formattedSelectedSlot = useMemo(() => {
    if (!selectedSlotIso) return '';
    const dt = new Date(selectedSlotIso);
    const datePart = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(dt);
    const timePart = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(dt);
    return `${datePart} at ${timePart} (${timeZone})`;
  }, [selectedSlotIso, timeZone]);

  const handleClose = () => {
    onClose();
    if (step === 'booked') {
      setTimeout(() => {
        setStep('calendar');
        setSelectedSlotIso(null);
        setName('');
        setEmail('');
        setCompany('');
        setNotes('');
        setError(null);
      }, 300);
    }
  };

  const handleDownloadIcs = () => {
    if (!selectedSlotIso) return;
    const ics = buildClientSideIcs({
      startIso: selectedSlotIso,
      name: name || 'Guest',
      email: email || bookingEmail,
      service,
      bookingEmail,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'loopernode-discovery-call.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlotIso) return;

    setIsSubmitting(true);
    setError(null);

    const trimmedNotes = notes.trim();
    const projectDesc = trimmedNotes
      ? `Requested 15-Min Discovery Call: ${formattedSelectedSlot}\n\nNotes: ${trimmedNotes}`
      : `Requested 15-Min Discovery Call for ${service} on ${formattedSelectedSlot}.`;

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          serviceRequired: service,
          timeline: `Call: ${formattedSelectedSlot}`,
          projectDesc,
          source: 'Discovery Call Booking (/contact)',
          preferredSlotIso: selectedSlotIso,
          bookingTimezone: timeZone,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not confirm your booking. Please try again.');
      }

      trackLeadConversion({
        service,
        source: 'Discovery Call Calendar',
        mode: 'contact',
      });

      setStep('booked');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to schedule call. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const canGoPrevMonth =
    viewMonth.getFullYear() > todayMidnight.getFullYear() ||
    viewMonth.getMonth() > todayMidnight.getMonth();

  const canGoNextMonth =
    viewMonth.getFullYear() < maxDate.getFullYear() ||
    (viewMonth.getFullYear() === maxDate.getFullYear() &&
      viewMonth.getMonth() < maxDate.getMonth());

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="bg-[#0B0B1E] border border-white/10 rounded-3xl p-6 md:p-8 text-slate-200">
        {step === 'booked' ? (
          <div className="py-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Discovery Call Requested!</h2>
              <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto">
                Your 30-minute call request for{' '}
                <span className="text-white font-semibold">{formattedSelectedSlot}</span>{' '}
                has been sent to <span className="text-indigo-300">{bookingEmail}</span>, and a calendar invite has been emailed to <span className="text-white">{email}</span>.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
              >
                <Download className="w-4 h-4" />
                Add to Calendar (.ics)
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-sm font-medium transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : step === 'calendar' ? (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-1.5">
                <CalendarIcon className="w-4 h-4" />
                30-Min Discovery Call
              </div>
              <h2 className="text-2xl font-bold text-white">Select a Date &amp; Time</h2>
              <p className="text-sm text-slate-400 mt-1">
                Pick a weekday and time slot to meet with our AI data solutions team.
              </p>
            </div>

            {/* Timezone Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>Time Zone</span>
              </div>
              <select
                value={timeZone}
                onChange={(e) => {
                  setTimeZone(e.target.value);
                  setSelectedSlotIso(null);
                }}
                className="bg-[#111128] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Calendar Grid */}
              <div className="md:col-span-7 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <button
                    type="button"
                    disabled={!canGoPrevMonth}
                    onClick={() =>
                      setViewMonth(
                        (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                      )
                    }
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-slate-300 transition-colors"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold text-white">
                    {new Intl.DateTimeFormat('en-US', {
                      month: 'long',
                      year: 'numeric',
                    }).format(viewMonth)}
                  </span>
                  <button
                    type="button"
                    disabled={!canGoNextMonth}
                    onClick={() =>
                      setViewMonth(
                        (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                      )
                    }
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-slate-300 transition-colors"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      className="text-[11px] font-medium text-slate-500 uppercase"
                    >
                      {day}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {monthDays.map((dateObj, idx) => {
                    if (!dateObj) {
                      return <div key={`empty-${idx}`} className="h-9" />;
                    }
                    const isWeekend =
                      dateObj.getDay() === 0 || dateObj.getDay() === 6;
                    const isDisabled =
                      isWeekend || dateObj < todayMidnight || dateObj > maxDate;
                    const isSelected = isSameDay(dateObj, selectedDate);

                    return (
                      <button
                        key={dateObj.toISOString()}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          setSelectedDate(dateObj);
                          setSelectedSlotIso(null);
                        }}
                        className={cn(
                          'h-9 rounded-lg text-xs font-medium transition-all',
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]'
                            : isDisabled
                              ? 'text-slate-600 cursor-not-allowed'
                              : 'text-slate-200 hover:bg-white/10'
                        )}
                      >
                        {dateObj.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div className="md:col-span-5 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-3">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  <span>
                    {new Intl.DateTimeFormat('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    }).format(selectedDate)}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                  {timeSlots.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center col-span-2">
                      No slots remaining for this date. Please select another weekday.
                    </p>
                  ) : (
                    timeSlots.map((slot) => {
                      const active = selectedSlotIso === slot.iso;
                      return (
                        <button
                          key={slot.iso}
                          type="button"
                          onClick={() => setSelectedSlotIso(slot.iso)}
                          className={cn(
                            'px-3 py-2.5 rounded-xl text-xs font-semibold border text-center transition-all',
                            active
                              ? 'bg-indigo-600 border-indigo-400 text-white'
                              : 'bg-white/[0.03] border-white/10 text-slate-200 hover:border-indigo-400/50 hover:bg-white/[0.07]'
                          )}
                        >
                          {slot.label}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-xs text-slate-400">
                {selectedSlotIso
                  ? `Selected: ${formattedSelectedSlot}`
                  : 'Select a date & time slot to continue'}
              </span>
              <button
                type="button"
                disabled={!selectedSlotIso}
                onClick={() => setStep('details')}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-sm font-semibold disabled:opacity-40 hover:brightness-110 transition-all"
              >
                Continue
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep('calendar')}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors"
                aria-label="Back to calendar"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h2 className="text-xl font-bold text-white">Confirm Your Details</h2>
                <p className="text-xs text-indigo-300 font-medium mt-0.5">
                  {formattedSelectedSlot} &middot; 30 min
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-[#111128] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full bg-[#111128] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Company (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company Inc."
                  className="w-full bg-[#111128] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Discussion Topic *
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full bg-[#111128] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Project Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe your data type, volume, or target timeline..."
                className="w-full bg-[#111128] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('calendar')}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-sm font-medium"
              >
                Change Time
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-sm font-semibold disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Booking...
                  </>
                ) : (
                  'Confirm Discovery Call'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
