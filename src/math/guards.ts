export function ensureNumber(...values: unknown[]) {
    for (const value of values) {
        if (typeof value !== "number" || Number.isNaN(value)) {
            throw new TypeError("Value must be a non-NaN number")
        }
    }
}
