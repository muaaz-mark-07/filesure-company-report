/** Exact decimal handling, so an amount is never rounded without saying so. */
interface Decimal { negative: boolean; digits: string; exponent: number }

function parse(text: string): Decimal | null {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(text.trim());
  if (!match) return null;
  const fraction = match[3] ?? "";
  const all = (match[2]! + fraction).replace(/^0+/, "");
  const digits = all.replace(/0+$/, "");
  if (!digits) return { negative: false, digits: "0", exponent: 0 };
  return { negative: match[1] === "-", digits, exponent: Number(match[4] ?? 0) - fraction.length + all.length - digits.length };
}

export function sameDecimal(a: string, b: string): boolean {
  if (a === b) return true;
  const [x, y] = [parse(a), parse(b)];
  return Boolean(x && y && x.negative === y.negative && x.digits === y.digits && x.exponent === y.exponent);
}

export type Scaled = { ok: true; value: number; rounded: boolean } | { ok: false };

/**
 * Multiplies a decimal by a power of ten and returns a whole number. Halves round away from zero, and
 * `rounded` reports it. Fails when the result is too large for a number to hold exactly.
 */
export function scaleToInteger(text: string, power: number): Scaled {
  const d = parse(text);
  if (!d) return { ok: false };
  if (d.digits === "0") return { ok: true, value: 0, rounded: false };
  const shift = d.exponent + power;
  const wholeDigits = d.digits.length + shift;
  if (wholeDigits > 16) return { ok: false };
  if (wholeDigits < 0) return { ok: true, value: 0, rounded: true };
  let size = BigInt(d.digits);
  let rounded = false;
  if (shift >= 0) size *= 10n ** BigInt(shift);
  else {
    const divisor = 10n ** BigInt(-shift);
    const rest = size % divisor;
    rounded = rest !== 0n;
    size = size / divisor + (rest * 2n >= divisor ? 1n : 0n);
  }
  if (size > BigInt(Number.MAX_SAFE_INTEGER)) return { ok: false };
  return { ok: true, value: size === 0n ? 0 : d.negative ? -Number(size) : Number(size), rounded };
}

/** Numbers whose written digits JavaScript cannot hold, by the object that contains them. Null: digits unknown. */
export type WrittenNumbers = WeakMap<object, Record<string, string | null>>;

/** JSON.parse, but it notices numbers that lose digits on the way in. */
export function parseJson(source: string): { json: unknown; written: WrittenNumbers } {
  const written: WrittenNumbers = new WeakMap();
  const json: unknown = JSON.parse(source, function (this: object, key: string, value: unknown, context?: { source?: string }) {
    if (typeof value === "number") {
      const text = context?.source;
      // Older browsers do not provide the source text. 15 digits always survive; beyond that we cannot tell.
      const safe = text === undefined ? Number.isFinite(value) && (parse(String(value))?.digits.length ?? 99) <= 15 : sameDecimal(text, String(value));
      if (!safe) written.set(this, { ...written.get(this), [key]: text ?? null });
    }
    // Nothing downstream may alter a source record.
    return typeof value === "object" && value ? Object.freeze(value) : value;
  });
  return { json, written };
}
