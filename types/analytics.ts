export type AnalyticsEvent =
  | "quote_started" | "quote_submitted" | "quote_success" | "quote_error"
  | "contact_started" | "contact_submitted" | "contact_success" | "contact_error"
  | "product_viewed" | "product_drawer_opened" | "application_viewed"
  | "application_drawer_opened" | "sample_requested" | "collection_viewed"
  | "language_changed" | "email_clicked" | "phone_clicked" | "menu_opened"
  | "request_pricing_click" | "request_sample_click" | "rfq_submit_success" | "rfq_submit_error";

export type AnalyticsMetadata = {
  locale?: "en" | "sv";
  page?: string;
  product?: string;
  collection?: string;
  application?: string;
  cta_location?: string;
  form_type?: "quote" | "contact" | "sample";
};
