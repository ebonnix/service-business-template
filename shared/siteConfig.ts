export type ServicePathIcon = "snowflake" | "hammer" | "truck" | "wrench" | "home" | "tree";

export interface ServicePathConfig {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  cardDescription: string;
  heroImage: string;
  icon: ServicePathIcon;
}

export interface ServiceCategoryConfig {
  id: string;
  pathId: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  galleryImages: string[];
  sortOrder: number;
  isActive: boolean;
}

export interface ReviewSeedConfig {
  name: string;
  rating: number;
  text: string;
  service?: string;
}

export interface SiteConfig {
  company: {
    name: string;
    legalName: string;
    tagline: string;
    sloganWords: string[];
    description: string;
    serviceAreaSummary: string;
  };
  contact: {
    phone: string;
    email: string;
    location: string;
    serviceAreas: string[];
  };
  callsToAction: {
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  brand: {
    colors: {
      background: string;
      foreground: string;
      accent: string;
      accentDark: string;
      muted: string;
      surface: string;
    };
    logoUrl: string;
    heroImage: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
    url: string;
  };
  credibilityStats: Array<{
    label: string;
    value: string;
    description: string;
  }>;
  servicePaths: ServicePathConfig[];
  serviceCategories: ServiceCategoryConfig[];
  reviews: ReviewSeedConfig[];
  social: {
    instagramUrl?: string;
    facebookUrl?: string;
    showComingSoon: boolean;
  };
  admin: {
    defaultPasswordHint: string;
  };
}

export const SITE_CONFIG: SiteConfig = {
  company: {
    name: "Your Service Company",
    legalName: "Your Service Company LLC",
    tagline: "Reliable local service for homes, businesses, and properties.",
    sloganWords: ["LOCAL", "RELIABLE", "PROFESSIONAL"],
    description:
      "A modern service business website template built for contractors, trades, home services, property services, and local operators who need a polished bid-generation site.",
    serviceAreaSummary: "Serving your city and surrounding communities",
  },
  contact: {
    phone: "555-555-1234",
    email: "hello@yourcompany.com",
    location: "Your City, State",
    serviceAreas: ["Primary Service Area", "Nearby Community", "Regional Market"],
  },
  callsToAction: {
    primaryLabel: "Get Bid Now",
    primaryHref: "/contact",
    secondaryLabel: "View Services",
    secondaryHref: "#services",
  },
  brand: {
    colors: {
      background: "#050505",
      foreground: "#ffffff",
      accent: "#22c55e",
      accentDark: "#166534",
      muted: "#6b7280",
      surface: "#111827",
    },
    logoUrl: "",
    heroImage:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=80",
  },
  seo: {
    title: "Your Service Company | Local Service Business Template",
    description:
      "A reusable service business website template with configurable service paths, admin-managed categories, reviews, bid requests, and photo uploads.",
    keywords: ["service business", "contractor", "local services", "free estimate", "bid request"],
    url: "https://www.yourcompany.com",
  },
  credibilityStats: [
    {
      label: "Years in Business",
      value: "10+",
      description: "Established local experience customers can trust.",
    },
    {
      label: "Team & Equipment",
      value: "Professional",
      description: "Prepared crews, tools, and equipment for dependable work.",
    },
    {
      label: "Service Areas",
      value: "Local + Regional",
      description: "Clear coverage for nearby towns, neighborhoods, and properties.",
    },
  ],
  servicePaths: [
    {
      id: "path-one",
      slug: "property-services",
      title: "Property Services",
      shortTitle: "Property",
      description:
        "Outdoor, seasonal, and property-maintenance services that keep homes, businesses, and communities operating smoothly.",
      cardDescription: "Maintenance, site work, seasonal services, and property support",
      heroImage:
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80",
      icon: "truck",
    },
    {
      id: "path-two",
      slug: "construction-services",
      title: "Construction Services",
      shortTitle: "Construction",
      description:
        "Interior, exterior, repair, remodel, and build services presented in a clean category grid with image galleries.",
      cardDescription: "Repairs, remodels, builds, installations, and specialty trade work",
      heroImage:
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1400&q=80",
      icon: "hammer",
    },
  ],
  serviceCategories: [
    {
      id: "seasonal-maintenance",
      pathId: "path-one",
      slug: "seasonal-maintenance",
      name: "Seasonal Maintenance",
      description:
        "Recurring seasonal services, property checks, cleanup, and preventative work tailored to your market.",
      image:
        "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80",
      galleryImages: [
        "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80",
      ],
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "site-work",
      pathId: "path-one",
      slug: "site-work",
      name: "Site Work",
      description:
        "Preparation, grading, cleanup, hauling, and property-improvement services for residential or commercial clients.",
      image:
        "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80",
      galleryImages: [
        "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80",
      ],
      sortOrder: 2,
      isActive: true,
    },
    {
      id: "repairs",
      pathId: "path-two",
      slug: "repairs",
      name: "Repairs",
      description:
        "General repair and improvement services with configurable copy, category images, and optional gallery examples.",
      image:
        "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=900&q=80",
      galleryImages: [
        "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=900&q=80",
      ],
      sortOrder: 3,
      isActive: true,
    },
    {
      id: "remodeling",
      pathId: "path-two",
      slug: "remodeling",
      name: "Remodeling",
      description:
        "Interior or exterior remodeling services that can be renamed for kitchens, decks, concrete, roofing, landscaping, or any trade.",
      image:
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
      galleryImages: [
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
      ],
      sortOrder: 4,
      isActive: true,
    },
  ],
  reviews: [
    {
      name: "Example Customer",
      rating: 5,
      text: "Professional, responsive, and easy to work with from the first call through project completion.",
      service: "Property Services",
    },
    {
      name: "Sample Homeowner",
      rating: 5,
      text: "The crew communicated clearly, showed up when promised, and delivered quality work.",
      service: "Construction Services",
    },
  ],
  social: {
    instagramUrl: "",
    facebookUrl: "",
    showComingSoon: true,
  },
  admin: {
    defaultPasswordHint: "Set ADMIN_PASSWORD in your environment before launch.",
  },
};

export function getServicePathBySlug(slug: string) {
  return SITE_CONFIG.servicePaths.find((path) => path.slug === slug);
}

export function getServiceCategoriesByPath(pathId: string) {
  return SITE_CONFIG.serviceCategories
    .filter((category) => category.pathId === pathId && category.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
