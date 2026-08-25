import type { TileProduct } from "../../data/tile-products";
import { resolveProductApplicationImages, type ApplicationImageSource } from "./application-images";

export type ProductUseCase = {
  id: string;
  titleEn: string;
  titleSv: string;
  descriptionEn: string;
  descriptionSv: string;
  applicationEn: string;
  applicationSv: string;
  image: string;
  imageSource: ApplicationImageSource;
  imagePosition?: string;
  sizeLabel: string;
};

type UseCaseInput = Omit<ProductUseCase, "id" | "sizeLabel" | "imageSource">;

const image = {
  bathroom: "/images/application-bathroom.webp",
  hospitality: "/images/application-hospitality.webp",
  kitchen: "/images/application-kitchen.webp",
  outdoor: "/images/application-outdoor.webp",
  lobby: "/images/architectural-lobby-porcelain.webp",
  architectural: "/images/tile-lobby-hero.webp",
} as const;

const sizeLabelFor = (product: TileProduct) => product.marketingSize === "Not confirmed" ? "Format on request" : product.marketingSize;
const makeUseCases = (product: TileProduct, cases: [UseCaseInput, UseCaseInput]): ProductUseCase[] => { const images = resolveProductApplicationImages(product); return cases.map((useCase, index) => ({ ...useCase, image: images[index].url, imageSource: images[index].source, id: `${product.slug}-${index + 1}`, sizeLabel: sizeLabelFor(product) })); };

export function getProductUseCases(product: TileProduct): ProductUseCase[] {
  if (product.category === "outdoor" || product.thicknessMm === 20) return makeUseCases(product, [
    { titleEn: "Architectural terrace", titleSv: "Arkitektonisk terrass", applicationEn: "Outdoor", applicationSv: "Utomhus", image: image.outdoor, descriptionEn: "An inspirational terrace setting for specifying this format as an outdoor surface.", descriptionSv: "En inspirerande terrassmiljö för att visuellt specificera detta format utomhus." },
    { titleEn: "Exterior walkway", titleSv: "Utomhusgång", applicationEn: "Outdoor", applicationSv: "Utomhus", image: image.outdoor, imagePosition: "left center", descriptionEn: "A visual reference for a composed exterior route and arrival area.", descriptionSv: "En visuell referens för en genomtänkt utomhusgång och entréyta." },
  ]);

  if (product.category === "facade") return makeUseCases(product, [
    { titleEn: "Exterior facade", titleSv: "Exteriör fasad", applicationEn: "Facade", applicationSv: "Fasad", image: image.outdoor, imagePosition: "right center", descriptionEn: "An inspirational exterior elevation showing a calm, architectural surface rhythm.", descriptionSv: "En inspirerande exteriör fasad med ett lugnt, arkitektoniskt ytraster." },
    { titleEn: "Architectural cladding", titleSv: "Arkitektonisk beklädnad", applicationEn: "Facade", applicationSv: "Fasad", image: image.outdoor, imagePosition: "right top", descriptionEn: "A visual reference for material-led cladding in a contemporary building composition.", descriptionSv: "En visuell referens för materialdriven beklädnad i en samtida byggnadskomposition." },
  ]);

  if (product.category === "stair") return makeUseCases(product, [
    { titleEn: "Residential stair", titleSv: "Bostadstrappa", applicationEn: "Stair", applicationSv: "Trappa", image: image.architectural, descriptionEn: "An inspirational interior reference for a considered stair sequence and adjoining surfaces.", descriptionSv: "En inspirerande interiör referens för ett genomtänkt trapplopp och angränsande ytor." },
    { titleEn: "Commercial staircase", titleSv: "Kommersiell trappa", applicationEn: "Stair", applicationSv: "Trappa", image: image.lobby, descriptionEn: "A visual reference for a professional circulation setting with architectural material continuity.", descriptionSv: "En visuell referens för en professionell kommunikationsyta med arkitektonisk materialkontinuitet." },
  ]);

  if (product.category === "pool") return makeUseCases(product, [
    { titleEn: "Pool surround", titleSv: "Poolomgivning", applicationEn: "Pool", applicationSv: "Pool", image: image.outdoor, descriptionEn: "An inspirational exterior setting for considering a coordinated poolside surface.", descriptionSv: "En inspirerande utomhusmiljö för att överväga en samordnad yta runt poolen." },
    { titleEn: "Wet-area concept", titleSv: "Våtrumskoncept", applicationEn: "Pool", applicationSv: "Pool", image: image.bathroom, descriptionEn: "A visual reference for a calm wet-area material concept.", descriptionSv: "En visuell referens för ett lugnt materialkoncept i våtrum." },
  ]);

  if (product.category === "large-format" || (product.lengthCm ?? 0) >= 150) return makeUseCases(product, [
    { titleEn: "Architectural feature wall", titleSv: "Arkitektonisk fondvägg", applicationEn: "Wall", applicationSv: "Vägg", image: image.bathroom, descriptionEn: "An inspirational wall composition that lets the large format read with a restrained joint rhythm.", descriptionSv: "En inspirerande väggkomposition där det stora formatet får framträda med ett återhållet fogmönster." },
    { titleEn: "Reception surface", titleSv: "Receptionsyta", applicationEn: "Commercial", applicationSv: "Kommersiellt", image: image.lobby, descriptionEn: "A visual reference for a large-scale surface in a reception or hospitality setting.", descriptionSv: "En visuell referens för en storskalig yta i en receptions- eller hotellmiljö." },
  ]);

  if ((product.lengthCm ?? 0) >= 120) return makeUseCases(product, [
    { titleEn: "Premium bathroom wall", titleSv: "Badrumsvägg i premiumklass", applicationEn: "Bathroom", applicationSv: "Badrum", image: image.bathroom, descriptionEn: "An inspirational bathroom wall composition for this elongated format.", descriptionSv: "En inspirerande badrumsvägg för detta avlånga format." },
    { titleEn: "Architectural feature wall", titleSv: "Arkitektonisk fondvägg", applicationEn: "Wall", applicationSv: "Vägg", image: image.architectural, descriptionEn: "A visual reference for a composed feature wall with a measured material rhythm.", descriptionSv: "En visuell referens för en komponerad fondvägg med ett avvägt materialmönster." },
  ]);

  return makeUseCases(product, [
    { titleEn: "Scandinavian bathroom floor", titleSv: "Skandinaviskt badrumsgolv", applicationEn: "Bathroom", applicationSv: "Badrum", image: image.bathroom, descriptionEn: "An inspirational bathroom setting for a calm, continuous floor surface with a restrained grout rhythm.", descriptionSv: "En inspirerande badrumsmiljö för en lugn, sammanhängande golvyta med återhållet fogmönster." },
    { titleEn: "Commercial lobby", titleSv: "Kommersiell lobby", applicationEn: "Commercial", applicationSv: "Kommersiellt", image: image.hospitality, descriptionEn: "A visual reference for a composed circulation and reception area.", descriptionSv: "En visuell referens för en genomtänkt kommunikations- och receptionsyta." },
  ]);
}
