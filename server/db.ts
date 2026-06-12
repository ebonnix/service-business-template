import { asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  contactSubmissions,
  InsertContactSubmission,
  InsertReview,
  InsertServiceCategory,
  InsertUser,
  reviews,
  serviceCategories,
  users,
} from "../drizzle/schema";
import { SITE_CONFIG, type ServiceCategoryConfig } from "../shared/siteConfig";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export type PublicServiceCategory = {
  id: number | string;
  pathId: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  galleryImages: string[];
  sortOrder: number;
  isActive: boolean;
};

function configCategoryToPublic(category: ServiceCategoryConfig): PublicServiceCategory {
  return {
    ...category,
    galleryImages: category.galleryImages || [],
    isActive: category.isActive !== false,
  };
}

function rowToPublicCategory(row: typeof serviceCategories.$inferSelect): PublicServiceCategory {
  let galleryImages: string[] = [];
  try {
    galleryImages = row.galleryImages ? JSON.parse(row.galleryImages) : [];
  } catch {
    galleryImages = row.galleryImages ? row.galleryImages.split("\n").map((value) => value.trim()).filter(Boolean) : [];
  }

  return {
    id: row.id,
    pathId: row.pathId,
    slug: row.slug,
    name: row.name,
    description: row.description,
    image: row.image,
    galleryImages,
    sortOrder: row.sortOrder,
    isActive: row.isActive === 1,
  };
}

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// --- Reviews ---

export async function getPublicReviews() {
  const db = await getDb();
  if (!db) return SITE_CONFIG.reviews.map((review, id) => ({ ...review, id, createdAt: new Date(), isPrePopulated: 1 }));
  const rows = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  if (rows.length === 0) {
    return SITE_CONFIG.reviews.map((review, id) => ({ ...review, id, createdAt: new Date(), isPrePopulated: 1 }));
  }
  return rows;
}

export async function getAllReviews() {
  const db = await getDb();
  if (!db) return SITE_CONFIG.reviews.map((review, id) => ({ ...review, id, createdAt: new Date(), isPrePopulated: 1 }));
  return db.select().from(reviews).orderBy(desc(reviews.createdAt));
}

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(reviews).values(data);
}

export async function deleteReview(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(reviews).where(eq(reviews.id, id));
}

// --- Service Categories ---

async function ensureSeedServiceCategories() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(serviceCategories).limit(1);
  if (existing.length > 0) return;

  const seedRows: InsertServiceCategory[] = SITE_CONFIG.serviceCategories.map((category) => ({
    pathId: category.pathId,
    slug: category.slug,
    name: category.name,
    description: category.description,
    image: category.image,
    galleryImages: JSON.stringify(category.galleryImages || []),
    sortOrder: category.sortOrder,
    isActive: category.isActive ? 1 : 0,
  }));

  if (seedRows.length > 0) {
    await db.insert(serviceCategories).values(seedRows);
  }
}

export async function getServiceCategories(): Promise<PublicServiceCategory[]> {
  const db = await getDb();
  if (!db) return SITE_CONFIG.serviceCategories.map(configCategoryToPublic);
  await ensureSeedServiceCategories();
  const rows = await db.select().from(serviceCategories).where(eq(serviceCategories.isActive, 1)).orderBy(asc(serviceCategories.sortOrder));
  return rows.map(rowToPublicCategory);
}

export async function getAllServiceCategories(): Promise<PublicServiceCategory[]> {
  const db = await getDb();
  if (!db) return SITE_CONFIG.serviceCategories.map(configCategoryToPublic);
  await ensureSeedServiceCategories();
  const rows = await db.select().from(serviceCategories).orderBy(asc(serviceCategories.sortOrder));
  return rows.map(rowToPublicCategory);
}

export async function createServiceCategory(data: Omit<PublicServiceCategory, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(serviceCategories).values({
    pathId: data.pathId,
    slug: data.slug,
    name: data.name,
    description: data.description,
    image: data.image,
    galleryImages: JSON.stringify(data.galleryImages || []),
    sortOrder: data.sortOrder || 0,
    isActive: data.isActive ? 1 : 0,
  });
}

export async function updateServiceCategory(id: number, data: Partial<Omit<PublicServiceCategory, "id">>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateSet: Partial<InsertServiceCategory> = {};
  if (data.pathId !== undefined) updateSet.pathId = data.pathId;
  if (data.slug !== undefined) updateSet.slug = data.slug;
  if (data.name !== undefined) updateSet.name = data.name;
  if (data.description !== undefined) updateSet.description = data.description;
  if (data.image !== undefined) updateSet.image = data.image;
  if (data.galleryImages !== undefined) updateSet.galleryImages = JSON.stringify(data.galleryImages);
  if (data.sortOrder !== undefined) updateSet.sortOrder = data.sortOrder;
  if (data.isActive !== undefined) updateSet.isActive = data.isActive ? 1 : 0;

  await db.update(serviceCategories).set(updateSet).where(eq(serviceCategories.id, id));
}

export async function deleteServiceCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(serviceCategories).where(eq(serviceCategories.id, id));
}

// --- Contact Submissions ---

export async function createContactSubmission(data: InsertContactSubmission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(contactSubmissions).values(data);
}
