import { Link } from "wouter";
import { ChevronRight, Facebook, Hammer, Home as HomeIcon, Instagram, MessageSquare, Snowflake, Star, Truck, Wrench, TreePine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import { SITE_CONFIG, type ServicePathIcon } from "@shared/siteConfig";

const iconMap: Record<ServicePathIcon, typeof Truck> = {
  snowflake: Snowflake,
  hammer: Hammer,
  truck: Truck,
  wrench: Wrench,
  home: HomeIcon,
  tree: TreePine,
};

export default function Home() {
  const { data: categories = SITE_CONFIG.serviceCategories } = trpc.services.list.useQuery(undefined, {
    initialData: SITE_CONFIG.serviceCategories,
  });
  const { data: reviews = SITE_CONFIG.reviews } = trpc.reviews.list.useQuery(undefined, {
    initialData: SITE_CONFIG.reviews as any,
  });

  return (
    <PageShell className="bg-black">
      <section className="relative flex min-h-screen flex-col items-center justify-center pt-16">
        <div className="absolute inset-0">
          <img
            src={SITE_CONFIG.brand.heroImage}
            alt={`${SITE_CONFIG.company.name} service area`}
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black" />
        </div>

        <div className="container relative z-10 py-20 text-center">
          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-2xl border border-green-500/30 bg-green-500/10 font-heading text-5xl font-bold text-white shadow-2xl shadow-green-950/40 md:h-32 md:w-32 md:text-6xl">
            {SITE_CONFIG.brand.logoUrl ? (
              <img src={SITE_CONFIG.brand.logoUrl} alt={`${SITE_CONFIG.company.name} logo`} className="h-full w-full object-contain" />
            ) : (
              SITE_CONFIG.company.name.slice(0, 1)
            )}
          </div>

          <h1 className="font-heading text-4xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl">
            {SITE_CONFIG.company.name}
          </h1>
          <div className="mb-4 mt-6 flex flex-wrap items-center justify-center gap-3 md:gap-6">
            {SITE_CONFIG.company.sloganWords.map((word, index) => (
              <span key={word} className="flex items-center gap-3 md:gap-6">
                <span className={index === 1 ? "font-heading text-lg font-bold tracking-wider text-green-400 md:text-2xl lg:text-3xl" : "font-heading text-lg font-bold tracking-wider text-white/85 md:text-2xl lg:text-3xl"}>
                  {word}
                </span>
                {index < SITE_CONFIG.company.sloganWords.length - 1 && <span className="text-2xl text-green-500 md:text-3xl">&bull;</span>}
              </span>
            ))}
          </div>
          <p className="mx-auto mb-10 max-w-3xl text-base text-white/65 md:text-lg">
            {SITE_CONFIG.company.description}
          </p>

          <div className="mb-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={SITE_CONFIG.callsToAction.primaryHref}>
              <Button size="lg" className="bg-green-600 px-8 font-semibold text-white hover:bg-green-700">
                {SITE_CONFIG.callsToAction.primaryLabel}
              </Button>
            </Link>
            <a href="#services" className="inline-flex items-center gap-2 rounded-md border border-white/15 px-6 py-3 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-white">
              {SITE_CONFIG.callsToAction.secondaryLabel} <ChevronRight className="h-4 w-4" />
            </a>
          </div>

          <div id="services" className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
            {SITE_CONFIG.servicePaths.map((path) => {
              const Icon = iconMap[path.icon] || Wrench;
              return (
                <Link key={path.id} href={`/services/${path.slug}`}>
                  <div className="group relative cursor-pointer overflow-hidden rounded-xl border border-white/10 transition-all duration-300 hover:border-green-500/50">
                    <div className="relative aspect-[16/10]">
                      <img src={path.heroImage} alt={path.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-left">
                      <div className="mb-2 flex items-center gap-3">
                        <Icon className="h-6 w-6 text-green-400" />
                        <h2 className="font-heading text-xl font-bold text-white md:text-2xl">{path.title}</h2>
                      </div>
                      <p className="mb-3 text-sm text-white/70">{path.cardDescription}</p>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-400 transition-all group-hover:gap-2">
                        View Services <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-gray-950 py-14">
        <div className="container">
          <div className="grid gap-4 md:grid-cols-3">
            {SITE_CONFIG.credibilityStats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/5 bg-black/50 p-6 text-center">
                <p className="font-heading text-3xl font-bold text-white">{stat.value}</p>
                <p className="mt-1 font-semibold text-green-400">{stat.label}</p>
                <p className="mt-2 text-sm text-white/55">{stat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-black py-16">
        <div className="container">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-green-400">Admin-manageable categories</p>
              <h2 className="mt-2 font-heading text-3xl font-bold text-white md:text-4xl">Service Category Preview</h2>
              <p className="mt-3 max-w-2xl text-white/60">
                Add, edit, remove, and reorder categories from the admin panel. Each category can include a primary image plus a multi-image gallery.
              </p>
            </div>
            <Link href="/admin" className="text-sm font-semibold text-green-400 hover:text-green-300">
              Admin Panel <ChevronRight className="inline h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 4).map((category) => (
              <div key={category.id} className="overflow-hidden rounded-xl border border-white/10 bg-gray-950">
                <img src={category.image} alt={category.name} className="h-40 w-full object-cover" />
                <div className="p-5">
                  <h3 className="font-heading text-lg font-bold text-white">{category.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-white/60">{category.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-green-500/20 bg-gradient-to-r from-green-950/40 to-black py-10">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/20">
              <MessageSquare className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-lg font-semibold text-white">Bid requests with photo upload</p>
              <p className="text-sm text-white/50">Customers can send project details and attach photos from the contact page.</p>
            </div>
          </div>
          <Link href="/contact">
            <Button className="bg-green-600 font-semibold text-white hover:bg-green-700">Start a Bid Request</Button>
          </Link>
        </div>
      </section>

      <section className="bg-gray-950 py-16">
        <div className="container">
          <div className="mb-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-green-400">Google-style reputation section</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-white md:text-4xl">5-Star Customer Reviews</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {reviews.slice(0, 2).map((review: any, index: number) => (
              <div key={`${review.name}-${index}`} className="rounded-xl border border-white/10 bg-black p-6">
                <div className="mb-3 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className={`h-4 w-4 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}`} />
                  ))}
                </div>
                <p className="text-white/70">“{review.text}”</p>
                <p className="mt-4 font-semibold text-white">{review.name}</p>
                {review.service && <p className="text-sm text-green-400">{review.service}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {SITE_CONFIG.social.showComingSoon && (
        <section id="social-coming-soon" className="bg-black py-16">
          <div className="container text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-green-400">Social media</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-white md:text-4xl">Instagram + Facebook Coming Soon</h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/60">
              Connect active profiles in the config file, or keep this polished coming-soon section until the business is ready to post project photos and updates.
            </p>
            <div className="mt-6 flex justify-center gap-4 text-white/50">
              <Instagram className="h-8 w-8" />
              <Facebook className="h-8 w-8" />
            </div>
          </div>
        </section>
      )}
    </PageShell>
  );
}
