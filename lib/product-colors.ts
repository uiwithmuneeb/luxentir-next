
export function parseSavedColors(value: unknown): string[] {
  let values: unknown = value;

  if (typeof values === "string") {
    const raw = values;

    try {
      values = JSON.parse(raw);
    } catch {
      values = raw.split(",");
    }
  }

  if (!Array.isArray(values)) return [];

  const colors: string[] = [];
  const seen = new Set<string>();

  for (const item of values) {
    if (typeof item !== "string") continue;

    const color = item.trim();
    const key = color.toLowerCase();

    if (!color || seen.has(key)) continue;

    seen.add(key);
    colors.push(color);
  }

  return colors;
}

type ColorValidationResult =
  | { ok: true; colors: string[] }
  | { ok: false; message: string };

export function validateProductColors(
  value: unknown,
  status: string
): ColorValidationResult {
  if (!Array.isArray(value)) {
    return {
      ok: false,
      message: "Invalid color list.",
    };
  }

  const colors: string[] = [];
  const seen = new Set<string>();

  for (const item of value) {
    if (typeof item !== "string") {
      return {
        ok: false,
        message: "Invalid color name.",
      };
    }

    const color = item.trim();
    const key = color.toLowerCase();

    if (!color || color.length > 50 || /[<>\u0000-\u001f\u007f]/.test(color)) {
      return {
        ok: false,
        message: "Please enter a valid color name (1-50 characters).",
      };
    }

    if (seen.has(key)) {
      return {
        ok: false,
        message: "Duplicate colors are not allowed.",
      };
    }

    seen.add(key);
    colors.push(color);
  }

  if (status === "Active" && colors.length === 0) {
    return {
      ok: false,
      message: "Add at least one color before publishing.",
    };
  }

  return { ok: true, colors };
}
