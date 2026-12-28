export interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
  PHOTOS?: R2Bucket;
  RESEND_API_KEY?: string;
  QUOTE_FROM_EMAIL?: string;
  QUOTE_TO_EMAIL?: string;
  ADMIN_PASSCODE?: string;
  ADMIN_ALLOWED_EMAILS?: string;
  GEMINI_API_KEY?: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  city: string;
  service_type: string;
  description: string;
  before_image_key: string | null;
  after_image_key: string;
  before_alt: string | null;
  after_alt: string;
  featured: number;
  published: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectDTO {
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
  updatedAt: string;
}

export interface SiteSettingsDTO {
  availabilityBadge: string;
  availabilityEnabled: boolean;
}
