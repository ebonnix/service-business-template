import { Link, useLocation } from "wouter";
import { ArrowLeft, Camera, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import { getServicePathBySlug, SITE_CONFIG } from "@shared/siteConfig";

export default function ServicePath() {
  const [location] = useLocation();
  const slug = location.split("/").filter(Boolean).pop() || "";
  const path = getServicePathBySlug(slug) || SITE_CONFIG.servicePaths[0];
  const { data: categories = SITE_CONFIG.serviceCategories } = trpc.services.list.useQuery(undefined, {
    initialData: SITE_CONFIG.serviceCategories,
  });
  const pathCategories = categories
    .filter((category) => category.pathId === path.id && category.isActive !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  return (
    <PageShell className="bg-black">
      <section className="relative pt-16">
        <div className="relative flex min-h-[55vh] items-center">
          <div className="absolute inset-0">
            <img src={path.heroImage} alt={path.title} className="h-full w-full object-cover opacity-35" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/50 to-black" />
          </div>
          <div className="container relative z-10 py-20">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-green-400 transition-colors hover:text-green-300">
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
            <h1 className="font-heading text-4xl font-bold text-white md:text-6xl">{path.title}</h1>
            <p className="mt-5 max-w-3xl text-lg text-white/65">{path.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact">
                <Button className="bg-green-600 font-semibold text-white hover:bg-green-700">
                  {SITE_CONFIG.callsToAction.primaryLabel}
                </Button>
              </Link>
              <a href={`tel:${SITE_CONFIG.contact.phone}`} className="inline-flex items-center justify-center rounded-md border border-white/15 px-5 py-2 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-white">
                Call {SITE_CONFIG.contact.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-green-400">Configurable category grid</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-white md:text-4xl">{path.shortTitle} Services</h2>
            <p className="mt-3 max-w-2xl text-white/60">
              Each category can be edited in the admin panel and can include a multi-image gallery for project examples, before-and-after photos, or seasonal work.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {pathCategories.map((category) => {
              const gallery = category.galleryImages?.length ? category.galleryImages : [category.image];
              return (
                <article key={category.id} className="overflow-hidden rounded-xl border border-white/10 bg-gray-950">
                  <img src={category.image} alt={category.name} className="h-56 w-full object-cover" />
                  <div className="p-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="font-heading text-xl font-bold text-white">{category.name}</h3>
                      <span className="inline-flex items-center gap-1 rounded-full border border-green-500/30 px-2 py-1 text-xs font-semibold text-green-400">
                        <Camera className="h-3 w-3" /> {gallery.length}
                      </span>
                    </div>
                    <p className="text-sm text-white/60">{category.description}</p>
                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {gallery.slice(0, 3).map((image, index) => (
                        <img key={`${category.id}-${image}-${index}`} src={image} alt={`${category.name} gallery ${index + 1}`} className="h-20 w-full rounded-lg object-cover" />
                      ))}
                    </div>
                    <Link href={`/contact?service=${encodeURIComponent(category.name)}`}>
                      <Button variant="outline" className="mt-5 w-full border-green-500/50 text-green-400 hover:bg-green-500/10 hover:text-green-300">
                        Request Bid <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {pathCategories.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-gray-950 p-8 text-center">
              <p className="text-white/70">No active categories have been configured for this service path yet.</p>
              <Link href="/admin" className="mt-4 inline-flex text-sm font-semibold text-green-400 hover:text-green-300">
                Add categories in the admin panel
              </Link>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
