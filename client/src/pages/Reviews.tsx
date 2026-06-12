import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Send, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageShell } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import { SITE_CONFIG } from "@shared/siteConfig";

export default function Reviews() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [service, setService] = useState("");
  const [hoverRating, setHoverRating] = useState(0);

  const { data: reviews = SITE_CONFIG.reviews as any, isLoading, refetch } = trpc.reviews.list.useQuery(undefined, {
    initialData: SITE_CONFIG.reviews as any,
  });
  const { data: categories = SITE_CONFIG.serviceCategories } = trpc.services.list.useQuery(undefined, {
    initialData: SITE_CONFIG.serviceCategories,
  });

  const serviceOptions = useMemo(() => categories.map((category) => category.name), [categories]);
  const submitReview = trpc.reviews.submit.useMutation({
    onSuccess: () => {
      toast.success("Thank you for your review.");
      setName("");
      setRating(5);
      setText("");
      setService("");
      refetch();
    },
    onError: () => {
      toast.error("Failed to submit review. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) {
      toast.error("Please fill in your name and review.");
      return;
    }
    submitReview.mutate({ name: name.trim(), rating, text: text.trim(), service: service.trim() || undefined });
  };

  const averageRating = reviews?.length
    ? (reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : "5.0";

  return (
    <PageShell className="bg-gray-950">
      <section className="pt-24 pb-12">
        <div className="container">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-green-400 transition-colors hover:text-green-300">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <h1 className="mb-4 font-heading text-3xl font-bold text-white md:text-5xl">Customer Reviews</h1>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <span className="text-2xl font-bold text-white">{averageRating}</span>
            <span className="text-white/50">({reviews?.length || 0} reviews)</span>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-white/60">Google-style 5-star section</span>
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="container">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse rounded-xl border border-white/5 bg-gray-900 p-6">
                  <div className="mb-4 h-4 w-1/3 rounded bg-gray-800" />
                  <div className="mb-2 h-3 w-full rounded bg-gray-800" />
                  <div className="h-3 w-2/3 rounded bg-gray-800" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {reviews?.map((review: any, index: number) => (
                <div key={review.id || `${review.name}-${index}`} className="rounded-xl border border-white/5 bg-gray-900 p-6">
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-white">{review.name}</h3>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mb-3 text-sm leading-relaxed text-white/70">{review.text}</p>
                  {review.service && (
                    <span className="inline-block rounded-full border border-green-500/20 bg-green-500/10 px-2 py-1 text-xs text-green-400">
                      {review.service}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="pb-16">
        <div className="container max-w-2xl">
          <div className="rounded-xl border border-white/10 bg-gray-900 p-8">
            <h2 className="mb-6 font-heading text-2xl font-bold text-white">Leave a Review</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-white/70">Your Name *</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer name" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" required />
              </div>
              <div>
                <label className="mb-1 block text-sm text-white/70">Rating *</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => setRating(star)} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} className="p-1" aria-label={`${star} star rating`}>
                      <Star className={`h-8 w-8 transition-colors ${star <= (hoverRating || rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-white/70">Service</label>
                <input
                  list="review-service-options"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder="Select or type a service"
                  className="flex h-10 w-full rounded-md border border-white/10 bg-gray-800 px-3 py-2 text-sm text-white placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                />
                <datalist id="review-service-options">
                  {serviceOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="mb-1 block text-sm text-white/70">Your Review *</label>
                <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={`Tell people about your experience with ${SITE_CONFIG.company.name}...`} rows={4} className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" required />
              </div>
              <Button type="submit" disabled={submitReview.isPending} className="w-full bg-green-600 font-semibold text-white hover:bg-green-700">
                <Send className="mr-2 h-4 w-4" />
                {submitReview.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
