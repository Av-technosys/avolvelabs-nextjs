"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ImagePlus, LoaderCircle, Save, X } from "lucide-react";
import { toast } from "sonner";
import { compressBannerImage } from "@/lib/images/compress-banner";
import { saveCaseStudyAction } from "@/helpers/admin/case-study-actions";
import { emptyCaseStudy, slugify, validateCaseStudyFields, type AdminCaseStudy, type CaseStudyCategory, type CaseStudyFields } from "./case-study-fields";

const BlogEditor = dynamic(() => import("../blogs/BlogEditor"), { ssr: false, loading: () => <div aria-label="Loading editor" className="h-[420px] rounded-xl bg-muted motion-safe:animate-pulse" /> });

type FormErrors = Partial<Record<keyof CaseStudyFields, string>>;

function Field({ id, label, error, children, optional = false }: { id: string; label: string; error?: string; children: ReactNode; optional?: boolean }) {
  return <div className="min-w-0">
    <label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}{!optional && <span aria-hidden="true" className="ml-1 text-red-600">*</span>}</label>
    {children}
    {error && <p id={`${id}-error`} role="alert" className="mt-2 text-xs leading-5 text-red-600">{error}</p>}
  </div>;
}

export default function CaseStudyForm({ initialCaseStudy, categories }: { initialCaseStudy?: AdminCaseStudy; categories: CaseStudyCategory[] }) {
  const existing = initialCaseStudy;
  const caseStudyId = existing?.id;
  const [initial] = useState<CaseStudyFields>(() => existing ? { title: existing.title, slug: existing.slug, categoryId: existing.categoryId, description: existing.description, customDetails: existing.customDetails, highlights: existing.highlights, reviewText: existing.reviewText, reviewerName: existing.reviewerName, reviewerCompany: existing.reviewerCompany, mainBannerImage: existing.mainBannerImage, metaTitle: existing.metaTitle, metaDescription: existing.metaDescription, content: existing.content, isDraft: existing.isDraft } : { ...emptyCaseStudy });
  const [values, setValues] = useState<CaseStudyFields>(initial);
  const [editorVersion, setEditorVersion] = useState(0);
  const [manualSlug, setManualSlug] = useState(Boolean(caseStudyId));
  const [errors, setErrors] = useState<FormErrors>({});
  const [readingImage, setReadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const imageFile = useRef<File | null>(null);
  const savingRef = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const imageCompression = useRef<AbortController | null>(null);
  const [imageSize, setImageSize] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const allowNavigation = useRef(false);
  const router = useRouter();
  const dirty = readingImage || JSON.stringify(values) !== JSON.stringify(initial);

  useEffect(() => () => imageCompression.current?.abort(), []);

  useEffect(() => {
    if (!dirty && !saving) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      if (allowNavigation.current) return;
      event.preventDefault(); event.returnValue = "";
    }
    function confirmLink(event: MouseEvent) {
      if (allowNavigation.current || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (savingRef.current) { event.preventDefault(); event.stopPropagation(); return; }
      if (anchor.href === window.location.href || (anchor.pathname === window.location.pathname && anchor.hash)) return;
      if (dirty && !window.confirm("Discard unsaved case study changes?")) { event.preventDefault(); event.stopPropagation(); }
      else allowNavigation.current = true;
    }
    function confirmSubmit(event: SubmitEvent) {
      if (event.target === form.current || allowNavigation.current) return;
      if (savingRef.current || (dirty && !window.confirm("Discard unsaved case study changes?"))) {
        event.preventDefault(); event.stopPropagation();
      } else allowNavigation.current = true;
    }
    const navigation = (window as Window & { navigation?: EventTarget }).navigation;
    function confirmHistory(event: Event) {
      const transition = event as Event & { navigationType?: string };
      if (transition.navigationType !== "traverse" || allowNavigation.current) return;
      if (savingRef.current || (dirty && !window.confirm("Discard unsaved case study changes?"))) event.preventDefault();
      else allowNavigation.current = true;
    }
    function confirmPop(event: PopStateEvent) {
      if (navigation || allowNavigation.current) return;
      if (savingRef.current || (dirty && !window.confirm("Discard unsaved case study changes?"))) {
        event.stopImmediatePropagation(); history.forward();
      } else allowNavigation.current = true;
    }
    navigation?.addEventListener("navigate", confirmHistory);
    window.addEventListener("popstate", confirmPop, true);
    document.addEventListener("submit", confirmSubmit, true);
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", confirmLink, true);
    return () => {
      navigation?.removeEventListener("navigate", confirmHistory);
      window.removeEventListener("popstate", confirmPop, true);
      document.removeEventListener("submit", confirmSubmit, true);
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", confirmLink, true);
    };
  }, [dirty, saving]);

  function update<K extends keyof CaseStudyFields>(key: K, value: CaseStudyFields[K]) {
    allowNavigation.current = false;
    setSubmitError("");
    setValues(current => ({ ...current, [key]: value, ...(key === "title" && !manualSlug ? { slug: slugify(String(value)) } : {}) }));
    setErrors(current => ({ ...current, [key]: undefined }));
  }

  function cancel() {
    if (saving) return;
    if (dirty && !window.confirm("Discard unsaved case study changes?")) return;
    allowNavigation.current = true;
    router.push("/admin/case-studies");
  }

  async function selectImage(file?: File) {
    if (!file) return;
    imageCompression.current?.abort();
    const controller = new AbortController();
    imageCompression.current = controller;
    setReadingImage(true);
    try {
      const compressed = await compressBannerImage(file, controller.signal);
      const preview = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("The compressed image could not be read."));
        reader.readAsDataURL(compressed);
      });
      controller.signal.throwIfAborted();
      imageFile.current = compressed;
      update("mainBannerImage", preview);
      setImageSize(`${Math.ceil(compressed.size / 1000)} KB`);
      toast.success("Banner compressed and ready.", { id: "banner-image" });
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "This image could not be compressed.";
      setErrors(current => ({ ...current, mainBannerImage: message }));
      toast.error(message);
    } finally {
      if (imageCompression.current === controller) setReadingImage(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingRef.current || readingImage) return;
    const next = validateCaseStudyFields(values);
    if (!categories.some(category => category.id === values.categoryId)) next.categoryId = "Choose an available category.";
    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length) {
      toast.error("Please check the highlighted fields.", { description: Object.values(next)[0], id: "case-study-validation" });
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus());
      return;
    }
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) {
      if (key !== "mainBannerImage") data.set(key, (key === "customDetails" || key === "highlights") ? JSON.stringify(value) : String(value));
    }
    if (caseStudyId) data.set("id", caseStudyId);
    data.set("keepImage", String(Boolean(values.mainBannerImage)));
    if (imageFile.current) data.set("image", imageFile.current);
    savingRef.current = true;
    setSaving(true);
    try {
      const result = await saveCaseStudyAction(data);
      if (!result.success) {
        setErrors(result.errors ?? {});
        setSubmitError(result.message);
        toast.error(result.message);
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"], [data-save-error]')?.focus());
        return;
      }
      allowNavigation.current = true;
      toast.success(caseStudyId ? "Case study updated." : "Case study created.");
      if (!caseStudyId) {
        setValues({ ...emptyCaseStudy });
        setManualSlug(false);
        setEditorVersion(value => value + 1);
        imageFile.current = null;
        form.current?.reset();
      }
      router.replace("/admin/case-studies");
      router.refresh();
    } catch { setSubmitError("The connection was interrupted. Your details are still here. Please try again."); toast.error("The case study could not be saved. Your details are still here."); }
    finally { savingRef.current = false; setSaving(false); }
  }

  return <>
    <button type="button" onClick={cancel} disabled={saving} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft size={16} aria-hidden="true" />Back to case studies</button>
    <h1 className="text-2xl font-bold tracking-[-.6px] text-primary sm:text-3xl">{caseStudyId ? "Edit case study" : "Add case study"}</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">{caseStudyId ? "Update the case study details below." : "Fill in the details for your new case study."} Fields marked * are required.</p>
    <form ref={form} autoComplete="off" noValidate onSubmit={submit} className="mt-6 min-w-0">
      <fieldset disabled={saving} className="min-w-0 space-y-5 sm:space-y-7">
      <legend className="sr-only">Case study form</legend>
      <section aria-labelledby="case-study-details-heading" className="space-y-6 rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
        <h2 id="case-study-details-heading" className="text-lg font-bold text-primary">Case study details</h2>
        <Field id="case-study-title" label="Title" error={errors.title}><input id="case-study-title" maxLength={300} required value={values.title} onChange={event => update("title", event.target.value)} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "case-study-title-error" : undefined} className="h-11 w-full rounded-lg border border-border px-3 text-base sm:text-sm outline-none aria-invalid:border-red-400 focus:border-primary focus:ring-2 focus:ring-primary/10" /></Field>
        <Field id="case-study-slug" label="Slug" error={errors.slug}><input id="case-study-slug" maxLength={200} required value={values.slug} onChange={event => { setManualSlug(true); update("slug", event.target.value); }} aria-invalid={Boolean(errors.slug)} aria-describedby={`case-study-slug-hint${errors.slug ? " case-study-slug-error" : ""}`} className="h-11 w-full rounded-lg border border-border px-3 text-base sm:text-sm outline-none aria-invalid:border-red-400 focus:border-primary focus:ring-2 focus:ring-primary/10" /><p id="case-study-slug-hint" className="mt-2 break-all text-xs text-muted-foreground">Case study URL: /case-studies/{values.slug || "your-case-study-title"}</p></Field>
        <div className="grid min-w-0 gap-5 md:grid-cols-2 ">
          <Field id="case-study-category" label="Category" error={errors.categoryId}><select id="case-study-category" required value={values.categoryId} onChange={event => update("categoryId", event.target.value)} aria-invalid={Boolean(errors.categoryId)} aria-describedby={errors.categoryId ? "case-study-category-error" : undefined} className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base sm:text-sm outline-none aria-invalid:border-red-400 focus:border-primary focus:ring-2 focus:ring-primary/10"><option value="">Select category</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{!categories.length && <p className="mt-2 text-xs text-muted-foreground">Add a category using Manage Categories on the Case Studies page.</p>}</Field>
        </div>
        <Field id="case-study-description" label="Overview" error={errors.description}><textarea id="case-study-description" maxLength={2000} required rows={3} value={values.description} onChange={event => update("description", event.target.value)} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "case-study-description-error" : undefined} className="w-full resize-y rounded-lg border border-border px-3 py-3 text-base leading-6 outline-none focus:border-primary aria-invalid:border-red-400 sm:text-sm" /><p className="mt-2 text-xs text-muted-foreground">Overview shown above the banner and on case study listing cards.</p></Field>
        <Field id="case-study-banner" label="Main banner image" error={errors.mainBannerImage}>
          {values.mainBannerImage && <div className="relative mb-4 max-w-[720px] overflow-hidden rounded-xl border border-border/60"><Image src={values.mainBannerImage} alt="Case study banner preview" width={720} height={360} unoptimized className="max-h-72 w-full object-contain" /><button type="button" aria-label="Remove banner image" onClick={() => { imageCompression.current?.abort(); imageCompression.current = null; setImageSize(""); setReadingImage(false); imageFile.current = null; update("mainBannerImage", ""); if (fileInput.current) fileInput.current.value = ""; }} className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm hover:text-red-600"><X size={18} /></button></div>}
          <div className="flex flex-wrap items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"><ImagePlus size={21} aria-hidden="true" /></span><input ref={fileInput} id="case-study-banner" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => { selectImage(event.target.files?.[0]); event.target.value = ""; }} aria-invalid={Boolean(errors.mainBannerImage)} aria-describedby={`case-study-banner-hint${errors.mainBannerImage ? " case-study-banner-error" : ""}`} className="block min-w-0 max-w-full text-xs text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-secondary file:px-4 file:py-3 file:text-xs file:font-semibold file:text-primary" /></div>
          <p id="case-study-banner-hint" className="mt-3 text-xs leading-5 text-muted-foreground">JPG, PNG, WebP or GIF, up to 10 MB. Automatically compressed to WebP, 300 KB or less, before saving. Animated images use the first frame.</p>
          {imageSize && !readingImage && <p role="status" className="mt-2 text-xs text-primary">Compressed image: {imageSize}</p>}
          {readingImage && <p role="status" className="mt-2 text-xs text-primary">Compressing image…</p>}
        </Field>
        <div className="space-y-6 border-t border-border/60 pt-6">
          <Field id="case-study-meta-title" label="Meta title" optional error={errors.metaTitle}><input id="case-study-meta-title" maxLength={300} value={values.metaTitle} onChange={event => update("metaTitle", event.target.value)} aria-invalid={Boolean(errors.metaTitle)} aria-describedby={errors.metaTitle ? "case-study-meta-title-error" : undefined} className="h-11 w-full rounded-lg border border-border px-3 text-base sm:text-sm outline-none aria-invalid:border-red-400 focus:border-primary focus:ring-2 focus:ring-primary/10" /><div className="mt-2 flex flex-wrap justify-between gap-2 text-xs leading-5 text-muted-foreground"><p>Optional. Uses the case study title when empty.</p><span>{values.metaTitle.length} / 300 characters</span></div></Field>
          <Field id="case-study-meta-description" label="Meta description" optional error={errors.metaDescription}><textarea id="case-study-meta-description" maxLength={2000} rows={3} value={values.metaDescription} onChange={event => update("metaDescription", event.target.value)} aria-invalid={Boolean(errors.metaDescription)} aria-describedby={errors.metaDescription ? "case-study-meta-description-error" : undefined} className="w-full resize-y rounded-lg border border-border px-3 py-3 text-base sm:text-sm leading-6 outline-none aria-invalid:border-red-400 focus:border-primary focus:ring-2 focus:ring-primary/10" /><div className="mt-2 flex flex-wrap justify-between gap-2 text-xs leading-5 text-muted-foreground"><p>Optional. Uses the overview when empty.</p><span>{values.metaDescription.length} / 2,000 characters</span></div></Field>
          <div aria-label="Search appearance preview" className="rounded-xl border border-border bg-muted/50 p-4 sm:p-5">
            <p className="mb-3 text-xs font-semibold text-muted-foreground">Search appearance preview</p>
            <p className="break-all text-xs text-muted-foreground">Avolve Labs · /case-studies/{values.slug || "your-case-study-title"}</p>
            <p className="mt-2 break-words text-lg font-semibold leading-7 text-primary">{values.metaTitle || values.title || "Your search title"}</p>
            <p className="mt-1 break-words text-sm leading-6 text-muted-foreground">{values.metaDescription || values.description || "Your overview will appear here."}</p>
            <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Preview only. Search engines may choose a different title or summary.</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="custom-details-heading" className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="custom-details-heading" className="text-lg font-bold text-primary">Custom details</h2><button type="button" disabled={values.customDetails.length >= 6} onClick={() => update("customDetails", [...values.customDetails, { label: "", value: "" }])} className="min-h-10 rounded-lg border border-border px-4 text-sm font-semibold text-primary disabled:opacity-50">Add item</button></div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Add labels and values such as Client, Industry or Projects delivered. Up to 6 items, shown in this order. Leave empty to hide the card.</p>
        <div className="mt-5 space-y-4">
          {values.customDetails.map((detail, index) => <div key={index} className="grid min-w-0 items-end gap-3 rounded-xl border border-border p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
            <label className="min-w-0 text-sm font-semibold">Label<input maxLength={100} value={detail.label} placeholder="Client" onChange={event => update("customDetails", values.customDetails.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} className="mt-2 h-11 w-full rounded-lg border border-border bg-card px-3 text-base font-normal outline-none focus:border-primary sm:text-sm" /></label>
            <label className="min-w-0 text-sm font-semibold">Value<textarea rows={2} maxLength={2000} value={detail.value} placeholder="Toshcon, 120+, 40%…" onChange={event => update("customDetails", values.customDetails.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} className="mt-2 min-h-11 w-full resize-y rounded-lg border border-border bg-card px-3 py-2 text-base font-normal outline-none focus:border-primary sm:text-sm" /></label>
            <button type="button" aria-label={`Remove item ${index + 1}`} onClick={() => update("customDetails", values.customDetails.filter((_, i) => i !== index))} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50">Remove</button>
          </div>)}
        </div>
        {errors.customDetails && <p data-invalid="true" tabIndex={-1} role="alert" className="mt-3 text-sm text-red-600">{errors.customDetails}</p>}
      </section>
      <section aria-labelledby="highlights-heading" className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="highlights-heading" className="text-lg font-bold text-primary">Highlights</h2><button type="button" onClick={() => update("highlights", [...values.highlights, { topic: "", text: "" }])} className="min-h-10 rounded-lg border border-border px-4 text-sm font-semibold text-primary disabled:opacity-50">Add highlight</button></div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Add as many highlights as needed, each with a topic and supporting text. Appears in this order after the banner image. Leave empty to hide this section.</p>
        <div className="mt-5 space-y-4">{values.highlights.map((highlight, index) => <div key={index} className="space-y-4 rounded-xl border border-border p-4">
          <label className="block text-sm font-semibold">Topic<input maxLength={200} value={highlight.topic} onChange={event => update("highlights", values.highlights.map((item, i) => i === index ? { ...item, topic: event.target.value } : item))} className="mt-2 h-11 w-full rounded-lg border border-border bg-card px-3 text-base font-normal outline-none focus:border-primary sm:text-sm" /></label>
          <label className="block text-sm font-semibold">Text<textarea rows={3} maxLength={2000} value={highlight.text} onChange={event => update("highlights", values.highlights.map((item, i) => i === index ? { ...item, text: event.target.value } : item))} className="mt-2 w-full resize-y rounded-lg border border-border bg-card px-3 py-2 text-base font-normal leading-6 outline-none focus:border-primary sm:text-sm" /></label>
          <button type="button" aria-label={`Remove highlight ${index + 1}`} onClick={() => update("highlights", values.highlights.filter((_, i) => i !== index))} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50">Remove</button>
        </div>)}</div>
        {errors.highlights && <p data-invalid="true" tabIndex={-1} role="alert" className="mt-3 text-sm text-red-600">{errors.highlights}</p>}
      </section>
      <section aria-labelledby="case-study-content-heading" className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
        <h2 id="case-study-content-heading" className="mb-6 text-lg font-bold text-primary">Case study content</h2>
        <div>
          <p id="case-study-content-label" className="mb-3 text-sm font-semibold">Content <span aria-hidden="true" className="text-red-600">*</span></p>
          <BlogEditor key={`${caseStudyId ?? "new"}-${editorVersion}`} id="case-study-content" titleLabel="case study" value={values.content} onChange={content => update("content", content)} disabled={saving} error={errors.content} />
          {errors.content && <p id="case-study-content-error" role="alert" className="mt-2 text-xs leading-5 text-red-600">{errors.content}</p>}
        </div>
      </section>
      <section aria-labelledby="customer-review-heading" className="space-y-6 rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
        <div><h2 id="customer-review-heading" className="text-lg font-bold text-primary">Customer review</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Optional. Add the client&apos;s review, name and company. Leave all three fields empty to hide this section.</p></div>
        <Field id="case-study-review" label="Client review" optional error={errors.reviewText}><textarea id="case-study-review" rows={5} maxLength={5000} value={values.reviewText} onChange={event => update("reviewText", event.target.value)} aria-invalid={Boolean(errors.reviewText)} aria-describedby={errors.reviewText ? "case-study-review-error" : undefined} className="w-full resize-y rounded-lg border border-border bg-card px-3 py-3 text-base leading-6 outline-none focus:border-primary aria-invalid:border-red-400 sm:text-sm" /></Field>
        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          <Field id="case-study-reviewer-name" label="Client name" optional error={errors.reviewerName}><input id="case-study-reviewer-name" maxLength={150} value={values.reviewerName} onChange={event => update("reviewerName", event.target.value)} aria-invalid={Boolean(errors.reviewerName)} aria-describedby={errors.reviewerName ? "case-study-reviewer-name-error" : undefined} className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base outline-none focus:border-primary aria-invalid:border-red-400 sm:text-sm" /></Field>
          <Field id="case-study-reviewer-company" label="Company" optional error={errors.reviewerCompany}><input id="case-study-reviewer-company" maxLength={200} value={values.reviewerCompany} onChange={event => update("reviewerCompany", event.target.value)} aria-invalid={Boolean(errors.reviewerCompany)} aria-describedby={errors.reviewerCompany ? "case-study-reviewer-company-error" : undefined} className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base outline-none focus:border-primary aria-invalid:border-red-400 sm:text-sm" /></Field>
        </div>
      </section>
      <section aria-labelledby="case-study-status-heading" className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
        <h2 id="case-study-status-heading" className="mb-4 text-lg font-bold text-primary">Status</h2>
        <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={values.isDraft} onChange={event => update("isDraft", event.target.checked)} className="size-4 accent-primary" />Save as draft</label>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{values.isDraft ? "This case study will be saved as a draft." : "This case study will be marked as published in the database."}</p>
      </section>
      {submitError && <p data-save-error tabIndex={-1} role="alert" className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-700 outline-none">{submitError}</p>}
      <div className="flex flex-col-reverse gap-3 pb-6 sm:flex-row sm:items-center sm:justify-end"><button type="button" onClick={cancel} className="min-h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold hover:bg-muted/50">Cancel</button><button type="submit" disabled={readingImage || saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60">{saving || readingImage ? <LoaderCircle size={17} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Save size={17} aria-hidden="true" />}{saving ? "Saving…" : readingImage ? "Compressing image…" : "Save case study"}</button></div>
      </fieldset>
    </form>
  </>;
}
