export function formatPrice(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

// Định dạng chuẩn: DD/MM/YYYY HH:mm (VD: 23/05/2019 14:29)
export function formatDateTime(dateInput) {
  if (!dateInput) return "—";

  if (typeof dateInput === "string") {
    const trimmed = dateInput.trim();
    // TH1: "12:52:46 21/11/2026" (giờ có giây ở trước, ngày ở sau)
    if (trimmed.includes(" ")) {
      const parts = trimmed.split(/\s+/);
      if (parts[0].includes(":")) {
        const timeParts = parts[0].split(":");
        return `${parts[1]} ${timeParts[0].padStart(2, "0")}:${timeParts[1].padStart(2, "0")}`;
      }
      // TH2: "2024-03-10 09:15" hoặc "10/03/2024 09:15"
      if (parts[1].includes(":")) {
        const timeParts = parts[1].split(":");
        const timeStr = `${timeParts[0].padStart(2, "0")}:${timeParts[1].padStart(2, "0")}`;
        if (parts[0].includes("-")) {
          const [y, m, d] = parts[0].split("-");
          return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y} ${timeStr}`;
        }
        return `${parts[0]} ${timeStr}`;
      }
    }
  }

  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return dateInput;

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const formatted = formatDateTime(dateStr);
  return formatted.includes(" ") ? formatted.split(" ")[0] : formatted;
}
