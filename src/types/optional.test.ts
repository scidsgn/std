import { describe, expect, it, vi } from "vitest"

import { Optional } from "./optional"

describe("Optional", () => {
    it("should report emptiness", () => {
        expect(Optional.empty().hasValue).toBeFalsy()
        expect(Optional.of(123).hasValue).toBeTruthy()
    })

    it("should retrieve value", () => {
        expect(Optional.of(123).get()).toBe(123)
        expect(Optional.of(null).get()).toBe(null)
        expect(Optional.of(undefined).get()).toBe(undefined)
    })

    it("should throw when trying to .get() an empty optional", () => {
        expect(() => Optional.empty().get()).toThrow()
    })

    it("should create empty optionals from nullable values", () => {
        expect(Optional.ofNullable(123).hasValue).toBeTruthy()
        expect(Optional.ofNullable(null).hasValue).toBeFalsy()
        expect(Optional.ofNullable(undefined).hasValue).toBeFalsy()
    })

    it("should use default values if empty", () => {
        expect(Optional.empty().getOrNull()).toBe(null)
        expect(Optional.empty().getOrDefault(123)).toBe(123)
        expect(Optional.empty().getOrProvide(() => 123)).toBe(123)

        expect(Optional.of("hello").getOrNull()).toBe("hello")
        expect(Optional.of("hello").getOrDefault(123)).toBe("hello")
        expect(Optional.of("hello").getOrProvide(() => 123)).toBe("hello")
    })

    it("should map optional value", () => {
        const mapFn = (x: number) => x + 2

        expect(Optional.of(2).map(mapFn).get()).toBe(4)
        expect(Optional.empty<number>().map(mapFn).hasValue).toBeFalsy()
    })

    it("should unwrap optional returned from map function", () => {
        expect(
            Optional.of(2)
                .map((x) => Optional.of(x * 2))
                .get(),
        ).toBe(4)
    })

    it("should filter optional value", () => {
        expect(
            Optional.of(2)
                .filter((x) => x % 2 === 0)
                .get(),
        ).toBe(2)
        expect(Optional.of(1).filter((x) => x % 2 === 0).hasValue).toBeFalsy()
        expect(
            Optional.empty<number>().filter((x) => x % 2 === 0).hasValue,
        ).toBeFalsy()
    })

    it("should call inspect function on optional with value", () => {
        const inspectFn = vi.fn()
        Optional.of(2).inspect(inspectFn)

        expect(inspectFn).toHaveBeenCalledOnce()
        expect(inspectFn).toHaveBeenCalledWith(2)
    })

    it("should call inspect function on empty optional", () => {
        const inspectFn = vi.fn()
        Optional.empty().inspectEmpty(inspectFn)

        expect(inspectFn).toHaveBeenCalledOnce()
    })

    it("should not call inspect function", () => {
        const inspectFn = vi.fn()
        Optional.empty().inspect(inspectFn)
        Optional.of(2).inspectEmpty(inspectFn)

        expect(inspectFn).not.toHaveBeenCalled()
    })
})
