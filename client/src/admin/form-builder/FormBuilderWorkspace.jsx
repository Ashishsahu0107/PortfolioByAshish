import { useState, useEffect, useRef } from "react";
import {
  X,
  Save,
  Plus,
  GripVertical,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  LayoutGrid,
  Monitor,
  Tablet,
  Smartphone,
  Loader2,
  Sliders,
  CheckCircle2,
  GitBranch,
  Sparkles,
} from "lucide-react";
import {
  DEFAULT_FORM_LAYOUT,
  FIELD_TYPES,
  createDefaultField,
  getFieldSpanClass,
  getGridColumnsClass,
} from "../../utils/formRules";
import {
  inputCls,
  textareaCls,
  selectCls,
  btnPrimary,
  btnSecondary,
} from "../adminUtils";
import FieldInspector from "./FieldInspector";
import LiveFormPreview from "./LiveFormPreview";

export default function FormBuilderWorkspace({
  initialForm,
  onSave,
  onAutoSave,
  onClose,
}) {
  const [formData, setFormData] = useState(() => ({
    ...initialForm,
    layout: { ...DEFAULT_FORM_LAYOUT, ...(initialForm?.layout || {}) },
    fields: Array.isArray(initialForm?.fields) ? initialForm.fields : [],
  }));
  const [selectedFieldId, setSelectedFieldId] = useState(
    () => initialForm?.fields?.[0]?.id || null,
  );
  const [leftTab, setLeftTab] = useState("palette"); // "palette" | "settings"
  const [centerMode, setCenterMode] = useState("canvas"); // "canvas" | "preview"
  const [previewDevice, setPreviewDevice] = useState("desktop"); // "desktop" | "mobile"
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  const [dragFieldIdx, setDragFieldIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);
  const [dragPaletteType, setDragPaletteType] = useState(null);

  const [saving, setSaving] = useState(false);
  const [autoSaveState, setAutoSaveState] = useState(
    initialForm?.id ? "synced" : "draft",
  );
  const isFirstRenderRef = useRef(true);
  const autoSaveTimerRef = useRef(null);

  const fields = formData.fields || [];
  const selectedField =
    fields.find((f) => f.id === selectedFieldId) || fields[0] || null;

  // Dynamic auto-save when editing an existing saved form
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (!formData.id || !onAutoSave || !formData.name?.trim()) return;

    setAutoSaveState("pending");
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);

    autoSaveTimerRef.current = setTimeout(async () => {
      setAutoSaveState("saving");
      try {
        await onAutoSave(formData);
        setAutoSaveState("synced");
      } catch {
        setAutoSaveState("error");
      }
    }, 900);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [formData, onAutoSave]);

  const handleMetaChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddField = (type, insertAt = null) => {
    const newField = createDefaultField(type, fields.length);
    setFormData((prev) => {
      const next = [...(prev.fields || [])];
      if (insertAt !== null && insertAt >= 0 && insertAt <= next.length) {
        next.splice(insertAt, 0, newField);
      } else {
        next.push(newField);
      }
      return { ...prev, fields: next };
    });
    setSelectedFieldId(newField.id);
    setCenterMode("canvas");
  };

  const handleUpdateField = (updatedField) => {
    setFormData((prev) => ({
      ...prev,
      fields: (prev.fields || []).map((f) =>
        f.id === updatedField.id ? updatedField : f,
      ),
    }));
  };

  const handleDeleteField = (id) => {
    setFormData((prev) => {
      const next = (prev.fields || []).filter((f) => f.id !== id);
      if (selectedFieldId === id) {
        setSelectedFieldId(next[0]?.id || null);
      }
      return { ...prev, fields: next };
    });
  };

  const handleDuplicateField = (field, idx) => {
    const copy = {
      ...field,
      id: `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name: `${field.name}_copy`,
      label: `${field.label} (Copy)`,
    };
    setFormData((prev) => {
      const next = [...(prev.fields || [])];
      next.splice(idx + 1, 0, copy);
      return { ...prev, fields: next };
    });
    setSelectedFieldId(copy.id);
  };

  const handleMoveField = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= fields.length || fromIdx === toIdx) return;
    setFormData((prev) => {
      const next = [...(prev.fields || [])];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return { ...prev, fields: next };
    });
  };

  const handleDropOnIndex = (targetIdx) => {
    if (dragPaletteType) {
      handleAddField(dragPaletteType, targetIdx);
      setDragPaletteType(null);
      setDragOverIdx(null);
      return;
    }
    if (dragFieldIdx !== null && dragFieldIdx !== targetIdx) {
      handleMoveField(dragFieldIdx, targetIdx);
    }
    setDragFieldIdx(null);
    setDragOverIdx(null);
  };

  const handleSubmitSave = async (e) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    setSaving(true);
    setAutoSaveState("saving");
    try {
      const saved = await onSave(formData);
      if (saved && typeof saved === "object" && saved.id) {
        setFormData((prev) => ({ ...prev, ...saved }));
      }
      setAutoSaveState("synced");
    } catch {
      setAutoSaveState("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 z-[500] backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-[1380px] h-[94vh] shadow-2xl text-zinc-100 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-zinc-800/90 bg-zinc-950/90 flex items-center justify-between gap-3 flex-wrap shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-amber-400 shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white m-0 truncate">
                {formData.id
                  ? `Editing: ${formData.name || "Form"}`
                  : "Create Custom Form"}
              </h3>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <span className="font-mono">
                  #{formData.slug || "auto-slug"}
                </span>
                <span>·</span>
                <span>{fields.length} fields</span>
                {formData.id && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      {autoSaveState === "saving" ? (
                        <>
                          <Loader2
                            size={10}
                            className="animate-spin text-amber-400"
                          />
                          <span className="text-amber-300">Saving…</span>
                        </>
                      ) : autoSaveState === "pending" ? (
                        <span className="text-zinc-400">Unsaved edits…</span>
                      ) : autoSaveState === "error" ? (
                        <span className="text-red-400">Auto-save failed</span>
                      ) : (
                        <>
                          <CheckCircle2
                            size={10}
                            className="text-emerald-400"
                          />
                          <span className="text-emerald-400">Saved</span>
                        </>
                      )}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Canvas / Preview Switcher */}
            <div className="inline-flex bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setCenterMode("canvas")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border-none cursor-pointer transition-colors ${
                  centerMode === "canvas"
                    ? "bg-zinc-800 text-white"
                    : "bg-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <LayoutGrid size={12} />
                <span>Builder</span>
              </button>
              <button
                type="button"
                onClick={() => setCenterMode("preview")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border-none cursor-pointer transition-colors ${
                  centerMode === "preview"
                    ? "bg-zinc-800 text-white"
                    : "bg-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Eye size={12} />
                <span>Live Preview</span>
              </button>
            </div>

            {centerMode === "preview" && (
              <div className="hidden sm:inline-flex bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`p-1.5 rounded-md border-none cursor-pointer ${
                    previewDevice === "desktop"
                      ? "bg-zinc-800 text-white"
                      : "bg-transparent text-zinc-400"
                  }`}
                  title="Desktop preview"
                >
                  <Monitor size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("tablet")}
                  className={`p-1.5 rounded-md border-none cursor-pointer ${
                    previewDevice === "tablet"
                      ? "bg-zinc-800 text-white"
                      : "bg-transparent text-zinc-400"
                  }`}
                  title="Tablet preview"
                >
                  <Tablet size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`p-1.5 rounded-md border-none cursor-pointer ${
                    previewDevice === "mobile"
                      ? "bg-zinc-800 text-white"
                      : "bg-transparent text-zinc-400"
                  }`}
                  title="Mobile preview"
                >
                  <Smartphone size={13} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className={`${btnSecondary} !px-3 !py-1.5 !text-xs`}
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSubmitSave}
              disabled={saving || !formData.name?.trim()}
              className={`${btnPrimary} !px-3.5 !py-1.5 !text-xs`}
            >
              {saving ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              <span>{saving ? "Saving…" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* 3-Pane Studio Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[260px_1fr_320px] overflow-hidden">
          {/* Left Pane: Field Palette, Layout & Form Settings */}
          <div className="border-b lg:border-b-0 lg:border-r border-zinc-800/80 bg-zinc-950/60 flex flex-col min-h-0 max-h-[260px] lg:max-h-none">
            <div className="grid grid-cols-3 gap-1 p-2 border-b border-zinc-800/80 shrink-0">
              {[
                { id: "palette", label: "Fields" },
                { id: "layout", label: "Layout" },
                { id: "settings", label: "Settings" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    leftTab === t.id
                      ? "bg-zinc-800 text-white border-zinc-700"
                      : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {leftTab === "palette" ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-zinc-500 m-0 mb-2">
                    Drag a field onto the canvas or click to add:
                  </p>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {FIELD_TYPES.map((ft) => (
                      <button
                        key={ft.value}
                        type="button"
                        draggable
                        onDragStart={() => setDragPaletteType(ft.value)}
                        onDragEnd={() => {
                          setDragPaletteType(null);
                          setDragOverIdx(null);
                        }}
                        onClick={() => handleAddField(ft.value)}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-zinc-800/90 bg-zinc-900/70 hover:bg-zinc-800 hover:border-zinc-700 text-left cursor-grab active:cursor-grabbing transition-all"
                      >
                        <span className="text-xs font-medium text-zinc-200 truncate">
                          {ft.label}
                        </span>
                        <Plus size={12} className="text-zinc-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : leftTab === "layout" ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                      Desktop Columns
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() =>
                            setFormData((p) => ({
                              ...p,
                              layout: { ...(p.layout || {}), columns: cols },
                            }))
                          }
                          className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            Number(formData.layout?.columns || 2) === cols
                              ? "bg-zinc-800 text-white border-zinc-600"
                              : "bg-zinc-900/60 text-zinc-400 border-zinc-800"
                          }`}
                        >
                          {cols}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Tablet Cols
                      </label>
                      <select
                        className={`${selectCls} !py-1.5 !text-xs`}
                        value={formData.layout?.tabletColumns || 2}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            layout: {
                              ...(p.layout || {}),
                              tabletColumns: Number(e.target.value),
                            },
                          }))
                        }
                      >
                        <option value={1}>1 Column</option>
                        <option value={2}>2 Columns</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Mobile Cols
                      </label>
                      <select
                        className={`${selectCls} !py-1.5 !text-xs`}
                        value={formData.layout?.mobileColumns || 1}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            layout: {
                              ...(p.layout || {}),
                              mobileColumns: Number(e.target.value),
                            },
                          }))
                        }
                      >
                        <option value={1}>1 Column</option>
                        <option value={2}>2 Columns</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Field Spacing (Gap)
                    </label>
                    <select
                      className={`${selectCls} !py-1.5 !text-xs`}
                      value={formData.layout?.gap || "md"}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          layout: { ...(p.layout || {}), gap: e.target.value },
                        }))
                      }
                    >
                      <option value="sm">Compact (12px)</option>
                      <option value="md">Normal (20px)</option>
                      <option value="lg">Relaxed (28px)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Form Card Padding
                    </label>
                    <select
                      className={`${selectCls} !py-1.5 !text-xs`}
                      value={formData.layout?.cardPadding || "md"}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          layout: {
                            ...(p.layout || {}),
                            cardPadding: e.target.value,
                          },
                        }))
                      }
                    >
                      <option value="sm">Compact</option>
                      <option value="md">Standard</option>
                      <option value="lg">Spacious</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Submit Button Alignment
                    </label>
                    <select
                      className={`${selectCls} !py-1.5 !text-xs`}
                      value={formData.layout?.submitAlign || "center"}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          layout: {
                            ...(p.layout || {}),
                            submitAlign: e.target.value,
                          },
                        }))
                      }
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                      <option value="full">Full Width</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Form Name *
                    </label>
                    <input
                      className={`${inputCls} !py-1.5 !text-xs`}
                      name="name"
                      value={formData.name || ""}
                      onChange={handleMetaChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      URL Slug
                    </label>
                    <input
                      className={`${inputCls} !py-1.5 !text-xs font-mono`}
                      name="slug"
                      value={formData.slug || ""}
                      onChange={handleMetaChange}
                      placeholder="auto-generated"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Description
                    </label>
                    <textarea
                      className={`${textareaCls} !py-1.5 !text-xs`}
                      name="description"
                      rows={2}
                      value={formData.description || ""}
                      onChange={handleMetaChange}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Submit Button Label
                    </label>
                    <input
                      className={`${inputCls} !py-1.5 !text-xs`}
                      name="submitButtonText"
                      value={formData.submitButtonText || ""}
                      onChange={handleMetaChange}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Success Message
                    </label>
                    <textarea
                      className={`${textareaCls} !py-1.5 !text-xs`}
                      name="successMessage"
                      rows={2}
                      value={formData.successMessage || ""}
                      onChange={handleMetaChange}
                    />
                  </div>
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/60 cursor-pointer text-xs text-zinc-200">
                    <input
                      type="checkbox"
                      name="enabled"
                      checked={Boolean(formData.enabled)}
                      onChange={handleMetaChange}
                    />
                    <span>Live / Accepting Submissions</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Center Pane: Drag & Drop Canvas or Live Preview */}
          <div className="flex-1 overflow-y-auto bg-zinc-950/30 p-4 sm:p-6">
            {centerMode === "preview" ? (
              <div
                className={`mx-auto transition-all duration-200 ${
                  previewDevice === "mobile"
                    ? "max-w-[390px]"
                    : previewDevice === "tablet"
                      ? "max-w-[680px]"
                      : "max-w-3xl"
                }`}
              >
                <LiveFormPreview formData={formData} device={previewDevice} />
              </div>
            ) : (
              <div
                className="max-w-3xl mx-auto"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  if (dragPaletteType) {
                    e.preventDefault();
                    handleDropOnIndex(fields.length);
                  }
                }}
              >
                {fields.length === 0 ? (
                  <div className="p-12 border-2 border-dashed border-zinc-800 rounded-2xl text-center bg-zinc-950/40">
                    <p className="text-sm font-semibold text-zinc-300 m-0">
                      Drag & Drop Fields Here
                    </p>
                    <p className="text-xs text-zinc-500 mt-1 mb-4">
                      Pick any field from the left palette to start building
                      your form.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddField("text")}
                      className={`${btnPrimary} !px-3.5 !py-1.5 !text-xs`}
                    >
                      <Plus size={13} />
                      <span>Add First Field</span>
                    </button>
                  </div>
                ) : (
                  <div className={getGridColumnsClass(formData.layout)}>
                    {fields.map((f, idx) => {
                      const isSelected = selectedField?.id === f.id;
                      const spanCls = getFieldSpanClass(f, formData.layout);
                      const isDragTarget = dragOverIdx === idx;
                      const alignText =
                        f.style?.align === "center"
                          ? "text-center"
                          : f.style?.align === "right"
                            ? "text-right"
                            : "text-left";
                      const spanLabel =
                        f.style?.colSpan === "full" ||
                        (!f.style?.colSpan && f.style?.width !== "half")
                          ? "Full"
                          : f.style?.colSpan === "half" ||
                              f.style?.width === "half"
                            ? "50%"
                            : `${f.style?.colSpan || 1} Col`;

                      return (
                        <div
                          key={f.id || idx}
                          draggable
                          onDragStart={() => setDragFieldIdx(idx)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (dragOverIdx !== idx) setDragOverIdx(idx);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDropOnIndex(idx);
                          }}
                          onDragEnd={() => {
                            setDragFieldIdx(null);
                            setDragOverIdx(null);
                          }}
                          onClick={() => {
                            setSelectedFieldId(f.id);
                            setMobileInspectorOpen(true);
                          }}
                          className={[
                            spanCls,
                            "group rounded-xl border p-3.5 cursor-pointer transition-all bg-zinc-900/90",
                            isSelected
                              ? "border-amber-500/70 ring-1 ring-amber-500/30 bg-zinc-900"
                              : "border-zinc-800/90 hover:border-zinc-700",
                            isDragTarget
                              ? "border-t-2 border-t-blue-400 scale-[1.01]"
                              : "",
                          ].join(" ")}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <GripVertical
                                size={14}
                                className="text-zinc-500 cursor-grab shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-bold text-zinc-100 truncate">
                                    {f.label || "Untitled"}
                                  </span>
                                  {f.required && (
                                    <span className="text-amber-400 text-xs font-bold">
                                      *
                                    </span>
                                  )}
                                  {f.conditional?.enabled && (
                                    <span
                                      className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/25"
                                      title="Conditional visibility enabled"
                                    >
                                      <GitBranch size={9} />
                                      <span>Logic</span>
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-zinc-500 mt-0.5 truncate">
                                  {f.type} · #{f.name} · {spanLabel}
                                </div>
                              </div>
                            </div>

                            <div
                              className="flex items-center gap-1 shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => handleMoveField(idx, idx - 1)}
                                disabled={idx === 0}
                                className="p-1 rounded bg-zinc-950/70 border border-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                                title="Move up"
                              >
                                <ArrowUp size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveField(idx, idx + 1)}
                                disabled={idx === fields.length - 1}
                                className="p-1 rounded bg-zinc-950/70 border border-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                                title="Move down"
                              >
                                <ArrowDown size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicateField(f, idx)}
                                className="p-1 rounded bg-zinc-950/70 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                                title="Duplicate field"
                              >
                                <Copy size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteField(f.id)}
                                className="p-1 rounded bg-red-950/40 border border-red-900/50 text-red-400 hover:text-red-300 cursor-pointer"
                                title="Delete field"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </div>

                          {/* Mini input preview bar (design-only, no submission) */}
                          <div
                            className={`mt-2.5 px-3 py-1.5 rounded-lg bg-zinc-950/70 border border-zinc-800/80 text-[11px] text-zinc-500 truncate ${alignText}`}
                          >
                            {f.placeholder ||
                              (Array.isArray(f.options) && f.options.length > 0
                                ? f.options.join(" · ")
                                : `${f.type} input`)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Pane: Field Inspector (Desktop) */}
          <div className="hidden lg:block border-l border-zinc-800/80 min-h-0 overflow-hidden">
            <FieldInspector
              field={selectedField}
              allFields={fields}
              onChange={handleUpdateField}
            />
          </div>
        </div>

        {/* Mobile Inspector Drawer */}
        {mobileInspectorOpen && selectedField && (
          <div className="lg:hidden fixed inset-0 z-[550] bg-black/70 flex justify-end">
            <div className="w-full max-w-sm h-full bg-zinc-950 border-l border-zinc-800 overflow-hidden">
              <FieldInspector
                field={selectedField}
                allFields={fields}
                onChange={handleUpdateField}
                onCloseMobile={() => setMobileInspectorOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Mobile Floating Inspector Trigger */}
        {selectedField && (
          <button
            type="button"
            onClick={() => setMobileInspectorOpen(true)}
            className="lg:hidden fixed bottom-5 right-5 z-[510] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-500 text-zinc-950 text-xs font-bold shadow-lg border-none cursor-pointer"
          >
            <Sliders size={13} />
            <span>Customize Field</span>
          </button>
        )}
      </div>
    </div>
  );
}
