export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function readText(value, { min = 1, max = 200 } = {}) {
  if (typeof value !== "string") return null;

  const text = value.trim();

  if (text.length < min || text.length > max) return null;

  return text;
}

export function readInteger(value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const number = Number(value);

  if (!Number.isSafeInteger(number) || number < min || number > max) {
    return null;
  }

  return number;
}

export function isObjectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}