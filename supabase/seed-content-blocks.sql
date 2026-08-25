-- TileCo public content seed. Safe to run manually in Supabase SQL Editor.
-- It inserts only missing (key, locale) records and never overwrites CMS edits.
insert into public.content_blocks (key, locale, eyebrow, heading, body, cta_label, cta_url, image_url)
values
  ('homepage.hero', 'en', null, 'Porcelain surfaces for considered architecture.', 'Selected formats for interiors, commercial spaces and outdoor environments across Northern Europe.', null, null, null),
  ('homepage.hero', 'sv', null, 'Porslinsytor för genomtänkt arkitektur.', 'Utvalda format för interiörer, kommersiella miljöer och utomhusprojekt i norra Europa.', null, null, null),
  ('homepage.professional-buyers', 'en', 'For professional buyers', 'Built around professional procurement.', 'From product selection and samples to technical documentation, commercial coordination and shipment planning, TileCo is structured around the needs of professional buyers.', null, null, null),
  ('homepage.professional-buyers', 'sv', 'För professionella köpare', 'Utformat för professionella inköp.', 'Från produkturval och prover till teknisk dokumentation, kommersiell samordning och leveransplanering är TileCo utformat kring professionella köpares behov.', null, null, null),
  ('homepage.architectural-inspiration', 'en', 'Architectural inspiration', 'Surfaces that extend beyond the room.', null, null, null, '/images/tile-lobby-hero.webp'),
  ('homepage.architectural-inspiration', 'sv', 'Arkitektonisk inspiration', 'Ytor som sträcker sig bortom rummet.', null, null, null, '/images/tile-lobby-hero.webp'),
  ('homepage.purchasing-process', 'en', 'Purchasing process', 'A direct, considered way to buy.', null, null, null, null),
  ('homepage.purchasing-process', 'sv', 'Inköpsprocess', 'Ett tydligt och genomtänkt sätt att köpa.', null, null, null, null),
  ('homepage.final-cta', 'en', 'Start a conversation', 'Planning a project or wholesale order?', 'Tell us what you are sourcing and we’ll help identify suitable surfaces, formats and commercial options.', 'Request a quote', '/request-quote', null),
  ('homepage.final-cta', 'sv', 'Starta en dialog', 'Planerar ni ett projekt eller en grossistorder?', 'Berätta vad ni söker så hjälper vi er att identifiera lämpliga ytor, format och kommersiella alternativ.', 'Begär offert', '/sv/request-quote', null),
  ('about.intro', 'en', 'About TileCo', 'A sourcing partner for architectural tile.', 'TileCo connects selected porcelain and ceramic production with professional buyers in Northern Europe. Our focus is material selection, procurement clarity, documentation, logistics coordination and long-term business relationships.', null, null, null),
  ('about.intro', 'sv', 'Om TileCo', 'En sourcingpartner för arkitektoniskt kakel.', 'TileCo kopplar utvald produktion av porslin och keramik till professionella köpare i norra Europa. Vårt fokus är materialval, tydliga inköp, dokumentation, logistiksamordning och långsiktiga affärsrelationer.', null, null, null),
  ('buyers.intro', 'en', 'For professional buyers', 'From material selection to commercial delivery.', 'TileCo supports professional buyers sourcing porcelain and ceramic surfaces for wholesale, project and distribution requirements.', null, null, null),
  ('buyers.intro', 'sv', 'För professionella inköpare', 'Från materialval till kommersiell leverans.', 'TileCo stödjer professionella inköpare som söker porslins- och keramikytor för grossistverksamhet, projekt och distribution.', null, null, null),
  ('contact.intro', 'en', 'Get in touch', 'Let’s discuss your next tile requirement.', 'Tell us what you’re sourcing and we’ll help you identify suitable products, specifications and commercial options.', null, null, null),
  ('contact.intro', 'sv', 'Kontakta oss', 'Låt oss diskutera ert nästa kakel- eller klinkerbehov.', 'Berätta vad ni söker så hjälper vi er att identifiera lämpliga produkter, specifikationer och kommersiella alternativ.', null, null, null)
on conflict (key, locale) do nothing;
