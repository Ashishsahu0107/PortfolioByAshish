import { useState, useEffect } from "react";
import { Send, Check, Paperclip, RotateCcw } from "lucide-react";
import {
  DEFAULT_FORM_LAYOUT,
  buildInitialValues,
  getFieldSpanClass,
  getGridColumnsClass,
  isFieldVisible,
  validateFormValues,
} from "../../utils/formRules";

const RADIUS_MAP = {
  none: "rounded-none",
  sm: "rounded-md",
  md: "rounded-lg",
  lg: "rounded-xl",
  full: "rounded-full",
};

const HEIGHT_MAP = {
  sm: "py-1.5 text-xs",
  md: "py-2.5 text-sm",
  lg: "py-3.5 text-base",
};

const MARGIN_MAP = {
  none: "",
  sm: "mb-2",
  md: "mb-4",
  lg: "mb-6",
};

const ALIGN_MAP = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const CARD_PADDING_MAP = {
  sm: "p-4 sm:p-5",
  md: "p-6 sm:p-8",
  lg: "p-8 sm:p-10",
};

export default function LiveFormPreview({ formData, device = "responsive" }) {
  const fields = formData?.fields || [];
  const layout = { ...DEFAULT_FORM_LAYOUT, ...(formData?.layout || {}) };
  const [values, setValues] = useState(() => buildInitialValues(fields));
  const [errors, setErrors] = useState({});
  const [testSuccess, setTestSuccess] = useState(false);

  useEffect(() => {
    const defaults = buildInitialValues(fields);
    setValues((prev) => ({ ...defaults, ...prev }));
  }, [fields]);

  const handleChange = (name, val) => {
    setValues((prev) => ({ ...prev, [name]: val }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (testSuccess) setTestSuccess(false);
  };

  const toggleMultiOption = (name, opt) => {
    const current = Array.isArray(values[name]) ? values[name] : [];
    const next = current.includes(opt)
      ? current.filter((item) => item !== opt)
      : [...current, opt];
    handleChange(name, next);
  };

  const handleTestSubmit = (e) => {
    e.preventDefault();
    const errs = validateFormValues(fields, values, {});
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      setTestSuccess(true);
    }
  };

  const handleReset = () => {
    setValues(buildInitialValues(fields));
    setErrors({});
    setTestSuccess(false);
  };

  const inputVariantCls = (style, hasError) => {
    const variant = style?.variant || "default";
    const radius = RADIUS_MAP[style?.borderRadius || "lg"] || "rounded-xl";
    const height = HEIGHT_MAP[style?.height || "md"] || "py-2.5 text-sm";
    const align = ALIGN_MAP[style?.align || "left"] || "text-left";
    const base = `w-full px-3.5 ${height} ${align} text-[#141413] placeholder:text-[#7a7872] outline-none transition-all`;
    const errRing = hasError ? "border-red-500 ring-2 ring-red-500/15" : "";
    if (variant === "filled") {
      return `${base} ${radius} border border-transparent bg-[#eeece6] focus:bg-white focus:border-[#d5d2c8] ${errRing}`;
    }
    if (variant === "minimal") {
      return `${base} rounded-none border-0 border-b border-[#d5d2c8] bg-transparent px-1 focus:border-[#f05a1a] ${errRing}`;
    }
    return `${base} ${radius} border border-[#e3e0d6] bg-[#faf9f6] focus:border-[#f05a1a] focus:ring-2 focus:ring-[#f05a1a]/15 ${errRing}`;
  };

  const padCls =
    device === "mobile"
      ? "p-4"
      : CARD_PADDING_MAP[layout.cardPadding || "md"] || "p-6 sm:p-8";
  const submitAlign = layout.submitAlign || "center";
  const submitWrapCls =
    device === "mobile"
      ? "justify-stretch"
      : submitAlign === "left"
        ? "justify-start"
        : submitAlign === "right"
          ? "justify-end"
          : submitAlign === "full"
            ? "justify-stretch"
            : "justify-center";

  return (
    <div className="form-preview-surface bg-[#ffffff] text-[#141413] rounded-2xl border border-[#e6e3da] shadow-lg overflow-hidden">
      <div className={`${padCls} border-b border-[#ece9e1] bg-[#f7f6f2]`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#141413] m-0">
              {formData?.name || "Untitled Form"}
            </h3>
            {formData?.description && (
              <p className="text-xs sm:text-sm text-[#57554f] mt-1.5 m-0 leading-relaxed">
                {formData.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg border border-[#dedad0] bg-white text-[#57554f] hover:text-[#141413] cursor-pointer shrink-0"
            title="Reset preview values"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <form
        onSubmit={handleTestSubmit}
        noValidate
        className={`${padCls} space-y-5`}
      >
        {fields.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#7a7872] border border-dashed border-[#dedad0] rounded-xl">
            Add fields to see the live interactive form preview.
          </div>
        ) : (
          <div className={getGridColumnsClass(layout, device)}>
            {fields.map((f) => {
              if (!isFieldVisible(f, values)) return null;
              const style = f.style || {};
              const spanCls = getFieldSpanClass(f, layout, device);
              const alignCls = ALIGN_MAP[style.align || "left"] || "text-left";
              const marginCls = MARGIN_MAP[style.marginBottom || "none"] || "";
              const accent = style.accentColor || "#f05a1a";
              const err = errors[f.name];
              const fieldVal = values[f.name];

              return (
                <div
                  key={f.id || f.name}
                  className={`${spanCls} ${alignCls} ${marginCls}`}
                >
                  {f.type !== "checkbox" && (
                    <label className="block text-xs font-semibold text-[#2d2c29] mb-1.5">
                      {f.label}
                      {f.required && (
                        <span className="text-[#f05a1a] ml-1">*</span>
                      )}
                    </label>
                  )}

                  {f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      value={fieldVal || ""}
                      onChange={(e) => handleChange(f.name, e.target.value)}
                      placeholder={f.placeholder || ""}
                      className={`${inputVariantCls(style, err)} resize-y`}
                    />
                  ) : f.type === "dropdown" || f.type === "select" ? (
                    <select
                      value={fieldVal || ""}
                      onChange={(e) => handleChange(f.name, e.target.value)}
                      className={inputVariantCls(style, err)}
                    >
                      <option value="">
                        {f.placeholder || "-- Select an option --"}
                      </option>
                      {(f.options || []).map((opt, idx) => (
                        <option key={idx} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "multiselect" ? (
                    <div className="flex flex-wrap gap-2 p-2.5 rounded-xl border border-[#e3e0d6] bg-[#faf9f6]">
                      {(f.options || []).map((opt, idx) => {
                        const selected =
                          Array.isArray(fieldVal) && fieldVal.includes(opt);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => toggleMultiOption(f.name, opt)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                              selected
                                ? "text-white border-transparent shadow-xs"
                                : "bg-white text-[#44423d] border-[#dedad0] hover:border-[#b5b1a7]"
                            }`}
                            style={
                              selected ? { backgroundColor: accent } : undefined
                            }
                          >
                            {selected && <Check size={11} />}
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : f.type === "radio" ? (
                    <div className="space-y-2">
                      {(f.options || []).map((opt, idx) => (
                        <label
                          key={idx}
                          className="flex items-center gap-2.5 text-sm text-[#2d2c29] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`preview_${f.name}`}
                            checked={fieldVal === opt}
                            onChange={() => handleChange(f.name, opt)}
                            style={{ accentColor: accent }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  ) : f.type === "checkbox" ? (
                    <label className="flex items-start gap-2.5 text-sm text-[#2d2c29] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(fieldVal)}
                        onChange={(e) => handleChange(f.name, e.target.checked)}
                        className="mt-1"
                        style={{ accentColor: accent }}
                      />
                      <span>
                        {f.label}
                        {f.required && (
                          <span className="text-[#f05a1a] ml-1">*</span>
                        )}
                      </span>
                    </label>
                  ) : f.type === "file" ? (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-[#d5d2c8] bg-[#faf9f6] text-xs text-[#66635c]">
                      <Paperclip size={14} />
                      <span>File upload preview (active on live page)</span>
                    </div>
                  ) : (
                    <input
                      type={
                        f.type === "phone"
                          ? "tel"
                          : f.type === "url"
                            ? "url"
                            : f.type
                      }
                      value={fieldVal || ""}
                      onChange={(e) => handleChange(f.name, e.target.value)}
                      placeholder={f.placeholder || ""}
                      className={inputVariantCls(style, err)}
                    />
                  )}

                  {f.helpText && (
                    <p className="text-[11px] text-[#7a7872] mt-1 m-0">
                      {f.helpText}
                    </p>
                  )}
                  {err && (
                    <p className="text-[11px] text-red-600 font-medium mt-1 m-0">
                      {err}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {testSuccess && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            {formData?.successMessage || "Validation passed! Preview ready."}
          </div>
        )}

        <div className={`flex pt-2 ${submitWrapCls}`}>
          <button
            type="submit"
            className={`${
              submitAlign === "full" || device === "mobile" ? "w-full" : ""
            } inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl text-xs font-semibold text-white border-none cursor-pointer transition-opacity hover:opacity-90`}
            style={{
              backgroundColor:
                fields.find((x) => x.style?.accentColor)?.style?.accentColor ||
                "#f05a1a",
            }}
          >
            <Send size={13} />
            <span>{formData?.submitButtonText || "Submit"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
