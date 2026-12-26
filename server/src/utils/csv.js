// Minimal CSV writer. Cells starting with = + - @ are prefixed with ' so
// spreadsheet apps never run submitted text as a formula.
const cell = (v) => {
  if (v === null || v === undefined) return '';
  let s = v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(columns, rows) {
  const lines = [columns.map((c) => cell(c.header)).join(',')];
  for (const r of rows) lines.push(columns.map((c) => cell(c.value(r))).join(','));
  return '\ufeff' + lines.join('\r\n') + '\r\n'; // BOM so Excel reads UTF-8
}

export const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
