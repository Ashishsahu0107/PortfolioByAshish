import { useState } from "react";
import {
  Sliders,
  ListChecks,
  ShieldCheck,
  GitBranch,
  Palette,
  Plus,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  X,
} from "lucide-react";
import { FIELD_TYPES, OPTION_FIELD_TYPES } from "../../utils/formRules";
import { inputCls, selectCls } from "../adminUtils";

const INSPECTOR_TABS = [
  { id: "general", label: "General", icon: Sliders },
  { id: "validation", label: "Validation", icon: ShieldCheck },
  { id: "logic", label: "Logic", icon: GitBranch },
  { id: "style", label: "Style", icon: Palette },
];

export default function FieldInspector({
  field,
  allFields = [],
  onChange,
  onCloseMobile,
}) {
  const [tab, setTab] = useState("general");
  const [newOptionText, setNewOptionText] = useState("");
  const [dragOptionIdx, setDragOptionIdx] = useState(null);

  if (!field) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500">
        <Sliders size={26} className="mb-2 text-zinc-600" />
        <p className="text-xs font-semibold text-zinc-300 m-0">
          No Field Selected
        </p>
        <p className="text-[11px] text-zinc-500 mt-1 max-w-[200px]">
          Click any field on the canvas to customize its properties, options,
          validation, logic, and styling.
        </p>
      </div>
    );
  }

  const hasOptions = OPTION_FIELD_TYPES.has(field.type);
  const options = Array.isArray(field.options) ? field.options : [];
  const validation = field.validation || {};
  const style = field.style || {
    width: "full",
    variant: "default",
    accentColor: "",
  };
  const conditional = field.conditional || {
    enabled: false,
    field: "",
    operator: "equals",
    value: "",
  };
  const otherFields = allFields.filter((f) => f.id !== field.id && f.name);

  const patch = (updates) => onChange({ ...field, ...updates });

  const patchValidation = (updates) =>
    patch({ validation: { ...validation, ...updates } });

  const patchStyle = (updates) => patch({ style: { ...style, ...updates } });

  const patchConditional = (updates) =>
    patch({ conditional: { ...conditional, ...updates } });

  const handleAddOption = () => {
    const trimmed = newOptionText.trim();
    if (!trimmed) return;
    if (options.includes(trimmed)) {
      setNewOptionText("");
      return;
    }
    patch({ options: [...options, trimmed] });
    setNewOptionText("");
  };

  const handleUpdateOption = (idx, val) => {
    const next = [...options];
    next[idx] = val;
    patch({ options: next });
  };

  const handleDeleteOption = (idx) => {
    const removed = options[idx];
    const next = options.filter((_, i) => i !== idx);
    const updates = { options: next };
    if (field.defaultValue === removed) updates.defaultValue = "";
    if (Array.isArray(field.defaultValue)) {
      updates.defaultValue = field.defaultValue.filter((v) => v !== removed);
    }
    patch(updates);
  };

  const handleMoveOption = (from, to) => {
    if (to < 0 || to >= options.length || from === to) return;
    const next = [...options];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    patch({ options: next });
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950/60">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800/80 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="text-xs font-bold text-zinc-100 truncate">
            {field.label || "Untitled Field"}
          </div>
          <div className="text-[10px] font-mono text-zinc-500 truncate">
            {field.type} · #{field.name}
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
            aria-label="Close inspector"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-zinc-800/80 bg-zinc-900/60 shrink-0">
        {INSPECTOR_TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[10px] font-semibold border cursor-pointer transition-all ${
                active
                  ? "bg-zinc-800 text-white border-zinc-700"
                  : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200 hover:bg-zinc-900"
              }`}
            >
              <Icon size={12} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "general" && (
          <>
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                Field Label
              </label>
              <input
                type="text"
                className={`${inputCls} !py-1.5 !text-xs`}
                value={field.label || ""}
                onChange={(e) => patch({ label: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Field Type
                </label>
                <select
                  className={`${selectCls} !py-1.5 !text-xs`}
                  value={field.type === "select" ? "dropdown" : field.type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    const needsOpts = OPTION_FIELD_TYPES.has(nextType);
                    patch({
                      type: nextType,
                      options:
                        needsOpts && options.length === 0
                          ? ["Option 1", "Option 2", "Option 3"]
                          : options,
                      defaultValue:
                        nextType === "checkbox"
                          ? false
                          : nextType === "multiselect"
                            ? []
                            : "",
                    });
                  }}
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Field Key (name)
                </label>
                <input
                  type="text"
                  className={`${inputCls} !py-1.5 !text-xs font-mono`}
                  value={field.name || ""}
                  onChange={(e) =>
                    patch({
                      name: e.target.value.replace(/[^a-zA-Z0-9_]/g, "_"),
                    })
                  }
                />
              </div>
            </div>

            {field.type !== "checkbox" && field.type !== "file" && (
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Placeholder
                </label>
                <input
                  type="text"
                  className={`${inputCls} !py-1.5 !text-xs`}
                  value={field.placeholder || ""}
                  onChange={(e) => patch({ placeholder: e.target.value })}
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                Help Text
              </label>
              <input
                type="text"
                className={`${inputCls} !py-1.5 !text-xs`}
                value={field.helpText || ""}
                onChange={(e) => patch({ helpText: e.target.value })}
                placeholder="Optional helper text below input"
              />
            </div>

            {field.type !== "file" && (
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Default Value
                </label>
                {field.type === "checkbox" ? (
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(field.defaultValue)}
                      onChange={(e) =>
                        patch({ defaultValue: e.target.checked })
                      }
                    />
                    <span>Checked by default</span>
                  </label>
                ) : field.type === "multiselect" ? (
                  <input
                    type="text"
                    className={`${inputCls} !py-1.5 !text-xs`}
                    value={
                      Array.isArray(field.defaultValue)
                        ? field.defaultValue.join(", ")
                        : field.defaultValue || ""
                    }
                    onChange={(e) =>
                      patch({
                        defaultValue: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Comma-separated option values"
                  />
                ) : hasOptions ? (
                  <select
                    className={`${selectCls} !py-1.5 !text-xs`}
                    value={field.defaultValue || ""}
                    onChange={(e) => patch({ defaultValue: e.target.value })}
                  >
                    <option value="">None (use first/placeholder)</option>
                    {options.map((opt, i) => (
                      <option key={i} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type === "number" ? "number" : "text"}
                    className={`${inputCls} !py-1.5 !text-xs`}
                    value={field.defaultValue || ""}
                    onChange={(e) => patch({ defaultValue: e.target.value })}
                    placeholder="Pre-filled default value"
                  />
                )}
              </div>
            )}

            {/* Required Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-800 bg-zinc-900/70">
              <div>
                <div className="text-xs font-semibold text-zinc-200">
                  Required Field
                </div>
                <div className="text-[11px] text-zinc-500">
                  Visitor must fill this before submitting
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(field.required)}
                onClick={() => patch({ required: !field.required })}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  field.required
                    ? "border-transparent"
                    : "bg-zinc-800 border-zinc-700"
                }`}
                style={
                  field.required
                    ? { backgroundColor: "var(--admin-accent, #f59e0b)" }
                    : undefined
                }
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-[1px] ${
                    field.required ? "translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            {/* Options Manager */}
            {hasOptions && (
              <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                    <ListChecks size={13} />
                    <span>Options ({options.length})</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  {options.map((opt, idx) => (
                    <div
                      key={idx}
                      draggable
                      onDragStart={() => setDragOptionIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragOptionIdx !== null) {
                          handleMoveOption(dragOptionIdx, idx);
                          setDragOptionIdx(null);
                        }
                      }}
                      className="flex items-center gap-1.5 bg-zinc-950/80 border border-zinc-800 rounded-lg px-2 py-1"
                    >
                      <GripVertical
                        size={12}
                        className="text-zinc-500 cursor-grab shrink-0"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          handleUpdateOption(idx, e.target.value)
                        }
                        className="flex-1 min-w-0 bg-transparent border-none text-xs text-zinc-100 outline-none py-0.5"
                      />
                      <button
                        type="button"
                        onClick={() => handleMoveOption(idx, idx - 1)}
                        disabled={idx === 0}
                        className="p-1 text-zinc-500 hover:text-zinc-200 disabled:opacity-30 cursor-pointer bg-transparent border-none"
                        title="Move up"
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveOption(idx, idx + 1)}
                        disabled={idx === options.length - 1}
                        className="p-1 text-zinc-500 hover:text-zinc-200 disabled:opacity-30 cursor-pointer bg-transparent border-none"
                        title="Move down"
                      >
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOption(idx)}
                        className="p-1 text-red-400 hover:text-red-300 cursor-pointer bg-transparent border-none"
                        title="Delete option"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newOptionText}
                    onChange={(e) => setNewOptionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddOption();
                      }
                    }}
                    placeholder="Add option..."
                    className={`${inputCls} !py-1 !text-xs flex-1`}
                  />
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Plus size={12} />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "validation" && (
          <>
            {(field.type === "text" ||
              field.type === "textarea" ||
              field.type === "email" ||
              field.type === "phone" ||
              field.type === "url") && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Min Length
                  </label>
                  <input
                    type="number"
                    min="0"
                    className={`${inputCls} !py-1.5 !text-xs`}
                    value={validation.minLength ?? ""}
                    onChange={(e) =>
                      patchValidation({ minLength: e.target.value })
                    }
                    placeholder="e.g. 3"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Max Length
                  </label>
                  <input
                    type="number"
                    min="1"
                    className={`${inputCls} !py-1.5 !text-xs`}
                    value={validation.maxLength ?? ""}
                    onChange={(e) =>
                      patchValidation({ maxLength: e.target.value })
                    }
                    placeholder="e.g. 500"
                  />
                </div>
              </div>
            )}

            {field.type === "number" && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Min Value
                  </label>
                  <input
                    type="number"
                    className={`${inputCls} !py-1.5 !text-xs`}
                    value={validation.min ?? ""}
                    onChange={(e) => patchValidation({ min: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Max Value
                  </label>
                  <input
                    type="number"
                    className={`${inputCls} !py-1.5 !text-xs`}
                    value={validation.max ?? ""}
                    onChange={(e) => patchValidation({ max: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                Regex Pattern (Optional)
              </label>
              <input
                type="text"
                className={`${inputCls} !py-1.5 !text-xs font-mono`}
                value={validation.pattern || ""}
                onChange={(e) => patchValidation({ pattern: e.target.value })}
                placeholder="e.g. ^[A-Za-z ]+$"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                Custom Error Message
              </label>
              <input
                type="text"
                className={`${inputCls} !py-1.5 !text-xs`}
                value={validation.customMessage || ""}
                onChange={(e) =>
                  patchValidation({ customMessage: e.target.value })
                }
                placeholder="Shown when validation fails"
              />
            </div>
          </>
        )}

        {tab === "logic" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-800 bg-zinc-900/70">
              <div>
                <div className="text-xs font-semibold text-zinc-200">
                  Conditional Visibility
                </div>
                <div className="text-[11px] text-zinc-500">
                  Show this field only when a condition matches
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(conditional.enabled)}
                onClick={() =>
                  patchConditional({ enabled: !conditional.enabled })
                }
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  conditional.enabled
                    ? "border-transparent"
                    : "bg-zinc-800 border-zinc-700"
                }`}
                style={
                  conditional.enabled
                    ? { backgroundColor: "var(--admin-accent, #f59e0b)" }
                    : undefined
                }
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-[1px] ${
                    conditional.enabled ? "translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            {conditional.enabled && (
              <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
                {otherFields.length === 0 ? (
                  <p className="text-xs text-zinc-400 m-0">
                    Add another field to the form first to use as a condition
                    trigger.
                  </p>
                ) : (
                  <>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Show when field
                      </label>
                      <select
                        className={`${selectCls} !py-1.5 !text-xs`}
                        value={conditional.field || ""}
                        onChange={(e) =>
                          patchConditional({ field: e.target.value })
                        }
                      >
                        <option value="">Select trigger field...</option>
                        {otherFields.map((f) => (
                          <option key={f.id} value={f.name}>
                            {f.label} (#{f.name})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Operator
                      </label>
                      <select
                        className={`${selectCls} !py-1.5 !text-xs`}
                        value={conditional.operator || "equals"}
                        onChange={(e) =>
                          patchConditional({ operator: e.target.value })
                        }
                      >
                        <option value="equals">Equals</option>
                        <option value="not_equals">Does not equal</option>
                        <option value="contains">Contains</option>
                        <option value="is_not_empty">Is not empty</option>
                        <option value="is_empty">Is empty</option>
                      </select>
                    </div>

                    {conditional.operator !== "is_empty" &&
                      conditional.operator !== "is_not_empty" && (
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                            Match Value
                          </label>
                          <input
                            type="text"
                            className={`${inputCls} !py-1.5 !text-xs`}
                            value={conditional.value || ""}
                            onChange={(e) =>
                              patchConditional({ value: e.target.value })
                            }
                            placeholder="e.g. Other, true, Mobile App"
                          />
                        </div>
                      )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "style" && (
          <div className="space-y-4">
            {/* Column Span / Width */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                Column Span / Width
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "1", label: "1 Col" },
                  { id: "2", label: "2 Cols" },
                  { id: "3", label: "3 Cols" },
                  { id: "half", label: "Half (50%)" },
                  { id: "full", label: "Full (100%)" },
                ].map((opt) => {
                  const activeSpan = style.colSpan || style.width || "full";
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        patchStyle({
                          colSpan: opt.id,
                          width: opt.id === "half" ? "half" : "full",
                        })
                      }
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all ${
                        activeSpan === opt.id
                          ? "bg-zinc-800 text-white border-zinc-600"
                          : "bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Responsive Span */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                Mobile Layout
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "full", label: "Full on Mobile" },
                  { id: "auto", label: "Match Grid" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => patchStyle({ mobileSpan: opt.id })}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all ${
                      (style.mobileSpan || "full") === opt.id
                        ? "bg-zinc-800 text-white border-zinc-600"
                        : "bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text & Label Alignment */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                Field Alignment
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "left", label: "Left" },
                  { id: "center", label: "Center" },
                  { id: "right", label: "Right" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => patchStyle({ align: opt.id })}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-all ${
                      (style.align || "left") === opt.id
                        ? "bg-zinc-800 text-white border-zinc-600"
                        : "bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Height & Bottom Spacing */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Field Height
                </label>
                <select
                  className={`${selectCls} !py-1.5 !text-xs`}
                  value={style.height || "md"}
                  onChange={(e) => patchStyle({ height: e.target.value })}
                >
                  <option value="sm">Compact (36px)</option>
                  <option value="md">Standard (42px)</option>
                  <option value="lg">Tall (50px)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Bottom Spacing
                </label>
                <select
                  className={`${selectCls} !py-1.5 !text-xs`}
                  value={style.marginBottom || "none"}
                  onChange={(e) => patchStyle({ marginBottom: e.target.value })}
                >
                  <option value="none">Default</option>
                  <option value="sm">Small (+8px)</option>
                  <option value="md">Medium (+16px)</option>
                  <option value="lg">Large (+24px)</option>
                </select>
              </div>
            </div>

            {/* Input Variant & Border Radius */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Input Variant
                </label>
                <select
                  className={`${selectCls} !py-1.5 !text-xs`}
                  value={style.variant || "default"}
                  onChange={(e) => patchStyle({ variant: e.target.value })}
                >
                  <option value="default">Default Outlined</option>
                  <option value="filled">Soft Filled</option>
                  <option value="minimal">Minimal Underline</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Corner Radius
                </label>
                <select
                  className={`${selectCls} !py-1.5 !text-xs`}
                  value={style.borderRadius || "lg"}
                  onChange={(e) => patchStyle({ borderRadius: e.target.value })}
                >
                  <option value="none">Sharp (0px)</option>
                  <option value="sm">Small (6px)</option>
                  <option value="md">Medium (8px)</option>
                  <option value="lg">Rounded (12px)</option>
                  <option value="full">Pill (999px)</option>
                </select>
              </div>
            </div>

            {/* Accent Color Override */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">
                Accent Color Override
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={style.accentColor || "#f05a1a"}
                  onChange={(e) => patchStyle({ accentColor: e.target.value })}
                  className="w-9 h-9 rounded-lg border border-zinc-800 bg-zinc-950 cursor-pointer p-0.5"
                />
                <input
                  type="text"
                  className={`${inputCls} !py-1.5 !text-xs font-mono flex-1`}
                  value={style.accentColor || ""}
                  onChange={(e) => patchStyle({ accentColor: e.target.value })}
                  placeholder="Default theme (#f05a1a)"
                />
                {style.accentColor && (
                  <button
                    type="button"
                    onClick={() => patchStyle({ accentColor: "" })}
                    className="px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
