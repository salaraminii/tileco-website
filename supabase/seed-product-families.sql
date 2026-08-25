-- Safe, idempotent family assignment. It never overwrites a manually managed family_key.
update public.products as product
set family_key = source.family_key
from (values
  ('anison-silver','anison'),('anison-gray','anison'),('cafu-silver','cafu'),('cafu-gray','cafu'),('cafu-grafito','cafu'),('london-gray','london'),('london-cream','london'),('marrica-silver','marrica'),('marrica-gray','marrica'),('marrica-grafito','marrica'),('sanches-silver','sanches'),('sanches-gray','sanches'),('pietra-a1','pietra'),('pietra-a2','pietra'),('pietra-a4','pietra'),('raphael-cream','raphael'),('raphael-silver','raphael'),('raphael-gray','raphael'),('raphael-grafito','raphael'),('zagalo-cream-rocky','zagalo'),('zagalo-silver-rocky','zagalo'),('zagalo-grafito-rocky','zagalo'),('tokyo-silver','tokyo'),('tokyo-gray','tokyo'),('tokyo-cream-75-150-cm','tokyo'),('tokyo-silver-75-150-cm','tokyo'),('tokyo-beige-80-120-cm','tokyo'),('kanzas-silver','kanzas'),('kanzas-silver-80-160-cm','kanzas'),('kanzas-cream-80-160-cm','kanzas'),('kanzas-grafito-80-160-cm','kanzas'),('kanzas-silver-stair','kanzas-stair'),('kanzas-silver-u-stair','kanzas-stair'),('falcon-cream-80-160-cm','falcon'),('falcon-silver-80-160-cm','falcon'),('falcon-gray-80-160-cm','falcon')
) as source(slug, family_key)
where product.slug = source.slug and product.family_key is null;
