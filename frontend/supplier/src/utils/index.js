export function FormatPrice(value) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

export function FormatDatetime(dateString) {
    const formatted = new Date(dateString).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });
    return formatted;
}

export function FormatDate(dateString) {
    const formatted = new Date(dateString).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
    return formatted;
}

// If number is more than 999, convert to K format, e.g., 1500 -> 1.5K, 150700 -> 150.7K
export function FormatNumberToK(value) {
    if (value >= 1000) {
        return (value / 1000).toFixed(1) + 'K';
    }
    return value;
}

export function FormatDateForInput(isoString) {
    if (!isoString) return '';

    const date = new Date(isoString);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
};
