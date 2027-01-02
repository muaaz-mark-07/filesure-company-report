/** A field written more than once in the same object. JSON.parse keeps only the last, so the others would vanish. */
export interface RepeatedField {
  /** Where the object is: keys and list positions from the top of the file. */
  path: (string | number)[];
  name: string;
  /** Every value, as written in the file. */
  values: string[];
}

interface Frame { list: boolean; at: string | number | null; start: number; seen: Map<string, string[]> | null }

/** Reads valid JSON text once, looking only at names and nesting. */
export function findRepeatedFields(source: string): RepeatedField[] {
  const found: RepeatedField[] = [];
  const stack: Frame[] = [];
  let lastText = "";
  const endValue = (frame: Frame, end: number) => {
    if (frame.list || frame.at === null) return;
    const name = String(frame.at);
    const values = (frame.seen ??= new Map()).get(name);
    const value = source.slice(frame.start, end).trim();
    if (values) values.push(value);
    else frame.seen.set(name, [value]);
  };
  for (const { 0: token, index } of source.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\],:]/g)) {
    const top = stack.at(-1);
    if (token === "{" || token === "[") stack.push({ list: token === "[", at: token === "[" ? 0 : null, start: index, seen: null });
    else if (token === ":") Object.assign(top!, { at: JSON.parse(lastText) as string, start: index + 1 });
    else if (token === ",") {
      endValue(top!, index);
      top!.at = top!.list ? (top!.at as number) + 1 : null;
    } else if (token === "}" || token === "]") {
      endValue(top!, index);
      stack.pop();
      for (const [name, values] of top!.seen ?? []) if (values.length > 1) found.push({ path: stack.map((f) => f.at!), name, values });
    } else lastText = token;
  }
  return found;
}
