import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
  Send,
  Upload,
  AlertCircle,
  Clock,
  Sparkles,
  Paperclip,
  X,
  Mail,
  ArrowUpRight,
  Check,
} from "lucide-react";
import { formsApi } from "../services/api";
import { showToast, toast } from "../utils/toast";
import { useDeveloper } from "../context/DeveloperContext";
import { useAuth } from "../auth/AuthContext";
import { GithubIcon, LinkedinIcon } from "../components/icons";
import PortfolioFooter from "../components/PortfolioFooter";
import {
  DEFAULT_FORM_LAYOUT,
  buildInitialValues,
  getFieldSpanClass,
  getGridColumnsClass,
  isFieldVisible,
  validateFormValues,
} from "../utils/formRules";

const DEFAULT_CONTACT_FORM = {
  id: "form_contact",
  name: "Have a project in mind?",
  slug: "contact",
  description:
    "Tell me what you're trying to build, what problem you're solving, or even just the rough idea. We can figure out the technical direction together.",
  enabled: true,
  submitButtonText: "Send inquiry",
  successMessage:
    "Thank you for reaching out! I will review your project inquiry and reply promptly.",
  fields: [
    {
      id: "f_name",
      name: "name",
      label: "Name",
      type: "text",
      placeholder: "Jane Doe",
      required: true,
    },
    {
      id: "f_email",
      name: "email",
      label: "Email",
      type: "email",
      placeholder: "jane@example.com",
      required: true,
    },
    {
      id: "f_company",
      name: "company",
      label: "Company / Business (Optional)",
      type: "text",
      placeholder: "Acme Inc.",
      required: false,
    },
    {
      id: "f_project_type",
      name: "projectType",
      label: "Project Type",
      type: "select",
      options: [
        "New web application",
        "Full-stack MVP",
        "Mobile / React Native App",
        "UI/UX & Frontend Redesign",
        "API / Backend Architecture",
        "Other",
      ],
      required: false,
    },
    {
      id: "f_budget",
      name: "budget",
      label: "Approximate Budget",
      type: "select",
      options: [
        "Under ₹50k / Under $1k",
        "₹50k – ₹1.5L / $1k – $3k",
        "₹1.5L – ₹3L / $3k – $6k",
        "₹3L+ / $6k+",
        "Let's discuss",
      ],
      required: false,
    },
    {
      id: "f_timeline",
      name: "timeline",
      label: "Timeline",
      type: "select",
      options: ["ASAP", "2 – 4 weeks", "1 – 2 months", "3+ months", "Flexible"],
      required: false,
    },
    {
      id: "f_message",
      name: "message",
      label: "Project Description",
      type: "textarea",
      placeholder: "Tell me about your project...",
      required: true,
    },
  ],
};

function getFormCacheKey(slug) {
  return `portfolio_form_cache_${slug}`;
}

function getCachedForm(slug) {
  if (typeof window === "undefined" || !slug) return null;
  try {
    const raw = localStorage.getItem(getFormCacheKey(slug));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.data) {
        return parsed.data;
      }
    }
  } catch {}
  return null;
}

function setCachedForm(slug, data) {
  if (typeof window === "undefined" || !slug || !data) return;
  try {
    localStorage.setItem(
      getFormCacheKey(slug),
      JSON.stringify({ data, timestamp: Date.now() }),
    );
  } catch {}
}

function getInitialForm(slug) {
  const cached = getCachedForm(slug);
  if (cached) return cached;
  if (slug === "contact") return DEFAULT_CONTACT_FORM;
  return null;
}

export default function PublicFormPage() {
  const { developer } = useDeveloper();
  const { isAuthenticated } = useAuth();
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get("embed") === "true";
  const isAdminPreview =
    searchParams.get("preview") === "true" && isAuthenticated;

  const [form, setForm] = useState(() => getInitialForm(slug));
  const [loading, setLoading] = useState(() => !getInitialForm(slug));
  const [notFound, setNotFound] = useState(false);

  // Form values state
  const [values, setValues] = useState(() =>
    buildInitialValues(getInitialForm(slug)?.fields || []),
  );
  const [files, setFiles] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState("");
  const fileInputRefs = useRef({});

  const loadForm = useCallback(async () => {
    if (!slug) return;
    const initial = getInitialForm(slug);
    if (initial) {
      setForm(initial);
      setValues((prev) =>
        Object.keys(prev).length > 0
          ? prev
          : buildInitialValues(initial.fields),
      );
      setLoading(false);
    } else {
      setLoading(true);
    }
    setNotFound(false);

    try {
      let data = null;
      if (
        typeof window !== "undefined" &&
        window.__PREFETCHED_FORM_PROMISE__?.slug === slug
      ) {
        const prefetched = await window.__PREFETCHED_FORM_PROMISE__.promise;
        window.__PREFETCHED_FORM_PROMISE__ = null;
        if (prefetched?.success && prefetched?.data) {
          data = prefetched.data;
        }
      }

      if (!data) {
        data = await formsApi.getById(slug);
      }

      if (data) {
        setForm(data);
        setCachedForm(slug, data);
        setValues((prev) => ({
          ...buildInitialValues(data.fields),
          ...prev,
        }));
      } else if (slug === "contact") {
        setForm(DEFAULT_CONTACT_FORM);
      } else if (!initial) {
        setNotFound(true);
      }
    } catch {
      if (slug === "contact") {
        setForm((prev) => prev || DEFAULT_CONTACT_FORM);
      } else if (!initial) {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadForm();
  }, [loadForm]);

  const handleInputChange = (fieldName, val) => {
    setValues((prev) => ({ ...prev, [fieldName]: val }));
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  const handleFileChange = (fieldName, file) => {
    setFiles((prev) => ({ ...prev, [fieldName]: file }));
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  const removeFile = (fieldName) => {
    setFiles((prev) => {
      const copy = { ...prev };
      delete copy[fieldName];
      return copy;
    });
    if (fileInputRefs.current[fieldName]) {
      fileInputRefs.current[fieldName].value = "";
    }
  };

  const validate = () => {
    if (!form || !form.fields) return {};
    return validateFormValues(form.fields, values, files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !form) return;

    if (!form.enabled && isAdminPreview) {
      showToast.info(
        "Draft preview mode — publish this form to accept real submissions.",
      );
      return;
    }

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstError = Object.values(errors)[0];
      showToast.error(firstError);
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading("Submitting your response...", {
      id: "form-submit",
    });

    try {
      // Check if we need multipart form data (if files exist)
      const hasFiles = Object.keys(files).length > 0;
      let payload;

      if (hasFiles) {
        payload = new FormData();
        Object.entries(values).forEach(([k, v]) => {
          payload.append(k, typeof v === "boolean" ? String(v) : v || "");
        });
        Object.entries(files).forEach(([k, file]) => {
          if (file) {
            payload.append(k, file);
          }
        });
      } else {
        payload = { ...values };
      }

      const res = await formsApi.submit(form.slug || form.id, payload);

      // Reset form only on successful submission
      const reset = buildInitialValues(form.fields);
      setValues(reset);
      setFiles({});
      setFieldErrors({});
      setSubmitted(true);
      setSubmissionId(res?.submissionId || "");

      toast.success(
        res?.message ||
          form.successMessage ||
          "Your submission has been received successfully!",
        { id: toastId },
      );
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.message ||
        "Failed to submit form. Please try again.";
      toast.error(msg, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas text-primary flex items-center justify-center p-6 pt-24">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin text-action" />
          <span className="font-mono text-xs uppercase tracking-wider text-secondary">
            Loading Form...
          </span>
        </div>
      </div>
    );
  }

  // Not found state
  if (notFound || !form) {
    return (
      <div className="min-h-screen bg-canvas text-primary flex items-center justify-center p-6 pt-24">
        <div className="max-w-md w-full p-8 rounded-2xl border border-border bg-surface text-center shadow-lg">
          <span className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-red-500/10 text-red-600 border border-red-500/20">
            <AlertCircle size={22} />
          </span>
          <h2 className="font-serif text-2xl font-bold text-primary mb-2">
            Form Not Found
          </h2>
          <p className="text-sm text-secondary leading-relaxed mb-6">
            The requested form &quot;{slug}&quot; could not be found or may have
            been deleted.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-action bg-action px-5 py-2.5 font-mono text-xs font-semibold text-white hover:bg-action-hover transition-all no-underline"
          >
            <ArrowLeft size={14} />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </div>
    );
  }

  // Unpublished / Closed state (blocked for public visitors; Admin with ?preview=true can inspect)
  if (!form.enabled && !isAdminPreview) {
    return (
      <div className="min-h-screen bg-canvas text-primary flex items-center justify-center p-6 pt-24">
        <div className="max-w-md w-full p-8 rounded-2xl border border-border bg-surface text-center shadow-lg">
          <span className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-amber-500/10 text-amber-700 border border-amber-500/20">
            <Clock size={22} />
          </span>
          <h2 className="font-serif text-2xl font-bold text-primary mb-2">
            {form.name}
          </h2>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold bg-amber-500/10 text-amber-700 border border-amber-500/30 mb-4">
            Submissions Closed
          </div>
          <p className="text-sm text-secondary leading-relaxed mb-6">
            This form is currently paused and not accepting new responses.
            Please check back later or reach out directly.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-action bg-action px-5 py-2.5 font-mono text-xs font-semibold text-white hover:bg-action-hover transition-all no-underline"
          >
            <ArrowLeft size={14} />
            <span>Return to Portfolio</span>
          </Link>
        </div>
      </div>
    );
  }

  const inputBaseCls = (hasError) =>
    `w-full rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-primary placeholder:text-secondary/60 outline-none transition-colors ${
      hasError
        ? "border-red-500/80 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
        : "border-border focus:border-action focus:ring-2 focus:ring-action/15"
    } disabled:opacity-60 disabled:cursor-not-allowed`;

  return (
    <div className="min-h-screen bg-canvas text-primary flex flex-col justify-between">
      <div
        className={`flex-1 ${isEmbed ? "p-4" : "pt-24 sm:pt-28 pb-14 px-4 sm:px-6 lg:px-8"}`}
      >
        <div className={isEmbed ? "max-w-2xl mx-auto" : "max-w-6xl mx-auto"}>
          {!form.enabled && isAdminPreview && (
            <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-mono text-amber-800 flex items-center justify-between gap-3 flex-wrap">
              <span>
                <strong>Draft Preview (Admin Only):</strong> Public URL (
                <code>/form/{form.slug}</code>) is paused and hidden from
                visitors until published.
              </span>
            </div>
          )}
          <div
            className={
              isEmbed
                ? ""
                : "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            }
          >
            {/* Left Editorial Intro Column (shown in full-page mode) */}
            {!isEmbed && (
              <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium text-primary tracking-tight leading-[1.1]">
                  {form.name}
                </h1>
                {form.description && (
                  <p className="text-sm sm:text-base text-secondary leading-relaxed max-w-md">
                    {form.description}
                  </p>
                )}
                <div className="pt-5 border-t border-border/80 space-y-4">
                  {/* Email Link */}
                  {developer?.email && (
                    <div>
                      <a
                        href={`mailto:${developer.email}`}
                        className="inline-flex max-w-full items-center gap-2.5 border-b border-action pb-1.5 font-mono text-xs sm:text-[13px] text-primary no-underline transition-colors hover:text-action"
                      >
                        <Mail size={15} className="text-action shrink-0" />
                        <span className="break-all">{developer.email}</span>
                      </a>
                    </div>
                  )}

                  {/* LinkedIn & GitHub Links */}
                  <div className="flex flex-wrap items-center gap-3">
                    {developer?.linkedin && (
                      <a
                        href={developer.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 font-mono text-xs font-medium text-primary no-underline transition-all hover:border-action hover:text-action"
                      >
                        <LinkedinIcon size={14} />
                        <span>LinkedIn</span>
                        <ArrowUpRight size={12} className="text-secondary" />
                      </a>
                    )}
                    {developer?.github && (
                      <a
                        href={developer.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 font-mono text-xs font-medium text-primary no-underline transition-all hover:border-action hover:text-action"
                      >
                        <GithubIcon size={14} />
                        <span>GitHub</span>
                        <ArrowUpRight size={12} className="text-secondary" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Main Form Card Container */}
            <div
              className={`${
                isEmbed ? "" : "lg:col-span-7"
              } rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm relative overflow-hidden`}
            >
              {/* Subtle top accent bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-action/40 via-action to-action/40" />

              {submitted ? (
                /* Success confirmation screen */
                <div className="py-10 text-center animate-in fade-in zoom-in-95 duration-200">
                  <span className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
                    <CheckCircle2 size={32} />
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-primary mb-2">
                    Response Received
                  </h2>
                  <p className="text-sm text-secondary leading-relaxed max-w-md mx-auto mb-6">
                    {form.successMessage ||
                      "Thank you! Your response has been securely saved."}
                  </p>
                  {submissionId && (
                    <div className="font-mono text-[11px] text-secondary mb-8">
                      Submission ID:{" "}
                      <span className="text-primary font-semibold">
                        {submissionId}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setSubmissionId("");
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-action px-5 py-2.5 font-mono text-xs font-semibold text-white hover:bg-action-hover transition-all cursor-pointer"
                    >
                      <Send size={13} />
                      <span>Submit Another Response</span>
                    </button>
                    {!isEmbed && (
                      <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-alt px-5 py-2.5 font-mono text-xs font-semibold text-primary hover:border-action transition-all no-underline"
                      >
                        <span>Return to Home</span>
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                /* Active Form Inputs */
                <div>
                  {isEmbed && (
                    <div className="mb-6 border-b border-border pb-4">
                      <h1 className="font-serif text-2xl font-bold text-primary mb-1.5 tracking-tight">
                        {form.name}
                      </h1>
                      {form.description && (
                        <p className="text-sm text-secondary leading-relaxed">
                          {form.description}
                        </p>
                      )}
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmit}
                    className={getGridColumnsClass(
                      form.layout || DEFAULT_FORM_LAYOUT,
                    )}
                    noValidate
                  >
                    {(form.fields || []).map((f) => {
                      if (!isFieldVisible(f, values)) return null;
                      const error = fieldErrors[f.name];
                      const val = values[f.name];
                      const effectiveLayout =
                        form.layout || DEFAULT_FORM_LAYOUT;
                      const spanCls = f.style?.colSpan
                        ? getFieldSpanClass(f, effectiveLayout)
                        : f.style?.width
                          ? getFieldSpanClass(f, effectiveLayout)
                          : f.name === "name" ||
                              f.name === "email" ||
                              f.name === "projectType" ||
                              f.name === "budget"
                            ? "sm:col-span-1"
                            : "col-span-full";
                      const variant = f.style?.variant || "default";
                      const accent = f.style?.accentColor || "";
                      const radiusMap = {
                        none: "!rounded-none",
                        sm: "!rounded-md",
                        md: "!rounded-lg",
                        lg: "!rounded-xl",
                        full: "!rounded-full",
                      };
                      const heightMap = {
                        sm: "!py-1.5 !text-xs",
                        md: "!py-2.5 !text-sm",
                        lg: "!py-3.5 !text-base",
                      };
                      const alignMap = {
                        left: "text-left",
                        center: "text-center",
                        right: "text-right",
                      };
                      const marginMap = {
                        none: "",
                        sm: "mb-2",
                        md: "mb-4",
                        lg: "mb-6",
                      };
                      const radiusCls = radiusMap[f.style?.borderRadius] || "";
                      const heightCls = heightMap[f.style?.height] || "";
                      const alignCls =
                        alignMap[f.style?.align || "left"] || "text-left";
                      const marginCls =
                        marginMap[f.style?.marginBottom || "none"] || "";
                      const fieldInputCls = `${inputBaseCls(error)} ${radiusCls} ${heightCls} ${alignCls} ${
                        variant === "filled"
                          ? "!bg-surface-alt !border-transparent focus:!bg-canvas focus:!border-border"
                          : variant === "minimal"
                            ? "!rounded-none !border-0 !border-b !bg-transparent !px-1"
                            : ""
                      }`;

                      return (
                        <div
                          key={f.id || f.name}
                          className={`space-y-1.5 ${spanCls} ${alignCls} ${marginCls}`}
                        >
                          {/* Label & Required indicator */}
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`field_${f.name}`}
                              className="block text-xs font-semibold text-primary"
                            >
                              {f.label || f.name}{" "}
                              {f.required && (
                                <span className="text-action">*</span>
                              )}
                            </label>
                            {error && (
                              <span className="font-mono text-[10px] text-red-600 flex items-center gap-1">
                                <AlertCircle size={10} />
                                {error}
                              </span>
                            )}
                          </div>

                          {/* Helper hint */}
                          {f.helpText && (
                            <p className="text-[11px] text-secondary leading-normal">
                              {f.helpText}
                            </p>
                          )}

                          {/* 1. TEXT, PHONE, NUMBER, URL */}
                          {(f.type === "text" ||
                            f.type === "phone" ||
                            f.type === "tel" ||
                            f.type === "number" ||
                            f.type === "url") && (
                            <input
                              id={`field_${f.name}`}
                              type={
                                f.type === "phone" || f.type === "tel"
                                  ? "tel"
                                  : f.type === "number"
                                    ? "number"
                                    : f.type === "url"
                                      ? "url"
                                      : "text"
                              }
                              placeholder={
                                f.placeholder ||
                                `Enter your ${(f.label || f.name).toLowerCase()}...`
                              }
                              value={val || ""}
                              onChange={(e) =>
                                handleInputChange(f.name, e.target.value)
                              }
                              disabled={submitting}
                              className={fieldInputCls}
                            />
                          )}

                          {/* 1B. MULTISELECT CHIPS */}
                          {f.type === "multiselect" && (
                            <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-border bg-canvas">
                              {(f.options || []).map((opt, idx) => {
                                const selectedList = Array.isArray(val)
                                  ? val
                                  : [];
                                const isSelected = selectedList.includes(opt);
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => {
                                      const next = isSelected
                                        ? selectedList.filter((x) => x !== opt)
                                        : [...selectedList, opt];
                                      handleInputChange(f.name, next);
                                    }}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                                      isSelected
                                        ? "bg-action text-white border-transparent shadow-xs"
                                        : "bg-surface text-primary border-border hover:border-action"
                                    }`}
                                    style={
                                      isSelected && accent
                                        ? { backgroundColor: accent }
                                        : undefined
                                    }
                                  >
                                    {isSelected && <Check size={12} />}
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* 2. EMAIL */}
                          {f.type === "email" && (
                            <input
                              id={`field_${f.name}`}
                              type="email"
                              autoComplete="email"
                              placeholder={f.placeholder || "jane@example.com"}
                              value={val || ""}
                              onChange={(e) =>
                                handleInputChange(f.name, e.target.value)
                              }
                              disabled={submitting}
                              className={inputBaseCls(error)}
                            />
                          )}

                          {/* 3. TEXTAREA */}
                          {f.type === "textarea" && (
                            <textarea
                              id={`field_${f.name}`}
                              rows={4}
                              placeholder={
                                f.placeholder || "Tell me about your project..."
                              }
                              value={val || ""}
                              onChange={(e) =>
                                handleInputChange(f.name, e.target.value)
                              }
                              disabled={submitting}
                              className={`${inputBaseCls(error)} resize-y`}
                            />
                          )}

                          {/* 4. DATE */}
                          {f.type === "date" && (
                            <input
                              id={`field_${f.name}`}
                              type="date"
                              value={val || ""}
                              onChange={(e) =>
                                handleInputChange(f.name, e.target.value)
                              }
                              disabled={submitting}
                              className={inputBaseCls(error)}
                            />
                          )}

                          {/* 5. DROPDOWN / SELECT */}
                          {(f.type === "dropdown" || f.type === "select") && (
                            <select
                              id={`field_${f.name}`}
                              value={val || ""}
                              onChange={(e) =>
                                handleInputChange(f.name, e.target.value)
                              }
                              disabled={submitting}
                              className={inputBaseCls(error)}
                            >
                              {!f.options?.length && (
                                <option value="">-- Select an option --</option>
                              )}
                              {(f.options || []).map((opt, i) => (
                                <option
                                  key={i}
                                  value={
                                    typeof opt === "object" ? opt.value : opt
                                  }
                                >
                                  {typeof opt === "object" ? opt.label : opt}
                                </option>
                              ))}
                            </select>
                          )}

                          {/* 6. RADIO GROUP */}
                          {f.type === "radio" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                              {(f.options || []).map((opt, i) => {
                                const optVal =
                                  typeof opt === "object" ? opt.value : opt;
                                const optLabel =
                                  typeof opt === "object" ? opt.label : opt;
                                const isChecked = val === optVal;
                                return (
                                  <label
                                    key={i}
                                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                                      isChecked
                                        ? "bg-action/10 border-action text-primary"
                                        : "bg-canvas border-border text-secondary hover:border-action/50"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`radio_${f.name}`}
                                      value={optVal}
                                      checked={isChecked}
                                      onChange={() =>
                                        handleInputChange(f.name, optVal)
                                      }
                                      disabled={submitting}
                                      className="w-4 h-4 accent-[var(--color-accent)]"
                                    />
                                    <span className="text-xs font-medium">
                                      {optLabel}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          )}

                          {/* 7. CHECKBOX */}
                          {f.type === "checkbox" && (
                            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-border bg-canvas cursor-pointer hover:border-action/50 transition-colors">
                              <input
                                id={`field_${f.name}`}
                                type="checkbox"
                                checked={Boolean(val)}
                                onChange={(e) =>
                                  handleInputChange(f.name, e.target.checked)
                                }
                                disabled={submitting}
                                className="mt-0.5 w-4 h-4 rounded accent-[var(--color-accent)] cursor-pointer"
                              />
                              <div className="flex-1 text-xs text-primary font-medium select-none">
                                {f.placeholder ||
                                  f.label ||
                                  "I confirm and agree."}
                              </div>
                            </label>
                          )}

                          {/* 8. FILE UPLOAD */}
                          {f.type === "file" && (
                            <div>
                              <input
                                ref={(el) =>
                                  (fileInputRefs.current[f.name] = el)
                                }
                                id={`field_${f.name}`}
                                type="file"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.size > 10 * 1024 * 1024) {
                                      showToast.error(
                                        "File size cannot exceed 10MB.",
                                      );
                                      e.target.value = "";
                                      return;
                                    }
                                    handleFileChange(f.name, file);
                                  }
                                }}
                                disabled={submitting}
                                className="hidden"
                              />

                              {files[f.name] ? (
                                <div className="flex items-center justify-between p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <Paperclip
                                      size={16}
                                      className="text-emerald-600 shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <p className="text-xs font-mono font-semibold text-primary truncate m-0">
                                        {files[f.name].name}
                                      </p>
                                      <span className="text-[10px] text-secondary font-mono">
                                        {(
                                          files[f.name].size /
                                          (1024 * 1024)
                                        ).toFixed(2)}{" "}
                                        MB
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeFile(f.name)}
                                    disabled={submitting}
                                    className="p-1 rounded text-secondary hover:text-red-600 hover:bg-surface-alt transition-colors cursor-pointer"
                                    title="Remove file"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ) : (
                                <label
                                  htmlFor={`field_${f.name}`}
                                  className={`flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed bg-canvas hover:bg-surface-alt/60 cursor-pointer transition-all ${
                                    error
                                      ? "border-red-500/80"
                                      : "border-border hover:border-action/60"
                                  }`}
                                >
                                  <Upload
                                    size={20}
                                    className="text-secondary"
                                  />
                                  <div className="text-center">
                                    <span className="text-xs font-mono font-medium text-action">
                                      Choose file to upload
                                    </span>
                                    <span className="text-xs text-secondary block mt-0.5">
                                      PDF, DOC, Images, Zip (Max 10MB)
                                    </span>
                                  </div>
                                </label>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Submit Action Button */}
                    <div
                      className={`col-span-full pt-2 flex ${
                        form.layout?.submitAlign === "left"
                          ? "justify-start"
                          : form.layout?.submitAlign === "right"
                            ? "justify-end"
                            : form.layout?.submitAlign === "full"
                              ? "justify-stretch"
                              : "justify-center"
                      }`}
                    >
                      <button
                        type="submit"
                        disabled={submitting}
                        className={`${
                          form.layout?.submitAlign === "full"
                            ? "w-full"
                            : "w-full sm:w-auto min-w-[200px]"
                        } inline-flex items-center justify-center gap-2 rounded-xl bg-action px-8 py-3 text-sm font-semibold text-canvas shadow-sm hover:bg-action-hover transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
                      >
                        {submitting ? (
                          <>
                            <Loader2
                              size={16}
                              className="animate-spin text-canvas"
                            />
                            <span>Submitting Inquiry...</span>
                          </>
                        ) : (
                          <>
                            <span>
                              {form.submitButtonText || "Send inquiry"}
                            </span>
                            <Send size={14} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {!isEmbed && <PortfolioFooter />}
    </div>
  );
}
