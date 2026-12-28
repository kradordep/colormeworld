import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { BUSINESS, PROJECT_TYPES, SERVICE_AREA_CITIES } from '../data/site';
import { optimizePhotoFile, type OptimizedPhoto } from './imageUtils';

type AdminTab = 'add' | 'manage' | 'settings';

interface SessionInfo {
  authenticated: boolean;
  method: 'access' | 'cookie' | 'none';
  email: string | null;
  usingLocalDefaultPasscode: boolean;
  bindings: {
    db: boolean;
    photos: boolean;
    ai: boolean;
    passcode: boolean;
  };
}

interface AdminProject {
  id: string;
  title: string;
  city: string;
  serviceType: string;
  description: string;
  beforeImageKey: string | null;
  afterImageKey: string;
  beforeImageUrl: string | null;
  afterImageUrl: string;
  beforeAlt: string | null;
  afterAlt: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
}

interface SiteSettings {
  availabilityBadge: string;
  availabilityEnabled: boolean;
}

const CUSTOM_CITY_OPTION = '__custom__';
const CUSTOM_SERVICE_OPTION = '__custom_service__';

export function AdminApp() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [tab, setTab] = useState<AdminTab>('add');

  // Login state
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Add project state
  const [beforePhoto, setBeforePhoto] = useState<OptimizedPhoto | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<OptimizedPhoto | null>(null);
  const [ownerNotes, setOwnerNotes] = useState('');
  const [title, setTitle] = useState('');
  const [cityChoice, setCityChoice] = useState<string>('Irvine');
  const [customCity, setCustomCity] = useState('');
  const [serviceChoice, setServiceChoice] = useState<string>(PROJECT_TYPES[0]);
  const [customService, setCustomService] = useState('');
  const [description, setDescription] = useState('');
  const [beforeAlt, setBeforeAlt] = useState('');
  const [afterAlt, setAfterAlt] = useState('');
  const [featured, setFeatured] = useState(false);

  const [aiBusy, setAiBusy] = useState(false);
  const [aiNotice, setAiNotice] = useState<{ type: 'info' | 'warning' | 'error'; text: string } | null>(null);
  const [swapSuggestedReason, setSwapSuggestedReason] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [formMessage, setFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Manage projects state
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    title: string;
    city: string;
    serviceChoice: string;
    customService: string;
    description: string;
  }>({
    title: '',
    city: '',
    serviceChoice: PROJECT_TYPES[0],
    customService: '',
    description: '',
  });
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);

  // Site settings state
  const [settings, setSettings] = useState<SiteSettings>({
    availabilityBadge: 'Available This Week',
    availabilityEnabled: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/session');
      const data = (await res.json()) as SessionInfo & { ok?: boolean };
      setSession(data);
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    try {
      const res = await fetch('/api/admin/projects');
      const data = (await res.json()) as { ok?: boolean; projects?: AdminProject[] };
      if (res.ok && data.ok && Array.isArray(data.projects)) {
        setProjects(data.projects);
      }
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/site-settings');
      const data = (await res.json()) as { ok?: boolean; settings?: SiteSettings };
      if (res.ok && data.ok && data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // keep defaults
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (session?.authenticated) {
      loadProjects();
      loadSettings();
    }
  }, [session?.authenticated, loadProjects, loadSettings]);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setLoginError(data?.error ?? 'Could not sign in.');
        return;
      }
      setPasscode('');
      await loadSession();
    } catch {
      setLoginError('Network error while signing in.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setProjects([]);
    await loadSession();
  }

  async function handlePhotoPick(slot: 'before' | 'after', event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setFormMessage(null);
    setAiNotice(null);
    setSwapSuggestedReason('');

    try {
      const optimized = await optimizePhotoFile(file, 1400, 0.85);
      if (slot === 'before') {
        if (beforePhoto) URL.revokeObjectURL(beforePhoto.previewUrl);
        setBeforePhoto(optimized);
      } else {
        if (afterPhoto) URL.revokeObjectURL(afterPhoto.previewUrl);
        setAfterPhoto(optimized);
      }
    } catch (error) {
      setFormMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Could not load that image.',
      });
    }
  }

  function handleSwapSelectedPhotos() {
    const prevBefore = beforePhoto;
    const prevAfter = afterPhoto;
    setBeforePhoto(prevAfter);
    setAfterPhoto(prevBefore);

    const prevBeforeAlt = beforeAlt;
    setBeforeAlt(afterAlt);
    setAfterAlt(prevBeforeAlt);
    setSwapSuggestedReason('');
  }

  async function handleAiAutofill() {
    if (!afterPhoto) {
      setAiNotice({ type: 'error', text: 'Pick an After photo first so AI can describe the finish.' });
      return;
    }

    setAiBusy(true);
    setAiNotice(null);
    setSwapSuggestedReason('');

    try {
      const res = await fetch('/api/admin/analyze-photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: ownerNotes,
          before: beforePhoto ? { base64: beforePhoto.base64, mimeType: beforePhoto.mimeType } : undefined,
          after: { base64: afterPhoto.base64, mimeType: afterPhoto.mimeType },
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        suggestion?: {
          title: string;
          city: string;
          serviceType: string;
          description: string;
          beforeAlt: string;
          afterAlt: string;
          suggestedSwap: boolean;
          swapReason: string;
        };
      } | null;

      if (!res.ok || !data?.ok || !data.suggestion) {
        setAiNotice({
          type: 'error',
          text: data?.error ?? 'AI Auto-Fill could not run right now. You can fill in details manually below.',
        });
        return;
      }

      const s = data.suggestion;
      if (s.title) setTitle(s.title);
      if (s.serviceType) {
        const matchedService = PROJECT_TYPES.find(
          (t) => t.toLowerCase() === s.serviceType.toLowerCase(),
        );
        if (matchedService) {
          setServiceChoice(matchedService);
          setCustomService('');
        } else {
          setServiceChoice(CUSTOM_SERVICE_OPTION);
          setCustomService(s.serviceType);
        }
      }
      if (s.description) setDescription(s.description);
      if (s.beforeAlt) setBeforeAlt(s.beforeAlt);
      if (s.afterAlt) setAfterAlt(s.afterAlt);

      if (s.city) {
        const match = SERVICE_AREA_CITIES.find((c) => c.toLowerCase() === s.city.toLowerCase());
        if (match) {
          setCityChoice(match);
          setCustomCity('');
        } else {
          setCityChoice(CUSTOM_CITY_OPTION);
          setCustomCity(s.city);
        }
      }

      if (s.suggestedSwap) {
        setSwapSuggestedReason(
          s.swapReason || 'It looks like your Before and After photos might be reversed.',
        );
        setAiNotice({
          type: 'warning',
          text: 'Details filled in! Double check the photo order warning below before publishing.',
        });
      } else {
        setAiNotice({
          type: 'info',
          text: 'AI drafted your title, description, and alt text. Review below and tap Publish Project.',
        });
      }
    } catch {
      setAiNotice({
        type: 'error',
        text: 'Network error while reaching AI Auto-Fill. Please try again.',
      });
    } finally {
      setAiBusy(false);
    }
  }

  async function uploadPhotoBlob(photo: OptimizedPhoto): Promise<string> {
    const form = new FormData();
    form.append('file', photo.blob, photo.fileName);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; key?: string; error?: string } | null;
    if (!res.ok || !data?.ok || !data.key) {
      throw new Error(data?.error ?? 'Photo upload failed.');
    }
    return data.key;
  }

  async function handlePublish(event: FormEvent) {
    event.preventDefault();
    setFormMessage(null);

    const resolvedCity = cityChoice === CUSTOM_CITY_OPTION ? customCity.trim() : cityChoice;
    const resolvedServiceType =
      serviceChoice === CUSTOM_SERVICE_OPTION ? customService.trim() : serviceChoice;
    if (!afterPhoto) {
      setFormMessage({ type: 'error', text: 'Please add an After photo before publishing.' });
      return;
    }
    if (!title.trim() || !resolvedCity || !resolvedServiceType || !description.trim()) {
      setFormMessage({
        type: 'error',
        text: 'Please fill in the title, city, service type, and description.',
      });
      return;
    }

    setPublishing(true);
    try {
      const afterImageKey = await uploadPhotoBlob(afterPhoto);
      const beforeImageKey = beforePhoto ? await uploadPhotoBlob(beforePhoto) : null;

      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          city: resolvedCity,
          serviceType: resolvedServiceType,
          description: description.trim(),
          beforeImageKey,
          afterImageKey,
          beforeAlt: beforeAlt.trim() || undefined,
          afterAlt: afterAlt.trim() || undefined,
          featured,
          published: true,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error ?? 'Could not save project.');
      }

      if (beforePhoto) URL.revokeObjectURL(beforePhoto.previewUrl);
      if (afterPhoto) URL.revokeObjectURL(afterPhoto.previewUrl);
      setBeforePhoto(null);
      setAfterPhoto(null);
      setOwnerNotes('');
      setTitle('');
      setCustomCity('');
      setServiceChoice(PROJECT_TYPES[0]);
      setCustomService('');
      setDescription('');
      setBeforeAlt('');
      setAfterAlt('');
      setFeatured(false);
      setAiNotice(null);
      setSwapSuggestedReason('');
      setFormMessage({
        type: 'success',
        text: 'Project published! It is now live on colormeworld.net under Recent Projects.',
      });
      await loadProjects();
    } catch (error) {
      setFormMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Something went wrong while publishing.',
      });
    } finally {
      setPublishing(false);
    }
  }

  async function patchProject(id: string, payload: Record<string, unknown>) {
    setBusyProjectId(id);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await loadProjects();
      }
    } finally {
      setBusyProjectId(null);
    }
  }

  async function handleDeleteProject(project: AdminProject) {
    if (!window.confirm(`Delete "${project.title}" and remove its photos?`)) return;
    setBusyProjectId(project.id);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(project.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await loadProjects();
      }
    } finally {
      setBusyProjectId(null);
    }
  }

  function startEditing(project: AdminProject) {
    const matchedService = PROJECT_TYPES.find((t) => t === project.serviceType);
    setEditingId(project.id);
    setEditDraft({
      title: project.title,
      city: project.city,
      serviceChoice: matchedService ?? CUSTOM_SERVICE_OPTION,
      customService: matchedService ? '' : project.serviceType,
      description: project.description,
    });
  }

  async function saveEdit(id: string) {
    const resolvedServiceType =
      editDraft.serviceChoice === CUSTOM_SERVICE_OPTION
        ? editDraft.customService.trim()
        : editDraft.serviceChoice;
    if (!resolvedServiceType) return;
    await patchProject(id, {
      title: editDraft.title,
      city: editDraft.city,
      serviceType: resolvedServiceType,
      description: editDraft.description,
    });
    setEditingId(null);
  }

  async function handleSaveSettings(event: FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    setSettingsNotice(null);
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; settings?: SiteSettings } | null;
      if (!res.ok || !data?.ok || !data.settings) {
        setSettingsNotice({ type: 'error', text: data?.error ?? 'Could not save settings.' });
        return;
      }
      setSettings(data.settings);
      setSettingsNotice({ type: 'success', text: 'Availability badge updated on the live site.' });
    } catch {
      setSettingsNotice({ type: 'error', text: 'Network error while saving settings.' });
    } finally {
      setSavingSettings(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-text-muted text-[14px]">
        Loading admin portal...
      </div>
    );
  }

  if (!session?.authenticated) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white border border-sand-border shadow-xs p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-10 h-10 rounded-xl bg-sage text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">format_paint</span>
            </div>
            <div>
              <h1 className="text-[18px] font-bold text-text-charcoal leading-tight">
                {BUSINESS.companyName}
              </h1>
              <p className="text-[12.5px] text-sage font-medium">Project Manager</p>
            </div>
          </div>

          {session?.usingLocalDefaultPasscode && (
            <div className="mb-4 p-3 rounded-xl bg-sage-light border border-sage/25 text-[12px] text-sage-dark">
              Local dev mode: default passcode is <strong>1234</strong>. Set{' '}
              <code>ADMIN_PASSCODE</code> in Cloudflare for production.
            </div>
          )}

          {session && !session.bindings.passcode && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-[12.5px] text-amber-900">
              Admin login is not configured yet. Add <code>ADMIN_PASSCODE</code> as a Worker secret
              in Cloudflare (or protect <code>/admin</code> with Cloudflare Access).
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
              >
                Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your admin passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[15px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none"
              />
            </div>

            {loginError && (
              <p className="text-[12.5px] font-medium text-red-700" role="alert">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-11 rounded-xl bg-terracotta hover:bg-terracotta-hover disabled:opacity-60 text-white text-[14px] font-bold transition-colors cursor-pointer"
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <a
            href="/"
            className="mt-4 block text-center text-[12.5px] text-text-muted hover:text-sage transition-colors"
          >
            Back to {BUSINESS.companyName}
          </a>
        </div>
      </div>
    );
  }

  const missingBindings = !session.bindings.db || !session.bindings.photos;

  return (
    <div className="min-h-screen bg-surface pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-sand-border">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sage text-white flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">photo_library</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-[16px] font-bold text-text-charcoal leading-tight truncate">
                {BUSINESS.brandMark} Admin
              </h1>
              <p className="text-[11.5px] text-sage font-medium truncate">
                {session.email || 'Upload & manage recent projects'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              className="h-9 px-3 inline-flex items-center gap-1 rounded-xl bg-surface-sand border border-sand-border text-[12.5px] font-semibold text-text-charcoal hover:bg-surface-nested transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              <span className="hidden sm:inline">View Site</span>
            </a>
            {session.method === 'cookie' && (
              <button
                type="button"
                onClick={handleLogout}
                className="h-9 px-3 inline-flex items-center rounded-xl border border-sand-border bg-white text-[12.5px] font-semibold text-text-muted hover:text-text-charcoal cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5">
        {/* Setup Checklist Banner if D1/R2 not yet bound */}
        {missingBindings && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-[13px] leading-relaxed">
            <p className="font-bold mb-1">One-time Cloudflare setup needed</p>
            <p className="text-amber-900">
              To save projects and photos in production, bind these resources on the{' '}
              <strong>colormeworld</strong> Worker in Cloudflare:
            </p>
            <ul className="list-disc pl-5 mt-1.5 space-y-0.5 text-[12.5px]">
              {!session.bindings.db && (
                <li>
                  D1 Database binding named <code>DB</code> (tables auto-create on first visit)
                </li>
              )}
              {!session.bindings.photos && (
                <li>
                  R2 Bucket binding named <code>PHOTOS</code>
                </li>
              )}
              {!session.bindings.ai && (
                <li>
                  Optional: Worker secret <code>GEMINI_API_KEY</code> to enable AI Auto-Fill
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-surface-sand border border-sand-border mb-6">
          <button
            type="button"
            onClick={() => setTab('add')}
            className={`h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'add' ? 'bg-sage text-white shadow-xs' : 'text-text-muted hover:text-text-charcoal'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
            <span>Add Project</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('manage')}
            className={`h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'manage' ? 'bg-sage text-white shadow-xs' : 'text-text-muted hover:text-text-charcoal'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">grid_view</span>
            <span>Projects ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'settings' ? 'bg-sage text-white shadow-xs' : 'text-text-muted hover:text-text-charcoal'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span>Status</span>
          </button>
        </div>

        {/* TAB 1: ADD PROJECT */}
        {tab === 'add' && (
          <form
            onSubmit={handlePublish}
            className="rounded-2xl bg-white border border-sand-border shadow-xs p-5 sm:p-6 flex flex-col gap-5"
          >
            <div>
              <h2 className="text-[19px] font-bold text-text-charcoal">Upload a Finished Project</h2>
              <p className="text-[13.5px] text-text-muted mt-0.5">
                Pick an After photo (plus an optional Before photo to enable the interactive slider).
              </p>
            </div>

            {formMessage && (
              <div
                role={formMessage.type === 'error' ? 'alert' : 'status'}
                className={`p-3.5 rounded-xl text-[13.5px] font-medium border ${
                  formMessage.type === 'success'
                    ? 'bg-sage-light border-sage/30 text-sage-dark'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {formMessage.text}
              </div>
            )}

            {/* Photo Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Before Slot */}
              <div className="rounded-2xl bg-surface-sand border-2 border-dashed border-sand-border p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-text-charcoal">
                    Before Photo
                  </span>
                  <span className="text-[11px] font-medium text-text-muted">Optional</span>
                </div>
                {beforePhoto ? (
                  <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-white border border-sand-border mb-2.5">
                    <img
                      src={beforePhoto.previewUrl}
                      alt="Selected Before preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl aspect-[16/10] bg-white/70 border border-sand-border flex flex-col items-center justify-center text-text-muted mb-2.5 px-3 text-center">
                    <span className="material-symbols-outlined text-[28px] text-sage/70 mb-1">
                      photo_camera
                    </span>
                    <span className="text-[12px]">Tap below to add a Before shot</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <label className="flex-1 h-9 rounded-xl bg-white border border-sand-border text-[12.5px] font-semibold text-text-charcoal hover:bg-surface-nested inline-flex items-center justify-center gap-1 cursor-pointer">
                    <span className="material-symbols-outlined text-[16px]">upload</span>
                    <span>{beforePhoto ? 'Change' : 'Choose Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handlePhotoPick('before', e)}
                    />
                  </label>
                  {beforePhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(beforePhoto.previewUrl);
                        setBeforePhoto(null);
                        setSwapSuggestedReason('');
                      }}
                      className="h-9 px-3 rounded-xl border border-sand-border bg-white text-[12.5px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* After Slot */}
              <div className="rounded-2xl bg-sage-light/50 border-2 border-dashed border-sage/40 p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-sage-dark">
                    After Photo
                  </span>
                  <span className="text-[11px] font-semibold text-sage">Required</span>
                </div>
                {afterPhoto ? (
                  <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-white border border-sand-border mb-2.5">
                    <img
                      src={afterPhoto.previewUrl}
                      alt="Selected After preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl aspect-[16/10] bg-white/80 border border-sage/20 flex flex-col items-center justify-center text-text-muted mb-2.5 px-3 text-center">
                    <span className="material-symbols-outlined text-[28px] text-sage mb-1">
                      auto_awesome
                    </span>
                    <span className="text-[12px]">Tap below to add the finished photo</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <label className="flex-1 h-9 rounded-xl bg-sage text-white text-[12.5px] font-semibold hover:bg-sage-dark inline-flex items-center justify-center gap-1 cursor-pointer">
                    <span className="material-symbols-outlined text-[16px]">upload</span>
                    <span>{afterPhoto ? 'Change' : 'Choose Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handlePhotoPick('after', e)}
                    />
                  </label>
                  {afterPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(afterPhoto.previewUrl);
                        setAfterPhoto(null);
                        setSwapSuggestedReason('');
                      }}
                      className="h-9 px-3 rounded-xl border border-sand-border bg-white text-[12.5px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Live Slider Preview & Swap */}
            {beforePhoto && afterPhoto && (
              <div className="rounded-2xl bg-surface-sand border border-sand-border p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-text-charcoal">
                    Live Slider Preview
                  </span>
                  <button
                    type="button"
                    onClick={handleSwapSelectedPhotos}
                    className="h-8 px-3 rounded-lg bg-white border border-sand-border text-[12px] font-semibold text-sage hover:border-sage/50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">swap_horiz</span>
                    <span>Swap Before / After</span>
                  </button>
                </div>
                <BeforeAfterSlider
                  beforeUrl={beforePhoto.previewUrl}
                  afterUrl={afterPhoto.previewUrl}
                  beforeAlt="Preview before photo"
                  afterAlt="Preview after photo"
                  className="rounded-xl border border-sand-border"
                />
              </div>
            )}

            {/* Swap Warning from AI */}
            {swapSuggestedReason && beforePhoto && afterPhoto && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-[13px] text-amber-950">
                  <strong className="block">Check Before / After order</strong>
                  <span>{swapSuggestedReason}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSwapSelectedPhotos}
                  className="h-9 px-3.5 rounded-xl bg-terracotta text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
                  <span>Swap Them</span>
                </button>
              </div>
            )}

            {/* Quick Note + AI Auto-Fill */}
            <div className="rounded-2xl bg-surface-sand border border-sand-border p-4 flex flex-col gap-3">
              <div>
                <label
                  htmlFor="owner-notes"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Quick Note <span className="font-normal text-text-muted">(Optional, helps AI write better copy)</span>
                </label>
                <input
                  id="owner-notes"
                  type="text"
                  placeholder="e.g. Repainted kitchen cabinets in sage green in Irvine"
                  value={ownerNotes}
                  onChange={(e) => setOwnerNotes(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-white text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none"
                />
              </div>

              <button
                type="button"
                disabled={aiBusy || !afterPhoto}
                onClick={handleAiAutofill}
                className="h-10 px-4 rounded-xl bg-sage hover:bg-sage-dark disabled:opacity-55 text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 self-start cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {aiBusy ? 'hourglass_top' : 'auto_awesome'}
                </span>
                <span>{aiBusy ? 'Analyzing Photos...' : 'AI Auto-Fill Details'}</span>
              </button>

              {aiNotice && (
                <p
                  className={`text-[12.5px] font-medium ${
                    aiNotice.type === 'error'
                      ? 'text-red-700'
                      : aiNotice.type === 'warning'
                        ? 'text-amber-800'
                        : 'text-sage-dark'
                  }`}
                >
                  {aiNotice.text}
                </p>
              )}
            </div>

            {/* Project Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label
                  htmlFor="proj-title"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Project Title
                </label>
                <input
                  id="proj-title"
                  type="text"
                  required
                  placeholder="e.g. Warm White Living Room Refresh"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-city"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  City
                </label>
                <select
                  id="proj-city"
                  value={cityChoice}
                  onChange={(e) => setCityChoice(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none"
                >
                  {SERVICE_AREA_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                  <option value={CUSTOM_CITY_OPTION}>Other City...</option>
                </select>
                {cityChoice === CUSTOM_CITY_OPTION && (
                  <input
                    type="text"
                    required
                    placeholder="Enter city name"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    className="mt-2 w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage outline-none"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="proj-service"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Service Type
                </label>
                <select
                  id="proj-service"
                  value={serviceChoice}
                  onChange={(e) => setServiceChoice(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                  <option value={CUSTOM_SERVICE_OPTION}>Other Service...</option>
                </select>
                {serviceChoice === CUSTOM_SERVICE_OPTION && (
                  <input
                    type="text"
                    required
                    placeholder="e.g. Exterior Painting or Drywall Repair"
                    value={customService}
                    onChange={(e) => setCustomService(e.target.value)}
                    className="mt-2 w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage outline-none"
                  />
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="proj-desc"
                  className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
                >
                  Short Description
                </label>
                <textarea
                  id="proj-desc"
                  required
                  rows={3}
                  placeholder="Two friendly sentences describing what was painted and the finish."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage focus:ring-2 focus:ring-sage/15 outline-none resize-y"
                />
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-[13.5px] font-medium text-text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 rounded accent-sage"
                />
                <span>Pin this project to the top of Recent Projects</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={publishing || missingBindings}
              className="w-full h-12 rounded-xl bg-terracotta hover:bg-terracotta-hover disabled:opacity-55 text-white text-[15px] font-bold shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {publishing ? 'hourglass_top' : 'publish'}
              </span>
              <span>{publishing ? 'Uploading & Publishing...' : 'Publish Project'}</span>
            </button>
          </form>
        )}

        {/* TAB 2: MANAGE PROJECTS */}
        {tab === 'manage' && (
          <div className="flex flex-col gap-4">
            {projectsLoading ? (
              <div className="p-8 text-center rounded-2xl bg-white border border-sand-border text-text-muted text-[14px]">
                Loading projects...
              </div>
            ) : projects.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white border border-sand-border">
                <p className="text-[15px] font-semibold text-text-charcoal">No projects yet</p>
                <p className="text-[13.5px] text-text-muted mt-1 mb-4">
                  Upload your first Before and After project from the Add Project tab.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('add')}
                  className="h-10 px-4 rounded-xl bg-terracotta text-white text-[13.5px] font-bold cursor-pointer"
                >
                  Add First Project
                </button>
              </div>
            ) : (
              projects.map((project) => {
                const isBusy = busyProjectId === project.id;
                const isEditing = editingId === project.id;

                return (
                  <article
                    key={project.id}
                    className="rounded-2xl bg-white border border-sand-border shadow-xs overflow-hidden p-4 sm:p-5 flex flex-col gap-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                      <div className="sm:col-span-5 rounded-xl overflow-hidden border border-sand-border">
                        {project.beforeImageUrl ? (
                          <BeforeAfterSlider
                            beforeUrl={project.beforeImageUrl}
                            afterUrl={project.afterImageUrl}
                            beforeAlt={project.beforeAlt || `${project.title} before`}
                            afterAlt={project.afterAlt}
                          />
                        ) : (
                          <img
                            src={project.afterImageUrl}
                            alt={project.afterAlt}
                            className="w-full aspect-[16/10] object-cover"
                          />
                        )}
                      </div>

                      <div className="sm:col-span-7 flex flex-col gap-2">
                        {isEditing ? (
                          <div className="flex flex-col gap-2.5">
                            <input
                              type="text"
                              value={editDraft.title}
                              onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                              className="w-full h-10 px-3 rounded-lg border border-sand-border bg-surface text-[14px]"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={editDraft.city}
                                onChange={(e) => setEditDraft({ ...editDraft, city: e.target.value })}
                                className="w-full h-10 px-3 rounded-lg border border-sand-border bg-surface text-[13.5px]"
                              />
                              <select
                                value={editDraft.serviceChoice}
                                onChange={(e) =>
                                  setEditDraft({ ...editDraft, serviceChoice: e.target.value })
                                }
                                className="w-full h-10 px-2.5 rounded-lg border border-sand-border bg-surface text-[13px]"
                              >
                                {PROJECT_TYPES.map((type) => (
                                  <option key={type} value={type}>
                                    {type}
                                  </option>
                                ))}
                                <option value={CUSTOM_SERVICE_OPTION}>Other Service...</option>
                              </select>
                            </div>
                            {editDraft.serviceChoice === CUSTOM_SERVICE_OPTION && (
                              <input
                                type="text"
                                required
                                placeholder="e.g. Exterior Painting or Drywall Repair"
                                value={editDraft.customService}
                                onChange={(e) =>
                                  setEditDraft({ ...editDraft, customService: e.target.value })
                                }
                                className="w-full h-10 px-3 rounded-lg border border-sand-border bg-surface text-[13.5px]"
                              />
                            )}
                            <textarea
                              rows={3}
                              value={editDraft.description}
                              onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                              className="w-full p-2.5 rounded-lg border border-sand-border bg-surface text-[13.5px]"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => saveEdit(project.id)}
                                className="h-9 px-3.5 rounded-lg bg-sage text-white text-[12.5px] font-semibold cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="h-9 px-3.5 rounded-lg border border-sand-border bg-surface-sand text-[12.5px] font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  project.published
                                    ? 'bg-sage-light text-sage'
                                    : 'bg-surface-nested text-text-muted'
                                }`}
                              >
                                {project.published ? 'Live' : 'Hidden'}
                              </span>
                              {project.featured && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                                  Pinned
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-surface-sand text-text-charcoal text-[11px] font-medium">
                                {project.city}
                              </span>
                              <span className="text-[11px] text-text-muted">{project.serviceType}</span>
                            </div>

                            <h3 className="text-[16.5px] font-bold text-text-charcoal">
                              {project.title}
                            </h3>
                            <p className="text-[13.5px] text-text-muted leading-relaxed">
                              {project.description}
                            </p>

                            <div className="flex flex-wrap gap-2 pt-2">
                              <button
                                type="button"
                                onClick={() => startEditing(project)}
                                className="h-8 px-3 rounded-lg bg-surface-sand border border-sand-border text-[12px] font-semibold text-text-charcoal hover:bg-surface-nested cursor-pointer"
                              >
                                Edit Text
                              </button>
                              {project.beforeImageUrl && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => patchProject(project.id, { swapPhotos: true })}
                                  className="h-8 px-3 rounded-lg bg-surface-sand border border-sand-border text-[12px] font-semibold text-sage hover:border-sage/40 cursor-pointer"
                                >
                                  Swap Before/After
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => patchProject(project.id, { published: !project.published })}
                                className="h-8 px-3 rounded-lg bg-surface-sand border border-sand-border text-[12px] font-semibold text-text-charcoal hover:bg-surface-nested cursor-pointer"
                              >
                                {project.published ? 'Hide' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => patchProject(project.id, { featured: !project.featured })}
                                className="h-8 px-3 rounded-lg bg-surface-sand border border-sand-border text-[12px] font-semibold text-text-charcoal hover:bg-surface-nested cursor-pointer"
                              >
                                {project.featured ? 'Unpin' : 'Pin Top'}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteProject(project)}
                                className="h-8 px-3 rounded-lg border border-red-200 bg-red-50 text-[12px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: SITE SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white border border-sand-border shadow-xs p-5 sm:p-6 flex flex-col gap-4 max-w-xl"
          >
            <div>
              <h2 className="text-[19px] font-bold text-text-charcoal">Availability Badge</h2>
              <p className="text-[13.5px] text-text-muted mt-0.5">
                Update the status pill shown on Antonio&apos;s Digital Business Card.
              </p>
            </div>

            {settingsNotice && (
              <div
                className={`p-3 rounded-xl text-[13px] font-medium border ${
                  settingsNotice.type === 'success'
                    ? 'bg-sage-light border-sage/30 text-sage-dark'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {settingsNotice.text}
              </div>
            )}

            <label className="inline-flex items-center gap-2.5 text-[14px] font-medium text-text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={settings.availabilityEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, availabilityEnabled: e.target.checked })
                }
                className="w-4 h-4 rounded accent-sage"
              />
              <span>Show availability badge on the website</span>
            </label>

            <div>
              <label
                htmlFor="avail-badge"
                className="block text-[12px] font-bold text-text-charcoal uppercase tracking-wider mb-1"
              >
                Badge Text
              </label>
              <input
                id="avail-badge"
                type="text"
                maxLength={60}
                value={settings.availabilityBadge}
                onChange={(e) => setSettings({ ...settings, availabilityBadge: e.target.value })}
                placeholder="e.g. Booking Next Month"
                className="w-full h-11 px-3.5 rounded-xl border border-sand-border bg-surface text-[14px] text-text-charcoal focus:border-sage outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {['Available This Week', 'Booking Next Week', 'Booking Next Month'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSettings({ ...settings, availabilityBadge: preset })}
                  className="px-3 py-1.5 rounded-lg bg-surface-sand border border-sand-border text-[12px] font-semibold text-text-charcoal hover:border-sage/40 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingSettings || !session.bindings.db}
              className="h-11 px-5 rounded-xl bg-sage hover:bg-sage-dark disabled:opacity-55 text-white text-[14px] font-bold self-start cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Status'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
