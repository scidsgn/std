import { describe, expect, it } from "vitest"

import { Range } from "./range"

describe("Range", () => {
    it("should report values in or out of range", () => {
        const range = new Range(0, 1)

        expect(range.includes(0.5)).toBeTruthy()
        expect(range.includes(-1)).toBeFalsy()
        expect(range.includes(2)).toBeFalsy()
    })

    it("should handle endpoints in a closed range", () => {
        const range = new Range(0, 1, {
            startMode: "closed",
            endMode: "closed",
        })

        expect(range.includes(0)).toBeTruthy()
        expect(range.includes(1)).toBeTruthy()
    })

    it("should handle endpoints in a open range", () => {
        const range = new Range(0, 1, {
            startMode: "open",
            endMode: "open",
        })

        expect(range.includes(0)).toBeFalsy()
        expect(range.includes(1)).toBeFalsy()
    })

    it("should handle endpoints in a clopen range", () => {
        const range1 = new Range(0, 1, {
            startMode: "open",
            endMode: "closed",
        })

        expect(range1.includes(0)).toBeFalsy()
        expect(range1.includes(1)).toBeTruthy()

        const range2 = new Range(0, 1, {
            startMode: "closed",
            endMode: "open",
        })

        expect(range2.includes(0)).toBeTruthy()
        expect(range2.includes(1)).toBeFalsy()
    })

    it("should default to a closed range", () => {
        const range = new Range(0, 1)

        expect(range.includes(0)).toBeTruthy()
        expect(range.includes(1)).toBeTruthy()
    })

    it("should report range invalidity", () => {
        expect(new Range(0, 1).isInvalid).toBeFalsy()
        expect(new Range(0, 0).isInvalid).toBeFalsy()
        expect(new Range(0, -1).isInvalid).toBeTruthy()
    })

    it("should report range emptiness", () => {
        expect(new Range(0, 1).isEmpty).toBeFalsy()
        expect(new Range(0, 0).isEmpty).toBeFalsy()
        expect(new Range(0, -1).isEmpty).toBeTruthy()

        expect(
            new Range(0, 0, { startMode: "open", endMode: "closed" }).isEmpty,
        ).toBeFalsy()

        expect(
            new Range(0, 0, { startMode: "closed", endMode: "open" }).isEmpty,
        ).toBeFalsy()

        expect(
            new Range(0, 0, { startMode: "open", endMode: "open" }).isEmpty,
        ).toBeTruthy()
    })

    it("should treat uncertain endpoints as included", () => {
        expect(
            new Range(0, 0, { startMode: "closed", endMode: "open" }).includes(
                0,
            ),
        ).toBeTruthy()
        expect(
            new Range(0, 0, { startMode: "open", endMode: "closed" }).includes(
                0,
            ),
        ).toBeTruthy()
    })

    it("should disallow non-numbers", () => {
        expect(() => {
            new Range("a" as unknown as number, 2)
        }).toThrow()

        expect(() => {
            new Range(1, "b" as unknown as number)
        }).toThrow()
    })

    it("should retrieve range details", () => {
        const range = new Range(0, 1, {
            startMode: "closed",
            endMode: "open",
        })

        expect(range.start).toBe(0)
        expect(range.end).toBe(1)
        expect(range.startMode).toBe("closed")
        expect(range.endMode).toBe("open")
    })
})
