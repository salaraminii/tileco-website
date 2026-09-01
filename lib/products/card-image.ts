import type { TileProduct } from "../../data/tile-products";

/** Resolve the approved full-bleed asset used by catalogue-style product cards. */
export function collectionCardImage(product: Pick<TileProduct, "images">) {
  const productImage = product.images.detail;
  if (productImage?.startsWith("/images/products/") && productImage.endsWith("/product-01.webp")) return productImage.replace(/\/product-01\.webp$/, "/collection-card.webp");

  const cardImage = product.images.card;
  if (cardImage?.startsWith("/images/products/") && cardImage.endsWith("/card.webp")) return cardImage.replace(/\/card\.webp$/, "/collection-card.webp");

  const primaryImage = product.images.primary;
  if (primaryImage.startsWith("/images/products/") && primaryImage.endsWith("/primary.webp")) return primaryImage.replace(/\/primary\.webp$/, "/collection-card.webp");

  return cardImage ?? primaryImage;
}
