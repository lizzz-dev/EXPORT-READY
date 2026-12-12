/** Strict comma-separated UTF-8 records, including quoted newlines and doubled quotes. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '');
  if (!text) return [];
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false, closed = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else field += char;
      continue;
    }
    if (char === ',' || char === '\r' || char === '\n') {
      row.push(field); field = ''; closed = false;
      if (char !== ',') {
        rows.push(row); row = [];
        if (char === '\r' && text[i + 1] === '\n') i++;
      }
    } else if (char === '"' && field === '' && !closed) quoted = true;
    else {
      if (closed || char === '"') throw new Error('Invalid CSV quoting.');
      field += char;
    }
  }
  if (quoted) throw new Error('Unterminated CSV quote.');
  if (field || row.length || closed) { row.push(field); rows.push(row); }
  return rows;
}

/** CSV quoting alone does not prevent spreadsheet formula execution. JSON stays unchanged. */
export function encodeCsv(rows: string[][], protectSpreadsheet = false): string {
  return rows.map(row => row.map(value => {
    const safe = protectSpreadsheet && /^[\s]*[=+\-@\t\r\n]/u.test(value) ? `'${value}` : value;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(',')).join('\r\n') + '\r\n';
}
