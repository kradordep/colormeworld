import { useEffect, useState, type FormEvent } from 'react';
import { BUSINESS, PROJECT_TYPES } from '../data/site';
import { InstagramIcon } from './Icons';

interface EstimateAndCardProps {
  selectedColorNote: string;
}

interface FormState {
  name: string;
  phone: string;
  email: string;
  projectType: string;
  zipCode: string;
  notes: string;
  website: string; // honeypot
}

type SubmitStatus =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'success'; message: string }
  | { state: 'error'; message: string; fieldErrors?: Record<string, string> };

const INITIAL_FORM: FormState = {
  name: '',
  phone: '',
  email: '',
  projectType: PROJECT_TYPES[0],
  zipCode: '',
  notes: '',
  website: '',
};

export function EstimateAndCard({ selectedColorNote }: EstimateAndCardProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [status, setStatus] = useState<SubmitStatus>({ state: 'idle' });
  const [availabilityBadge, setAvailabilityBadge] = useState('Available This Week');
  const [availabilityEnabled, setAvailabilityEnabled] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/site-settings')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            settings?: { availabilityBadge?: string; availabilityEnabled?: boolean };
          } | null,
        ) => {
          if (cancelled || !data?.ok || !data.settings) return;
          if (typeof data.settings.availabilityBadge === 'string' && data.settings.availabilityBadge.trim()) {
            setAvailabilityBadge(data.settings.availabilityBadge.trim());
          }
          if (typeof data.settings.availabilityEnabled === 'boolean') {
            setAvailabilityEnabled(data.settings.availabilityEnabled);
          }
        },
      )
      .catch(() => {
        // Keep default badge silently when offline or unconfigured
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedColorNote) return;
    setForm((prev) => {
      const marker = `Interested in color: ${selectedColorNote}`;
      if (prev.notes.includes(selectedColorNote)) return prev;
      return {
        ...prev,
        notes: prev.notes ? `${prev.notes}\n${marker}` : marker,
      };
    });
  }, [selectedColorNote]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ state: 'submitting' });

    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!res.ok || !data?.ok) {
        setStatus({
          state: 'error',
          message:
            data?.error ??
            `Could not submit right now. Please call or text Antonio directly at ${BUSINESS.phoneDisplay}.`,
          fieldErrors: data?.fieldErrors,
        });
        return;
      }

      setStatus({
        state: 'success',
        message:
          data.message ??
          'Thank you! Antonio received your request and will reach out within 24 hours.',
      });
      setForm(INITIAL_FORM);
    } catch {
      setStatus({
        state: 'error',
        message: `Network issue while sending your request. Please call or text Antonio directly at ${BUSINESS.phoneDisplay}.`,
      });
    }
  }

  const fieldErrors = status.state === 'error' ? status.fieldErrors : undefined;

  return (
    <section
      id="estimate"
      className="px-4 sm:px-6 lg:px-8 py-10 lg:py-14 bg-surface-sand border-t border-sand-border"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Free Estimate Form */}
        <div className="lg:col-span-7">
          <div className="flex flex-col mb-4">
            <span className="text-[12px] font-bold tracking-wider uppercase text-sage">
              No Obligation
            </span>
            <h2 className="text-[24px] sm:text-[30px] font-bold text-text-charcoal mt-0.5">
              Get a Free Estimate
            </h2>
            <p className="text-[14.5px] text-text-muted mt-1">
              Tell {BUSINESS.ownerFirstName} a little about your project. Most estimates provided
              within 24 hours.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="p-5 sm:p-6 rounded-2xl bg-white border border-sand-border shadow-xs flex flex-col gap-3.5"
          >
            {/* Off-screen honeypot */}
            <div className="absolute -left-[9999px] opacity-0 pointer-events-none" aria-hidden="true">
              <label htmlFor="quote-website">Website</label>
              <input
                id="quote-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            {status.state === 'success' && (
              <div
                role="status"
                className="p-4 rounded-xl bg-sage-light border border-sage/30 text-text-charcoal"
              >
                <div className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-sage text-[22px] shrink-0">
                    check_circle
                  </span>
                  <div className="text-[13.5px] leading-relaxed">
                    <p className="font-bold text-sage-dark">{status.message}</p>
                    <p className="text-text-muted mt-1">
                      Want an even faster ballpark?{' '}
                      <a href={BUSINESS.phoneSms} className="font-semibold text-sage underline">
                        Text photos to {BUSINESS.phoneDisplay}
                      </a>
                      .
                    </p>
                  </div>
                </div>
              </div>
            )}

            {status.state === 'error' && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-[13.5px]"
              >
                <p className="font-semibold">{status.message}</p>
              </div>
            )}

            <div>
              <label
                htmlFor="quote-name"
                className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
              >
                Full Name
              </label>
              <input
                id="quote-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Sarah Jenkins"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none transition-colors"
              />
              {fieldErrors?.name && (
                <p className="text-[12px] text-red-700 mt-1">{fieldErrors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="quote-phone"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="quote-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="(949) 555-0123"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none transition-colors"
                />
                {fieldErrors?.phone && (
                  <p className="text-[12px] text-red-700 mt-1">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-email"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Email Address
                </label>
                <input
                  id="quote-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none transition-colors"
                />
                {fieldErrors?.email && (
                  <p className="text-[12px] text-red-700 mt-1">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="quote-project-type"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Project Type
                </label>
                <select
                  id="quote-project-type"
                  name="projectType"
                  value={form.projectType}
                  onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none transition-colors"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {fieldErrors?.projectType && (
                  <p className="text-[12px] text-red-700 mt-1">{fieldErrors.projectType}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-zip"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  ZIP Code / Neighborhood
                </label>
                <input
                  id="quote-zip"
                  name="zipCode"
                  type="text"
                  required
                  placeholder="e.g. 92618 or Neighborhood"
                  value={form.zipCode}
                  onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none transition-colors"
                />
                {fieldErrors?.zipCode && (
                  <p className="text-[12px] text-red-700 mt-1">{fieldErrors.zipCode}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="quote-notes"
                className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
              >
                Project Notes <span className="font-normal text-text-muted">(Optional)</span>
              </label>
              <textarea
                id="quote-notes"
                name="notes"
                rows={3}
                placeholder="Approximate number of rooms, ceiling height, target timeline, or color ideas..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none transition-colors resize-y"
              />
              {fieldErrors?.notes && (
                <p className="text-[12px] text-red-700 mt-1">{fieldErrors.notes}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={status.state === 'submitting'}
              className="mt-1 w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-terracotta hover:bg-terracotta-hover disabled:opacity-65 text-white text-[15px] font-bold shadow-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px]">
                {status.state === 'submitting' ? 'hourglass_top' : 'send'}
              </span>
              <span>
                {status.state === 'submitting' ? 'Sending Request...' : 'Get My Free Quote'}
              </span>
            </button>

            <p className="text-center text-[11.5px] text-text-muted">
              Privacy respected. You&apos;ll hear directly from {BUSINESS.ownerFirstName}, with no pushy
              sales calls ever.
            </p>
          </form>
        </div>

        {/* Right: Digital Business Card */}
        <div id="contact-card" className="lg:col-span-5 lg:pt-11">
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-sand-border shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 text-sage">
                <span className="material-symbols-outlined text-[18px]">badge</span>
                <span className="text-[12px] font-bold uppercase tracking-wider">
                  Digital Business Card
                </span>
              </div>
              {availabilityEnabled && (
                <span className="text-[11px] font-semibold text-sage bg-sage-light px-2.5 py-0.5 rounded-full border border-sage/20">
                  {availabilityBadge}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3.5 mb-5">
              <img
                src="/images/antonio-portrait.jpg"
                alt="Antonio Rodriguez, owner of Color Me World"
                className="w-14 h-14 rounded-xl object-cover object-top border border-sand-border shrink-0 shadow-xs"
                loading="lazy"
              />
              <div>
                <h3 className="text-[18px] font-bold text-text-charcoal leading-tight">
                  {BUSINESS.ownerName}
                </h3>
                <p className="text-[13.5px] text-sage font-medium">{BUSINESS.companyName}</p>
                <p className="text-[11.5px] text-text-muted">
                  Direct Phone, Text Photos &amp; Friendly Estimates
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 mb-4">
              <a
                href={BUSINESS.phoneTel}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-sand hover:bg-surface-nested transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[20px] text-sage">call</span>
                  <div>
                    <div className="text-[13.5px] font-bold text-text-charcoal">
                      {BUSINESS.phoneDisplay}
                    </div>
                    <div className="text-[11.5px] text-text-muted">
                      Tap to call {BUSINESS.ownerFirstName} directly
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[17px] text-text-muted">
                  chevron_right
                </span>
              </a>

              <a
                href={BUSINESS.phoneSms}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-sand hover:bg-surface-nested transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[20px] text-sage">sms</span>
                  <div>
                    <div className="text-[13.5px] font-bold text-text-charcoal">
                      Text Photos to {BUSINESS.ownerFirstName}
                    </div>
                    <div className="text-[11.5px] text-text-muted">
                      Snap pictures for quick ballpark estimates
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[17px] text-text-muted">
                  chevron_right
                </span>
              </a>

              <a
                href={BUSINESS.emailMailto}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-sand hover:bg-surface-nested transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[20px] text-sage">mail</span>
                  <div>
                    <div className="text-[13.5px] font-bold text-text-charcoal">
                      {BUSINESS.email}
                    </div>
                    <div className="text-[11.5px] text-text-muted">
                      Send project details or color requests
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[17px] text-text-muted">
                  chevron_right
                </span>
              </a>

              <a
                href={BUSINESS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-surface-sand hover:bg-surface-nested transition-colors"
              >
                <div className="flex items-center gap-3">
                  <InstagramIcon className="w-5 h-5 text-sage shrink-0" />
                  <div>
                    <div className="text-[13.5px] font-bold text-text-charcoal">
                      {BUSINESS.instagramHandle}
                    </div>
                    <div className="text-[11.5px] text-text-muted">
                      See recent interior &amp; cabinet transformations
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[17px] text-text-muted">
                  open_in_new
                </span>
              </a>
            </div>

            {/* Scannable QR Code */}
            <div className="p-3 rounded-xl bg-surface-sand border border-sand-border mb-4 flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-lg bg-white p-1 border border-sand-border shrink-0 shadow-xs">
                <img
                  src="/images/contact-qr.svg"
                  alt="QR code to download Antonio Rodriguez's digital contact card"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-text-charcoal block">
                  Scan to save contact to phone
                </span>
                <p className="text-[11.5px] text-text-muted leading-snug mt-0.5">
                  Point your camera to store {BUSINESS.ownerName}&apos;s number, email, and website.
                </p>
              </div>
            </div>

            <a
              href={BUSINESS.vcardUrl}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-sage hover:bg-sage-dark text-white text-[14px] font-semibold shadow-xs active:scale-[0.99] transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Save {BUSINESS.ownerFirstName} to Contacts (.vcf)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
