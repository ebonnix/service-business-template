import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Mail, MapPin, Paperclip, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageShell } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import { SITE_CONFIG } from "@shared/siteConfig";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [service, setService] = useState(() => new URLSearchParams(window.location.search).get("service") || "");
  const [photos, setPhotos] = useState<File[]>([]);

  const { data: categories = SITE_CONFIG.serviceCategories } = trpc.services.list.useQuery(undefined, {
    initialData: SITE_CONFIG.serviceCategories,
  });

  const serviceOptions = useMemo(() => categories.map((category) => category.name), [categories]);
  const uploadPhoto = trpc.contact.uploadPhoto.useMutation();
  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => {
      toast.success("Bid request sent. We will get back to you soon.");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setService("");
      setPhotos([]);
    },
    onError: () => {
      toast.error("Failed to send your bid request. Please try again or call us directly.");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      const photoUrls: string[] = [];
      for (const file of photos) {
        const base64Data = await fileToBase64(file);
        const uploaded = await uploadPhoto.mutateAsync({
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          base64Data,
        });
        photoUrls.push(uploaded.url);
      }

      await submitContact.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        message: message.trim(),
        service: service.trim() || undefined,
        photoUrls,
      });
    } catch (error) {
      console.error(error);
      toast.error("Unable to upload photos or send the bid request. Please try again or call directly.");
    }
  };

  const isSubmitting = submitContact.isPending || uploadPhoto.isPending;

  return (
    <PageShell className="bg-gray-950">
      <section className="pt-24 pb-12">
        <div className="container">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-green-400 transition-colors hover:text-green-300">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <h1 className="mb-4 font-heading text-3xl font-bold text-white md:text-5xl">Request a Bid</h1>
          <p className="max-w-2xl text-lg text-white/70">
            Tell {SITE_CONFIG.company.name} about the work you need. Add project photos when helpful so the team can respond with better context.
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container">
          <div className="grid gap-8 lg:grid-cols-5">
            <aside className="space-y-6 lg:col-span-2">
              <div className="rounded-xl border border-white/5 bg-gray-900 p-6">
                <h2 className="mb-6 font-heading text-xl font-bold text-white">Get In Touch</h2>
                <div className="space-y-5">
                  <a href={`tel:${SITE_CONFIG.contact.phone}`} className="group flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
                      <Phone className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-white/50">Phone</p>
                      <p className="font-semibold text-white transition-colors group-hover:text-green-400">{SITE_CONFIG.contact.phone}</p>
                    </div>
                  </a>
                  <a href={`mailto:${SITE_CONFIG.contact.email}`} className="group flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
                      <Mail className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-white/50">Email</p>
                      <p className="font-semibold text-white transition-colors group-hover:text-green-400">{SITE_CONFIG.contact.email}</p>
                    </div>
                  </a>
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
                      <MapPin className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-white/50">Location</p>
                      <p className="font-semibold text-white">{SITE_CONFIG.contact.location}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-green-500/20 bg-gradient-to-br from-green-900/20 to-gray-900 p-6">
                <div className="mb-3 flex items-center gap-3">
                  <Paperclip className="h-6 w-6 text-green-400" />
                  <span className="rounded-full border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">Photo Upload</span>
                </div>
                <p className="mb-1 font-semibold text-white">Attach photos to improve the request</p>
                <p className="text-sm text-white/50">This template uploads images to the project storage service and stores the resulting URLs with each contact submission.</p>
              </div>
            </aside>

            <main className="lg:col-span-3">
              <div className="rounded-xl border border-white/10 bg-gray-900 p-8">
                <h2 className="mb-6 font-heading text-xl font-bold text-white">Bid Request Details</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm text-white/70">Name *</label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" required />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-white/70">Email *</label>
                      <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" required />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm text-white/70">Phone</label>
                      <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="555-555-1234" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-white/70">Service Interest</label>
                      <input
                        list="service-options"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        placeholder="Select or type a service"
                        className="flex h-10 w-full rounded-md border border-white/10 bg-gray-800 px-3 py-2 text-sm text-white placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                      />
                      <datalist id="service-options">
                        {serviceOptions.map((option) => (
                          <option key={option} value={option} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm text-white/70">Project Photos</label>
                    <Input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 10))}
                      className="border-white/10 bg-gray-800 text-white file:mr-4 file:rounded-md file:border-0 file:bg-green-600 file:px-3 file:py-1 file:text-sm file:font-semibold file:text-white"
                    />
                    <p className="mt-1 text-xs text-white/40">Up to 10 photos. Use compressed images for best performance.</p>
                    {photos.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/60">
                        {photos.map((file) => (
                          <span key={`${file.name}-${file.size}`} className="rounded-full border border-white/10 px-3 py-1">{file.name}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm text-white/70">Message *</label>
                    <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about the project, timeline, location, access details, and any important notes..." rows={6} className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" required />
                  </div>

                  <Button type="submit" disabled={isSubmitting} className="w-full bg-green-600 font-semibold text-white hover:bg-green-700">
                    <Send className="mr-2 h-4 w-4" />
                    {isSubmitting ? "Sending..." : "Send Bid Request"}
                  </Button>
                </form>
              </div>
            </main>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
