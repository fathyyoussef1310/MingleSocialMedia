export type TimeUnit = "seconds" | "minutes" | "hours" | "days";
export function toMins(time: number, unit: TimeUnit): number {
    switch (unit) {
        case "seconds":
            return time * 1000;
        case "minutes":
            return time * 60 * 1000;
        case "hours":
            return time * 60 * 60 * 1000;
        case "days":
            return time * 60 * 60 * 1000 * 24;
        default:
            return time;
    }
}

export function toSeconds(time: number, unit: TimeUnit): number {
    switch (unit) {
        case "seconds":
            return time;
        case "minutes":
            return time * 60;
        case "hours":
            return time * 60 * 60;
        case "days":
            return time * 60 * 60 * 24;
        default:
            return time;
    }
}

export default {
    toMins,
    toSeconds,
};
