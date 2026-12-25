"use client";
export default function CsvButton({ rows }) {
  return <button className="btn-outline" onClick={() => {
    // Prefix formula characters so spreadsheet apps treat customer text as plain text.
    const cell = (v) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "bijlibox-orders.csv" }).click();
    URL.revokeObjectURL(url);
  }}>Download orders CSV</button>;
}
