export const FIELD_TYPES = [
  { value: "text", label: "Single-line Text", group: "basic" },
  { value: "email", label: "Email Address", group: "basic" },
  { value: "phone", label: "Phone Number", group: "basic" },
  { value: "number", label: "Number", group: "basic" },
  { value: "url", label: "Website / URL", group: "basic" },
  { value: "textarea", label: "Multi-line Textarea", group: "basic" },
  { value: "dropdown", label: "Dropdown Select", group: "choice" },
  { value: "multiselect", label: "Multi-Select", group: "choice" },
  { value: "radio", label: "Radio Buttons", group: "choice" },
  { value: "checkbox", label: "Checkbox", group: "choice" },
  { value: "date", label: "Date Picker", group: "advanced" },
  { value: "file", label: "File Upload", group: "advanced" },
];

export const OPTION_FIELD_TYPES = new Set([
  "dropdown",
  "select",
  "multiselect",
  "radio",
]);

export const DEFAULT_FORM_LAYOUT = {
  columns: 2, // 1 | 2 | 3 | 4 (desktop)
  tabletColumns: 2, // 1 | 2
  mobileColumns: 1, // 1 | 2
  gap: "md", // "sm" | "md" | "lg"
  cardPadding: "md", // "sm" | "md" | "lg"
  submitAlign: "center", // "left" | "center" | "right" | "full"
};

export function createDefaultField(type = "text", index = 0) {
  const meta = FIELD_TYPES.find((t) => t.value === type) || FIELD_TYPES[0];
  const uid = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const hasOptions = OPTION_FIELD_TYPES.has(type);

  return {
    id: uid,
    name: `${type}_${index + 1}`,
    label: meta.label,
    type,
    placeholder: hasOptions
      ? "Select an option..."
      : type === "checkbox"
        ? "I agree to the terms"
        : `Enter ${meta.label.toLowerCase()}...`,
    required: false,
    defaultValue:
      type === "checkbox" ? false : type === "multiselect" ? [] : "",
    options: hasOptions ? ["Option 1", "Option 2", "Option 3"] : [],
    helpText: "",
    validation: {
      minLength: "",
      maxLength: "",
      min: "",
      max: "",
      pattern: "",
      customMessage: "",
    },
    style: {
      width: "full",
      colSpan: "full", // "1" | "2" | "3" | "4" | "half" | "full"
      mobileSpan: "full", // "auto" | "full"
      align: "left", // "left" | "center" | "right"
      height: "md", // "sm" | "md" | "lg"
      marginBottom: "none", // "none" | "sm" | "md" | "lg"
      borderRadius: "lg", // "none" | "sm" | "md" | "lg" | "full"
      variant: "default",
      accentColor: "",
    },
    conditional: {
      enabled: false,
      field: "",
      operator: "equals",
      value: "",
    },
  };
}

export function getFieldSpanClass(
  field,
  layout = DEFAULT_FORM_LAYOUT,
  device = "responsive",
) {
  if (device === "mobile") {
    return "col-span-full";
  }

  const cols = Number(layout?.columns || 2);
  const tabCols = Number(layout?.tabletColumns || Math.min(cols, 2));
  const span = field?.style?.colSpan || field?.style?.width || "full";

  if (device === "tablet") {
    if (tabCols <= 1 || span === "full") return "col-span-full";
    if (span === "half" || Number(span) === 1) return "col-span-1";
    return "col-span-full";
  }

  if (device === "desktop") {
    if (span === "full") return "col-span-full";
    if (span === "half") return cols >= 4 ? "col-span-2" : "col-span-1";
    const num = Math.min(Number(span) || 1, cols);
    if (num === 4) return "col-span-4";
    if (num === 3) return "col-span-3";
    if (num === 2) return "col-span-2";
    return "col-span-1";
  }

  const mobileSpan = field?.style?.mobileSpan || "full";
  const mobileCls = mobileSpan === "full" ? "col-span-full" : "col-span-1";

  if (span === "full") return "col-span-full";
  if (span === "half") {
    if (cols >= 4) return `${mobileCls} sm:col-span-2`;
    return `${mobileCls} sm:col-span-1`;
  }
  const num = Number(span);
  if (num === 4) return `${mobileCls} sm:col-span-2 lg:col-span-4`;
  if (num === 3) return `${mobileCls} sm:col-span-2 lg:col-span-3`;
  if (num === 2) return `${mobileCls} sm:col-span-2`;
  return `${mobileCls} sm:col-span-1`;
}

export function getGridColumnsClass(
  layout = DEFAULT_FORM_LAYOUT,
  device = "responsive",
) {
  const desk = Number(layout?.columns || 2);
  const tab = Number(layout?.tabletColumns || Math.min(desk, 2));
  const mob = Number(layout?.mobileColumns || 1);

  const gapMap = {
    sm: "gap-3",
    md: "gap-5",
    lg: "gap-7",
  };
  const gapCls =
    device === "mobile" ? "gap-3.5" : gapMap[layout?.gap || "md"] || "gap-5";

  if (device === "mobile") {
    return `grid grid-cols-1 ${gapCls}`;
  }

  if (device === "tablet") {
    const tabOnlyCls = tab === 2 ? "grid-cols-2" : "grid-cols-1";
    return `grid ${tabOnlyCls} ${gapCls}`;
  }

  if (device === "desktop") {
    const deskOnlyCls =
      desk === 4
        ? "grid-cols-4"
        : desk === 3
          ? "grid-cols-3"
          : desk === 1
            ? "grid-cols-1"
            : "grid-cols-2";
    return `grid ${deskOnlyCls} ${gapCls}`;
  }

  const mobCls = mob === 2 ? "grid-cols-2" : "grid-cols-1";
  const tabCls =
    tab === 2
      ? "sm:grid-cols-2"
      : tab === 1
        ? "sm:grid-cols-1"
        : "sm:grid-cols-2";
  const deskCls =
    desk === 4
      ? "lg:grid-cols-4"
      : desk === 3
        ? "lg:grid-cols-3"
        : desk === 1
          ? "lg:grid-cols-1"
          : "lg:grid-cols-2";

  return `grid ${mobCls} ${tabCls} ${deskCls} ${gapCls}`;
}

/**
 * Evaluates whether a field should be visible given current form values.
 */
export function isFieldVisible(field, values = {}) {
  const cond = field?.conditional;
  if (!cond?.enabled || !cond.field) return true;

  const rawTarget = values[cond.field];
  const expected = String(cond.value ?? "")
    .trim()
    .toLowerCase();

  const isEmpty =
    rawTarget === undefined ||
    rawTarget === null ||
    (Array.isArray(rawTarget)
      ? rawTarget.length === 0
      : String(rawTarget).trim() === "");

  switch (cond.operator) {
    case "is_empty":
      return isEmpty;
    case "is_not_empty":
      return !isEmpty;
    case "contains": {
      if (Array.isArray(rawTarget)) {
        return rawTarget.some((item) =>
          String(item).toLowerCase().includes(expected),
        );
      }
      return String(rawTarget ?? "")
        .toLowerCase()
        .includes(expected);
    }
    case "not_equals": {
      if (Array.isArray(rawTarget)) {
        return !rawTarget.some(
          (item) => String(item).toLowerCase() === expected,
        );
      }
      return (
        String(rawTarget ?? "")
          .trim()
          .toLowerCase() !== expected
      );
    }
    case "equals":
    default: {
      if (Array.isArray(rawTarget)) {
        return rawTarget.some(
          (item) => String(item).toLowerCase() === expected,
        );
      }
      return (
        String(rawTarget ?? "")
          .trim()
          .toLowerCase() === expected
      );
    }
  }
}

/**
 * Builds initial form values respecting each field's defaultValue.
 */
export function buildInitialValues(fields = []) {
  const initial = {};
  for (const f of fields) {
    if (!f?.name) continue;
    if (f.type === "checkbox") {
      initial[f.name] = Boolean(
        f.defaultValue === true || f.defaultValue === "true",
      );
    } else if (f.type === "multiselect") {
      if (Array.isArray(f.defaultValue)) {
        initial[f.name] = f.defaultValue;
      } else if (typeof f.defaultValue === "string" && f.defaultValue.trim()) {
        initial[f.name] = f.defaultValue
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      } else {
        initial[f.name] = [];
      }
    } else if (f.defaultValue !== undefined && f.defaultValue !== "") {
      initial[f.name] = String(f.defaultValue);
    } else if (
      (f.type === "select" || f.type === "dropdown") &&
      Array.isArray(f.options) &&
      f.options[0]
    ) {
      initial[f.name] = f.options[0];
    } else {
      initial[f.name] = "";
    }
  }
  return initial;
}

/**
 * Validates visible fields against required, type, and custom validation rules.
 */
export function validateFormValues(fields = [], values = {}, files = {}) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const urlRegex = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=+#]*)?$/i;

  for (const f of fields) {
    if (!f?.name || !isFieldVisible(f, values)) continue;

    const val = values[f.name];
    const file = files[f.name];
    const rules = f.validation || {};
    const customMsg = rules.customMessage?.trim();

    if (f.required) {
      if (f.type === "file") {
        if (!file) {
          errors[f.name] = customMsg || `Please upload a file for ${f.label}.`;
          continue;
        }
      } else if (f.type === "checkbox") {
        if (!val) {
          errors[f.name] = customMsg || `${f.label} must be checked.`;
          continue;
        }
      } else if (f.type === "multiselect") {
        if (!Array.isArray(val) || val.length === 0) {
          errors[f.name] =
            customMsg || `Please select at least one option for ${f.label}.`;
          continue;
        }
      } else if (val === undefined || val === null || !String(val).trim()) {
        errors[f.name] = customMsg || `${f.label} is required.`;
        continue;
      }
    }

    const strVal = Array.isArray(val) ? "" : String(val ?? "").trim();
    if (!strVal) continue;

    if (f.type === "email" && !emailRegex.test(strVal)) {
      errors[f.name] = customMsg || "Please enter a valid email address.";
      continue;
    }

    if (f.type === "phone") {
      const digits = strVal.replace(/\D/g, "");
      if (digits.length < 7) {
        errors[f.name] =
          customMsg || "Please enter a valid phone number (at least 7 digits).";
        continue;
      }
    }

    if (f.type === "url" && !urlRegex.test(strVal)) {
      errors[f.name] = customMsg || "Please enter a valid URL.";
      continue;
    }

    if (f.type === "number") {
      const num = Number(strVal);
      if (Number.isNaN(num)) {
        errors[f.name] = customMsg || "Please enter a valid number.";
        continue;
      }
      if (
        rules.min !== "" &&
        rules.min !== undefined &&
        num < Number(rules.min)
      ) {
        errors[f.name] =
          customMsg || `${f.label} must be at least ${rules.min}.`;
        continue;
      }
      if (
        rules.max !== "" &&
        rules.max !== undefined &&
        num > Number(rules.max)
      ) {
        errors[f.name] =
          customMsg || `${f.label} must be at most ${rules.max}.`;
        continue;
      }
    }

    if (f.type === "date" && Number.isNaN(Date.parse(strVal))) {
      errors[f.name] = customMsg || "Please select a valid date.";
      continue;
    }

    if (
      rules.minLength !== "" &&
      rules.minLength !== undefined &&
      strVal.length < Number(rules.minLength)
    ) {
      errors[f.name] =
        customMsg ||
        `${f.label} must be at least ${rules.minLength} characters.`;
      continue;
    }

    if (
      rules.maxLength !== "" &&
      rules.maxLength !== undefined &&
      strVal.length > Number(rules.maxLength)
    ) {
      errors[f.name] =
        customMsg ||
        `${f.label} must be at most ${rules.maxLength} characters.`;
      continue;
    }

    if (rules.pattern && String(rules.pattern).trim()) {
      try {
        const re = new RegExp(rules.pattern);
        if (!re.test(strVal)) {
          errors[f.name] = customMsg || `${f.label} format is invalid.`;
        }
      } catch {
        // Ignore invalid user-supplied regex in client validation
      }
    }
  }

  return errors;
}
