import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Facebook, Instagram, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@shared/siteConfig";

function Logo({ compact = false }: { compact?: boolean }) {
  if (SITE_CONFIG.brand.logoUrl) {
    return (
      <img
        src={SITE_CONFIG.brand.logoUrl}
        alt={`${SITE_CONFIG.company.name} logo`}
        className={compact ? "h-8 w-auto" : "h-10 w-auto"}
      />
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 font-heading text-lg font-bold text-white">
        {SITE_CONFIG.company.name.slice(0, 1)}
      </div>
      {!compact && (
        <span className="font-heading text-lg font-bold tracking-wide text-white">
          {SITE_CONFIG.company.name}
        </span>
      )}
    </div>
  );
}

function navItems() {
  return [
    ...SITE_CONFIG.servicePaths.map((path) => ({ href: `/services/${path.slug}`, label: path.title })),
    { href: "/reviews", label: "Reviews" },
    { href: "/contact", label: "Contact" },
  ];
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const items = navItems();

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-black/90 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${SITE_CONFIG.company.name} home`}>
          <Logo />
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-white/80 md:flex">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-white">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${SITE_CONFIG.contact.phone}`}
            className="flex items-center gap-2 text-sm font-semibold text-green-400 transition-colors hover:text-green-300"
          >
            <Phone className="h-4 w-4" />
            <span>{SITE_CONFIG.contact.phone}</span>
          </a>
          <Link href={SITE_CONFIG.callsToAction.primaryHref}>
            <Button className="bg-green-600 font-semibold text-white hover:bg-green-700">
              {SITE_CONFIG.callsToAction.primaryLabel}
            </Button>
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white md:hidden"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-black md:hidden">
          <div className="container space-y-2 py-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <Link href={SITE_CONFIG.callsToAction.primaryHref} onClick={() => setOpen(false)}>
              <Button className="mt-2 w-full bg-green-600 font-semibold text-white hover:bg-green-700">
                {SITE_CONFIG.callsToAction.primaryLabel}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black py-12">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Logo compact />
            <p className="mt-4 text-sm text-white/50">{SITE_CONFIG.company.tagline}</p>
            <p className="mt-1 text-sm text-white/50">{SITE_CONFIG.company.serviceAreaSummary}</p>
          </div>

          <div>
            <h4 className="mb-3 font-semibold text-white">Services</h4>
            <div className="space-y-2">
              {SITE_CONFIG.servicePaths.map((path) => (
                <Link
                  key={path.id}
                  href={`/services/${path.slug}`}
                  className="block text-sm text-white/60 transition-colors hover:text-white"
                >
                  {path.title}
                </Link>
              ))}
              <Link href="/reviews" className="block text-sm text-white/60 transition-colors hover:text-white">
                Reviews
              </Link>
              <Link href="/contact" className="block text-sm text-white/60 transition-colors hover:text-white">
                Contact Us
              </Link>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-semibold text-white">Contact</h4>
            <div className="space-y-3">
              <a href={`tel:${SITE_CONFIG.contact.phone}`} className="flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white">
                <Phone className="h-4 w-4" /> {SITE_CONFIG.contact.phone}
              </a>
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white">
                <Mail className="h-4 w-4" /> {SITE_CONFIG.contact.email}
              </a>
              <div className="flex items-center gap-2 text-sm text-white/60">
                <MapPin className="h-4 w-4" /> {SITE_CONFIG.contact.location}
              </div>
              <div className="flex items-center gap-3 pt-2 text-white/50">
                <a href={SITE_CONFIG.social.instagramUrl || "#social-coming-soon"} className="transition-colors hover:text-white" aria-label="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href={SITE_CONFIG.social.facebookUrl || "#social-coming-soon"} className="transition-colors hover:text-white" aria-label="Facebook">
                  <Facebook className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-8 text-center text-xs text-white/40">
          &copy; {new Date().getFullYear()} {SITE_CONFIG.company.legalName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children, className = "bg-black" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`min-h-screen ${className}`}>
      <SiteNav />
      {children}
      <SiteFooter />
    </div>
  );
}

export { Logo };
