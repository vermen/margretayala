import type { BindParameters } from "oracledb";

const dialectParts = /'(?:''|[^'])*'|"(?:[^"]|"")*"|--[^\r\n]*|\/\*[\s\S]*?\*\/|(?<!:):[a-z][a-z0-9_]*|\bNUMTODSINTERVAL\(\s*(\d+)\s*,\s*'(minute|hour|day)'\s*\)|\bSYSTIMESTAMP\b/gi;

export function createPostgresStatement(sql: string, binds: BindParameters = {}) {
  if (Array.isArray(binds)) throw new Error("Para PostgreSQL, usa parámetros SQL con nombre.");
  const values: unknown[] = [];
  const positions = new Map<string, number>();
  const aliases = new Set<string>();

  const text = sql.replace(dialectParts, (part: string, interval?: string, unit?: string) => {
    if (interval && unit) return `INTERVAL '${interval} ${unit}'`;
    if (part.toUpperCase() === "SYSTIMESTAMP") return "clock_timestamp()";
    if (part.startsWith('"')) aliases.add(part.slice(1, -1).replaceAll('""', '"'));
    if (!part.startsWith(":")) return part;

    const name = part.slice(1);
    const position = positions.get(name);
    if (position !== undefined) return `$${position}`;
    if (!Object.hasOwn(binds, name)) throw new Error(`Falta el parámetro SQL ${name}.`);
    const bind = binds[name];
    values.push(bind && typeof bind === "object" && "val" in bind ? bind.val : bind);
    positions.set(name, values.length);
    return `$${values.length}`;
  });

  return { text, values, aliases };
}
