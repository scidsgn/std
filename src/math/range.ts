import { Err, wrapThrowing } from "../types/result"
import { ensureNumber } from "./guards"

type RangeEndpointMode = "open" | "closed"

interface RangeConstructorOptions {
    startMode?: RangeEndpointMode
    endMode?: RangeEndpointMode
}

export class Range {
    readonly #start: number
    readonly #end: number

    readonly #startMode: RangeEndpointMode
    readonly #endMode: RangeEndpointMode

    constructor(start: number, end: number, options?: RangeConstructorOptions) {
        ensureNumber(start, end)

        this.#start = start
        this.#end = end

        this.#startMode = options?.startMode ?? "closed"
        this.#endMode = options?.endMode ?? "closed"
    }

    get isInvalid() {
        return this.#start > this.#end
    }

    get isEmpty() {
        if (this.isInvalid) {
            return true
        }
        if (this.#startMode === "closed" || this.#endMode === "closed") {
            return false
        }

        return this.#start === this.#end
    }

    get start() {
        return this.#start
    }

    get end() {
        return this.#end
    }

    get startMode() {
        return this.#startMode
    }

    get endMode() {
        return this.#endMode
    }

    includes(value: number) {
        if (this.#startMode === "closed" && value === this.#start) {
            return true
        }
        if (this.#endMode === "closed" && value === this.#end) {
            return true
        }

        return value > this.#start && value < this.#end
    }

    lerp(value: number) {
        return lerp(value, this.#start, this.#end)
    }

    lerpSafe(value: number) {
        return lerpSafe(value, this.#start, this.#end)
    }

    lerpClamped(value: number) {
        return lerpClamped(value, this.#start, this.#end)
    }

    lerpClampedSafe(value: number) {
        return lerpClampedSafe(value, this.#start, this.#end)
    }

    unlerp(value: number) {
        return unlerp(value, this.#start, this.#end)
    }

    unlerpSafe(value: number) {
        return unlerpSafe(value, this.#start, this.#end)
    }
}

export function clamp(value: number, min: number, max: number) {
    ensureNumber(value, min, max)

    return Math.min(Math.max(value, min), max)
}

export function clampSafe(value: number, min: number, max: number) {
    return wrapThrowing<number, TypeError>(() => clamp(value, min, max))
}

export function lerp(value: number, start: number, end: number) {
    ensureNumber(value, start, end)

    return start + value * (end - start)
}

export function lerpSafe(value: number, start: number, end: number) {
    return wrapThrowing<number, TypeError>(() => lerp(value, start, end))
}

export function lerpClamped(value: number, start: number, end: number) {
    return lerp(clamp(value, 0, 1), start, end)
}

export function lerpClampedSafe(value: number, start: number, end: number) {
    return wrapThrowing<number, TypeError>(() => lerpClamped(value, start, end))
}

export function unlerp(value: number, start: number, end: number) {
    ensureNumber(value, start, end)

    return (value - start) / (end - start)
}

export function unlerpSafe(value: number, min: number, max: number) {
    if (min === max) {
        return Err.of(new TypeError("Start and end values must be different"))
    }

    return wrapThrowing<number, TypeError>(() => unlerp(value, min, max))
}
