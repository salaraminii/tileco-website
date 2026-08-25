export type ProductStatus = "draft" | "published" | "archived";
export type ProductImageRole = "card" | "primary" | "detail" | "gallery" | "sample" | "application_1" | "application_2";
export type ProductImageSourceType = "verified_sku" | "verified_family" | "generated" | "inspiration";
export type ProductDocumentType = "technical_sheet" | "dop" | "ce" | "test_report" | "packing" | "catalogue" | "other";
export type DocumentLanguage = "en" | "sv" | "both" | "neutral";

export type ProductRow = {
  id: string;
  slug: string;
  family_key: string | null;
  brand: string | null;
  collection: string | null;
  variant: string | null;
  category: string | null;
  marketing_size: string | null;
  actual_size: string | null;
  width_cm: number | null;
  length_cm: number | null;
  thickness_mm: number | null;
  finish: string | null;
  body: string | null;
  tone: string | null;
  look: string | null;
  applications: string[];
  colors: string[];
  face_count: number | null;
  sweden_priority: string | null;
  sweden_edit: boolean;
  featured: boolean;
  water_absorption: string | null;
  slip_resistance: string | null;
  frost_resistance: string | null;
  breaking_strength: string | null;
  abrasion_resistance: string | null;
  chemical_resistance: string | null;
  stain_resistance: string | null;
  pieces_per_box: number | null;
  sqm_per_box: number | null;
  box_weight_kg: number | null;
  boxes_per_pallet: number | null;
  sqm_per_pallet: number | null;
  status: ProductStatus;
  sort_order: number;
  seo_title_en: string | null;
  seo_description_en: string | null;
  seo_title_sv: string | null;
  seo_description_sv: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductImageRow = {
  id: string;
  product_id: string;
  role: ProductImageRole;
  url: string | null;
  storage_path: string | null;
  alt_en: string | null;
  alt_sv: string | null;
  sort_order: number;
  width: number | null;
  height: number | null;
  source_type: ProductImageSourceType | null;
  application_type: string | null;
  generation_model: string | null;
  reference_sku: string | null;
  created_at: string;
};

export type ProductDocumentRow = {
  id: string;
  product_id: string;
  type: ProductDocumentType;
  title: string;
  file_url: string | null;
  storage_path: string | null;
  language: DocumentLanguage;
  created_at: string;
};

export type WebsiteSettingsRow = {
  id: string;
  singleton: boolean;
  company_name: string | null;
  company_email: string | null;
  company_phone: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  default_meta_title: string | null;
  default_meta_description: string | null;
  created_at: string;
  updated_at: string;
};

export type TeamMemberRow = {
  id: string;
  name: string;
  position_en: string | null;
  position_sv: string | null;
  email: string | null;
  phone: string | null;
  image_url: string | null;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ContentBlockRow = {
  id: string;
  key: string;
  locale: "en" | "sv";
  heading: string | null;
  body: string | null;
  eyebrow: string | null;
  cta_label: string | null;
  cta_url: string | null;
  image_url: string | null;
  updated_at: string;
};

export type AdminUserRow = {
  user_id: string;
  role: "admin" | "editor";
  created_at: string;
};

type Row = ProductRow | ProductImageRow | ProductDocumentRow | WebsiteSettingsRow | TeamMemberRow | ContentBlockRow | AdminUserRow;

/** A hand-authored temporary shape that can be replaced by Supabase-generated types later. */
export type AdminDatabase = {
  public: {
    Tables: {
      products: { Row: ProductRow; Insert: Partial<ProductRow>; Update: Partial<ProductRow>; Relationships: [] };
      product_images: { Row: ProductImageRow; Insert: Partial<ProductImageRow>; Update: Partial<ProductImageRow>; Relationships: [] };
      product_documents: { Row: ProductDocumentRow; Insert: Partial<ProductDocumentRow>; Update: Partial<ProductDocumentRow>; Relationships: [] };
      website_settings: { Row: WebsiteSettingsRow; Insert: Partial<WebsiteSettingsRow>; Update: Partial<WebsiteSettingsRow>; Relationships: [] };
      team_members: { Row: TeamMemberRow; Insert: Partial<TeamMemberRow>; Update: Partial<TeamMemberRow>; Relationships: [] };
      content_blocks: { Row: ContentBlockRow; Insert: Partial<ContentBlockRow>; Update: Partial<ContentBlockRow>; Relationships: [] };
      admin_users: { Row: AdminUserRow; Insert: Partial<AdminUserRow>; Update: Partial<AdminUserRow>; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: { product_status: ProductStatus; product_image_role: ProductImageRole; product_document_type: ProductDocumentType };
    CompositeTypes: Record<string, never>;
  };
};

export type AdminRow = Row;
