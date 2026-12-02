export function toEndMillis(rawEndsAt) {
    if (!rawEndsAt) return null;
    if (typeof rawEndsAt?.toMillis === "function") {
        return rawEndsAt.toMillis();
    }
    const ms = new Date(rawEndsAt).getTime();
    return Number.isNaN(ms) ? null : ms;
}

export function getTimeRemaining(rawEndsAt) {
    const endMillis =
        typeof rawEndsAt === "number" ? rawEndsAt : toEndMillis(rawEndsAt);

    if (!endMillis) return null;

    const diff = endMillis - Date.now();
    if (diff <= 0) return null;

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds };
}

export function formatCountdown(rawEndsAt) {
    const remaining = getTimeRemaining(rawEndsAt);

    if (!remaining) {
        return "This daily special has ended.";
    }

    const { days, hours, minutes } = remaining;

    if (days === 0 && hours === 0 && minutes < 1) {
        return "Under 1 min";
    }

    const parts = [];
    if (days > 0) parts.push(`${days} d`);
    if (hours > 0) parts.push(`${hours} h`);
    if (minutes > 0 || parts.length === 0) parts.push(`${minutes} min`);

    return parts.join(" ");
}
