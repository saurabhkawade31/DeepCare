/**
 * Export an array of objects to CSV and trigger browser download.
 */
export function exportToCSV(filename, rows, columns) {
  if (!rows || rows.length === 0) return false;

  const cols =
    columns ||
    Object.keys(rows[0]).map((key) => ({
      key,
      label: key,
    }));

  const escapeCell = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const headerLine = cols.map((c) => escapeCell(c.label)).join(',');
  const dataLines = rows.map((row) =>
    cols
      .map((c) => {
        const raw = typeof c.accessor === 'function' ? c.accessor(row) : row[c.key];
        return escapeCell(raw);
      })
      .join(',')
  );

  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
