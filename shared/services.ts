import { SITE_CONFIG, type ServiceCategoryConfig } from "./siteConfig";

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
}

function toLegacyServiceItem(category: ServiceCategoryConfig): ServiceItem {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    image: category.image,
    category: category.pathId,
  };
}

export const SERVICE_PATHS = SITE_CONFIG.servicePaths;
export const SERVICE_CATEGORIES = SITE_CONFIG.serviceCategories;

export const PLOWING_SERVICES: ServiceItem[] = SITE_CONFIG.serviceCategories
  .filter((category) => category.pathId === SITE_CONFIG.servicePaths[0]?.id)
  .map(toLegacyServiceItem);

export const CONSTRUCTION_SERVICES: ServiceItem[] = SITE_CONFIG.serviceCategories
  .filter((category) => category.pathId === SITE_CONFIG.servicePaths[1]?.id)
  .map(toLegacyServiceItem);

export const CONTACT_INFO = SITE_CONFIG.contact;

export const IMAGES = {
  logo: SITE_CONFIG.brand.logoUrl,
  heroPlow: SITE_CONFIG.servicePaths[0]?.heroImage || SITE_CONFIG.brand.heroImage,
  heroConstruction: SITE_CONFIG.servicePaths[1]?.heroImage || SITE_CONFIG.brand.heroImage,
  heroMountains: SITE_CONFIG.brand.heroImage,
};
