export type AnalyticsEvent =
  | "quote_started" | "quote_submitted" | "quote_success" | "quote_error"
  | "contact_started" | "contact_submitted" | "contact_success" | "contact_error"
  | "product_viewed" | "product_drawer_opened" | "application_viewed"
  | "application_drawer_opened" | "sample_requested" | "collection_viewed"
  | "language_changed" | "email_clicked" | "phone_clicked" | "menu_opened"
  | "request_pricing_click" | "request_sample_click" | "rfq_submit_success" | "rfq_submit_error"
  | "product_view" | "product_variant_select" | "filter_apply";

export type AnalyticsMetadata = {
  locale?: "en" | "sv";
  page?: string;
  product?: string;
  collection?: string;
  application?: string;
  cta_location?: string;
  form_type?: "quote" | "contact" | "sample";
  product_slug?: string;
  product_name?: string;
  variant?: string;
  size?: string;
  inquiry_type?: string;
  project_type?: string;
  timeframe?: string;
  error_category?: "validation" | "network" | "server" | "unknown";
  family?: string;
  size_filter?: string;
  colour_filter?: string;
  application_filter?: string;
  surface_filter?: string;
  indoor_outdoor_filter?: string;
  result_count?: number;
};
