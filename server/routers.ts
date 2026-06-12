import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { notifyOwner } from "./_core/notification";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  createContactSubmission,
  createReview,
  createServiceCategory,
  deleteReview,
  deleteServiceCategory,
  getAllReviews,
  getAllServiceCategories,
  getPublicReviews,
  getServiceCategories,
  updateServiceCategory,
} from "./db";
import { storagePut } from "./storage";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "change-me";

function requireAdmin(password: string) {
  if (password !== ADMIN_PASSWORD) {
    throw new Error("Invalid admin password");
  }
}

const serviceCategoryInput = z.object({
  pathId: z.string().min(1).max(120),
  slug: z.string().min(1).max(160),
  name: z.string().min(1).max(255),
  description: z.string().min(1).max(5000),
  image: z.string().min(1).max(2000),
  galleryImages: z.array(z.string().min(1).max(2000)).max(20).default([]),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  services: router({
    list: publicProcedure.query(async () => {
      return getServiceCategories();
    }),

    adminList: publicProcedure
      .input(z.object({ password: z.string() }))
      .query(async ({ input }) => {
        requireAdmin(input.password);
        return getAllServiceCategories();
      }),

    adminAdd: publicProcedure
      .input(serviceCategoryInput.extend({ password: z.string() }))
      .mutation(async ({ input }) => {
        requireAdmin(input.password);
        const { password: _password, ...data } = input;
        await createServiceCategory(data);
        return { success: true };
      }),

    adminUpdate: publicProcedure
      .input(serviceCategoryInput.partial().extend({ id: z.number().int(), password: z.string() }))
      .mutation(async ({ input }) => {
        requireAdmin(input.password);
        const { id, password: _password, ...data } = input;
        await updateServiceCategory(id, data);
        return { success: true };
      }),

    adminDelete: publicProcedure
      .input(z.object({ id: z.number().int(), password: z.string() }))
      .mutation(async ({ input }) => {
        requireAdmin(input.password);
        await deleteServiceCategory(input.id);
        return { success: true };
      }),
  }),

  reviews: router({
    list: publicProcedure.query(async () => {
      return getPublicReviews();
    }),

    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        rating: z.number().int().min(1).max(5),
        text: z.string().min(1).max(2000),
        service: z.string().max(255).optional(),
      }))
      .mutation(async ({ input }) => {
        await createReview({
          name: input.name,
          rating: input.rating,
          text: input.text,
          service: input.service || null,
          isPrePopulated: 0,
        });
        await notifyOwner({
          title: "New Review Submitted",
          content: `${input.name} left a ${input.rating}-star review: "${input.text.substring(0, 100)}..."`,
        });
        return { success: true };
      }),

    adminList: publicProcedure
      .input(z.object({ password: z.string() }))
      .query(async ({ input }) => {
        requireAdmin(input.password);
        return getAllReviews();
      }),

    adminAdd: publicProcedure
      .input(z.object({
        password: z.string(),
        name: z.string().min(1).max(255),
        rating: z.number().int().min(1).max(5),
        text: z.string().min(1).max(2000),
        service: z.string().max(255).optional(),
      }))
      .mutation(async ({ input }) => {
        requireAdmin(input.password);
        await createReview({
          name: input.name,
          rating: input.rating,
          text: input.text,
          service: input.service || null,
          isPrePopulated: 0,
        });
        return { success: true };
      }),

    delete: publicProcedure
      .input(z.object({
        id: z.number(),
        password: z.string(),
      }))
      .mutation(async ({ input }) => {
        requireAdmin(input.password);
        await deleteReview(input.id);
        return { success: true };
      }),
  }),

  contact: router({
    uploadPhoto: publicProcedure
      .input(z.object({
        fileName: z.string().min(1).max(255),
        mimeType: z.string().min(1).max(120),
        base64Data: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const base64 = input.base64Data.includes(",") ? input.base64Data.split(",").pop() || "" : input.base64Data;
        const safeFileName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
        const buffer = Buffer.from(base64, "base64");
        const uploaded = await storagePut(`contact-photos/${Date.now()}-${safeFileName}`, buffer, input.mimeType);
        return uploaded;
      }),

    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        email: z.string().email().max(320),
        phone: z.string().max(30).optional(),
        message: z.string().min(1).max(5000),
        service: z.string().max(255).optional(),
        photoUrls: z.array(z.string().max(1000)).max(10).optional(),
      }))
      .mutation(async ({ input }) => {
        await createContactSubmission({
          name: input.name,
          email: input.email,
          phone: input.phone || null,
          message: input.message,
          service: input.service || null,
          photoUrls: input.photoUrls?.length ? JSON.stringify(input.photoUrls) : null,
        });
        await notifyOwner({
          title: "New Bid Request Submitted",
          content: `From: ${input.name} (${input.email})\nPhone: ${input.phone || "N/A"}\nService: ${input.service || "N/A"}\nPhotos: ${input.photoUrls?.length || 0}\n\nMessage: ${input.message.substring(0, 200)}`,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
