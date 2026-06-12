import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ImageIcon, Lock, Plus, Save, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageShell } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import { SITE_CONFIG } from "@shared/siteConfig";

type AdminTab = "categories" | "reviews";

type CategoryFormState = {
  id?: number;
  pathId: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  galleryText: string;
  sortOrder: number;
  isActive: boolean;
};

const emptyCategoryForm = (): CategoryFormState => ({
  pathId: SITE_CONFIG.servicePaths[0]?.id || "primary",
  slug: "",
  name: "",
  description: "",
  image: "",
  galleryText: "",
  sortOrder: 0,
  isActive: true,
});

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export default function Admin() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("categories");

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState("");
  const [newService, setNewService] = useState("");

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>(emptyCategoryForm);

  const reviewsQuery = trpc.reviews.adminList.useQuery({ password }, { enabled: authenticated, retry: false });
  const categoriesQuery = trpc.services.adminList.useQuery({ password }, { enabled: authenticated, retry: false });

  useEffect(() => {
    const invalidPassword = reviewsQuery.error?.message?.includes("Invalid admin password") || categoriesQuery.error?.message?.includes("Invalid admin password");
    if (invalidPassword && authenticated) {
      setAuthenticated(false);
      toast.error("Invalid admin password.");
    }
  }, [authenticated, reviewsQuery.error, categoriesQuery.error]);

  const deleteReview = trpc.reviews.delete.useMutation({
    onSuccess: () => {
      toast.success("Review deleted.");
      reviewsQuery.refetch();
    },
    onError: () => toast.error("Failed to delete review."),
  });

  const addReview = trpc.reviews.adminAdd.useMutation({
    onSuccess: () => {
      toast.success("Review added.");
      setNewName("");
      setNewRating(5);
      setNewText("");
      setNewService("");
      setShowReviewForm(false);
      reviewsQuery.refetch();
    },
    onError: () => toast.error("Failed to add review."),
  });

  const addCategory = trpc.services.adminAdd.useMutation({
    onSuccess: () => {
      toast.success("Service category added.");
      setCategoryForm(emptyCategoryForm());
      setShowCategoryForm(false);
      categoriesQuery.refetch();
    },
    onError: () => toast.error("Failed to add service category. Confirm your database is configured and the slug is unique."),
  });

  const updateCategory = trpc.services.adminUpdate.useMutation({
    onSuccess: () => {
      toast.success("Service category updated.");
      setCategoryForm(emptyCategoryForm());
      setShowCategoryForm(false);
      categoriesQuery.refetch();
    },
    onError: () => toast.error("Failed to update service category."),
  });

  const deleteCategory = trpc.services.adminDelete.useMutation({
    onSuccess: () => {
      toast.success("Service category deleted.");
      categoriesQuery.refetch();
    },
    onError: () => toast.error("Failed to delete service category."),
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      toast.error("Please enter the admin password.");
      return;
    }
    setAuthenticated(true);
  };

  const handleReviewDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this review?")) {
      deleteReview.mutate({ id, password });
    }
  };

  const handleReviewAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newText.trim()) {
      toast.error("Name and review text are required.");
      return;
    }
    addReview.mutate({ password, name: newName.trim(), rating: newRating, text: newText.trim(), service: newService.trim() || undefined });
  };

  const startCategoryAdd = () => {
    setCategoryForm(emptyCategoryForm());
    setShowCategoryForm(true);
  };

  const startCategoryEdit = (category: any) => {
    if (typeof category.id !== "number") {
      toast.error("This placeholder category can be viewed but not edited until a database is connected.");
      return;
    }
    setCategoryForm({
      id: category.id,
      pathId: category.pathId,
      slug: category.slug,
      name: category.name,
      description: category.description,
      image: category.image,
      galleryText: (category.galleryImages || []).join("\n"),
      sortOrder: category.sortOrder || 0,
      isActive: category.isActive !== false,
    });
    setShowCategoryForm(true);
  };

  const handleCategoryDelete = (category: any) => {
    if (typeof category.id !== "number") {
      toast.error("This placeholder category can be viewed but not deleted until a database is connected.");
      return;
    }
    if (confirm(`Delete ${category.name}?`)) {
      deleteCategory.mutate({ id: category.id, password });
    }
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim() || !categoryForm.description.trim() || !categoryForm.image.trim()) {
      toast.error("Name, description, and primary image are required.");
      return;
    }

    const galleryImages = categoryForm.galleryText.split("\n").map((value) => value.trim()).filter(Boolean);
    const payload = {
      password,
      pathId: categoryForm.pathId,
      slug: categoryForm.slug.trim() || slugify(categoryForm.name),
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
      image: categoryForm.image.trim(),
      galleryImages,
      sortOrder: Number(categoryForm.sortOrder) || 0,
      isActive: categoryForm.isActive,
    };

    if (categoryForm.id) {
      updateCategory.mutate({ id: categoryForm.id, ...payload });
    } else {
      addCategory.mutate(payload);
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <div className="mx-4 w-full max-w-md">
          <div className="rounded-xl border border-white/10 bg-gray-900 p-8">
            <div className="mb-6 flex items-center gap-3">
              <Lock className="h-6 w-6 text-green-400" />
              <h1 className="font-heading text-2xl font-bold text-white">Admin Panel</h1>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm text-white/70">Password</label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                <p className="mt-2 text-xs text-white/40">Set a secure password with the ADMIN_PASSWORD environment variable.</p>
              </div>
              <Button type="submit" className="w-full bg-green-600 text-white hover:bg-green-700">Login</Button>
            </form>
            <Link href="/" className="mt-4 block text-center text-sm text-white/40 transition-colors hover:text-white/60">Back to website</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PageShell className="bg-gray-950">
      <div className="pt-24 pb-16">
        <div className="container max-w-6xl">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-green-400 transition-colors hover:text-green-300">
            <ArrowLeft className="h-4 w-4" /> Back to Website
          </Link>

          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-green-400">Protected dashboard</p>
              <h1 className="font-heading text-3xl font-bold text-white">Admin Panel</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant={activeTab === "categories" ? "default" : "outline"} onClick={() => setActiveTab("categories")} className={activeTab === "categories" ? "bg-green-600 text-white hover:bg-green-700" : "border-white/20 text-white/70"}>Service Categories</Button>
              <Button variant={activeTab === "reviews" ? "default" : "outline"} onClick={() => setActiveTab("reviews")} className={activeTab === "reviews" ? "bg-green-600 text-white hover:bg-green-700" : "border-white/20 text-white/70"}>Reviews</Button>
              <Button variant="outline" size="sm" onClick={() => { setAuthenticated(false); setPassword(""); }} className="border-white/20 text-white/60">Logout</Button>
            </div>
          </div>

          {activeTab === "categories" && (
            <section>
              <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-white">Service Categories</h2>
                  <p className="text-sm text-white/50">Create, edit, delete, sort, and attach multi-image galleries to category cards.</p>
                </div>
                <Button onClick={startCategoryAdd} className="bg-green-600 text-white hover:bg-green-700"><Plus className="mr-2 h-4 w-4" /> Add Category</Button>
              </div>

              {showCategoryForm && (
                <div className="mb-8 rounded-xl border border-green-500/20 bg-gray-900 p-6">
                  <h3 className="mb-4 font-semibold text-white">{categoryForm.id ? "Edit Service Category" : "Add Service Category"}</h3>
                  <form onSubmit={handleCategorySubmit} className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-sm text-white/70">Service Path</label>
                        <select value={categoryForm.pathId} onChange={(e) => setCategoryForm((current) => ({ ...current, pathId: e.target.value }))} className="h-10 w-full rounded-md border border-white/10 bg-gray-800 px-3 text-sm text-white">
                          {SITE_CONFIG.servicePaths.map((path) => (
                            <option key={path.id} value={path.id}>{path.title}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-sm text-white/70">Name</label>
                        <Input value={categoryForm.name} onChange={(e) => setCategoryForm((current) => ({ ...current, name: e.target.value, slug: current.slug || slugify(e.target.value) }))} placeholder="Emergency Repairs" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                      </div>
                      <div>
                        <label className="mb-1 block text-sm text-white/70">Slug</label>
                        <Input value={categoryForm.slug} onChange={(e) => setCategoryForm((current) => ({ ...current, slug: slugify(e.target.value) }))} placeholder="emergency-repairs" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                      </div>
                    </div>
                    <Textarea value={categoryForm.description} onChange={(e) => setCategoryForm((current) => ({ ...current, description: e.target.value }))} placeholder="Short description shown on the website" rows={3} className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-sm text-white/70">Primary Image URL</label>
                        <Input value={categoryForm.image} onChange={(e) => setCategoryForm((current) => ({ ...current, image: e.target.value }))} placeholder="https://images.unsplash.com/..." className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                      </div>
                      <div>
                        <label className="mb-1 block text-sm text-white/70">Sort Order</label>
                        <Input type="number" value={categoryForm.sortOrder} onChange={(e) => setCategoryForm((current) => ({ ...current, sortOrder: Number(e.target.value) }))} className="border-white/10 bg-gray-800 text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-white/70">Gallery Image URLs</label>
                      <Textarea value={categoryForm.galleryText} onChange={(e) => setCategoryForm((current) => ({ ...current, galleryText: e.target.value }))} placeholder="One image URL per line" rows={5} className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                    </div>
                    <label className="flex items-center gap-2 text-sm text-white/70">
                      <input type="checkbox" checked={categoryForm.isActive} onChange={(e) => setCategoryForm((current) => ({ ...current, isActive: e.target.checked }))} /> Active on public site
                    </label>
                    <div className="flex gap-2">
                      <Button type="submit" className="bg-green-600 text-white hover:bg-green-700"><Save className="mr-2 h-4 w-4" /> Save Category</Button>
                      <Button type="button" variant="outline" onClick={() => { setShowCategoryForm(false); setCategoryForm(emptyCategoryForm()); }} className="border-white/20 text-white/60">Cancel</Button>
                    </div>
                  </form>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {categoriesQuery.data?.map((category: any) => (
                  <article key={`${category.id}-${category.slug}`} className="rounded-xl border border-white/5 bg-gray-900 p-5">
                    <div className="flex gap-4">
                      <img src={category.image} alt={category.name} className="h-24 w-24 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-white">{category.name}</h3>
                          <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-400">{category.pathId}</span>
                          {!category.isActive && <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs text-red-300">Hidden</span>}
                        </div>
                        <p className="line-clamp-2 text-sm text-white/55">{category.description}</p>
                        <div className="mt-3 flex items-center gap-3 text-xs text-white/45">
                          <span className="inline-flex items-center gap-1"><ImageIcon className="h-3 w-3" /> {(category.galleryImages || []).length} gallery images</span>
                          <span>Sort: {category.sortOrder}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => startCategoryEdit(category)} className="border-white/20 text-white/70">Edit</Button>
                      <Button variant="outline" size="sm" onClick={() => handleCategoryDelete(category)} className="border-red-400/30 text-red-400 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === "reviews" && (
            <section>
              <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-white">Reviews</h2>
                  <p className="text-sm text-white/50">Manage testimonials shown in the Google-style review section.</p>
                </div>
                <Button onClick={() => setShowReviewForm(!showReviewForm)} className="bg-green-600 text-white hover:bg-green-700"><Plus className="mr-2 h-4 w-4" /> Add Review</Button>
              </div>

              {showReviewForm && (
                <div className="mb-8 rounded-xl border border-green-500/20 bg-gray-900 p-6">
                  <h3 className="mb-4 font-semibold text-white">Add New Review</h3>
                  <form onSubmit={handleReviewAdd} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Reviewer name" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                      <Input value={newService} onChange={(e) => setNewService(e.target.value)} placeholder="Service" className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm text-white/70">Rating</label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button key={star} type="button" onClick={() => setNewRating(star)}>
                            <Star className={`h-6 w-6 ${star <= newRating ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <Textarea value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="Review text" rows={3} className="border-white/10 bg-gray-800 text-white placeholder:text-white/30" />
                    <div className="flex gap-2">
                      <Button type="submit" className="bg-green-600 text-white hover:bg-green-700">Save Review</Button>
                      <Button type="button" variant="outline" onClick={() => setShowReviewForm(false)} className="border-white/20 text-white/60">Cancel</Button>
                    </div>
                  </form>
                </div>
              )}

              <div className="space-y-4">
                {reviewsQuery.data?.map((review: any) => (
                  <div key={review.id} className="flex items-start justify-between gap-4 rounded-xl border border-white/5 bg-gray-900 p-6">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-white">{review.name}</h3>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} className={`h-3 w-3 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}`} />
                          ))}
                        </div>
                        {review.service && <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs text-green-400">{review.service}</span>}
                      </div>
                      <p className="text-sm text-white/60">{review.text}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleReviewDelete(review.id)} className="shrink-0 border-red-400/30 text-red-400 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
                {reviewsQuery.data?.length === 0 && <p className="py-8 text-center text-white/40">No reviews yet.</p>}
              </div>
            </section>
          )}
        </div>
      </div>
    </PageShell>
  );
}
