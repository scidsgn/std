import { Optional } from "../types/optional"
import type { Collector } from "./collector"

export class Stream<TValue> implements Iterable<TValue> {
    readonly #iterable: Iterable<TValue>

    constructor(iterable: Iterable<TValue>) {
        this.#iterable = iterable
    }

    static concat<TValue>(...streams: Stream<TValue>[]) {
        function* generator() {
            for (const stream of streams) {
                yield* stream
            }
        }

        return new Stream(generator())
    }

    static empty<TValue>() {
        function* generator() {}

        return new Stream<TValue>(generator())
    }

    static generate<TValue>(generatorFn: () => TValue) {
        function* generator() {
            while (true) {
                yield generatorFn()
            }
        }

        return new Stream(generator())
    }

    static iterate<TValue>(
        iteratorFn: (value: TValue) => TValue,
        initial: TValue,
    ) {
        function* generator() {
            let value = initial

            yield value

            while (true) {
                value = iteratorFn(value)
                yield value
            }
        }

        return new Stream(generator())
    }

    [Symbol.iterator]() {
        return this.#iterable[Symbol.iterator]()
    }

    every(predicateFn: (value: TValue) => boolean) {
        for (const value of this.#iterable) {
            if (!predicateFn(value)) {
                return false
            }
        }

        return true
    }

    some(predicateFn: (value: TValue) => boolean) {
        for (const value of this.#iterable) {
            if (predicateFn(value)) {
                return true
            }
        }

        return false
    }

    includes(expectedValue: TValue) {
        for (const value of this.#iterable) {
            if (value === expectedValue) {
                return true
            }
        }

        return false
    }

    count() {
        let count = 0

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        for (const _value of this.#iterable) {
            count++
        }

        return count
    }

    distinct() {
        function* newGenerator(this: Stream<TValue>) {
            const alreadySeen = new Set<TValue>()

            for (const value of this.#iterable) {
                if (!alreadySeen.has(value)) {
                    yield value
                    alreadySeen.add(value)
                }
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    distinctHashed<THash>(hashFn: (value: TValue) => THash) {
        function* newGenerator(this: Stream<TValue>) {
            const alreadySeen = new Set<THash>()

            for (const value of this.#iterable) {
                const hash = hashFn(value)

                if (!alreadySeen.has(hash)) {
                    yield value
                    alreadySeen.add(hash)
                }
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    findFirst(predicateFn: (value: TValue) => boolean) {
        for (const value of this.#iterable) {
            if (predicateFn(value)) {
                return Optional.of(value)
            }
        }

        return Optional.empty<TValue>()
    }

    filter(predicateFn: (value: TValue) => boolean) {
        function* newGenerator(this: Stream<TValue>) {
            for (const value of this.#iterable) {
                if (predicateFn(value)) {
                    yield value
                }
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    map<TOtherValue>(mapFn: (value: TValue) => TOtherValue) {
        function* newGenerator(this: Stream<TValue>) {
            for (const value of this.#iterable) {
                yield mapFn(value)
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    mapOptional<TOtherValue>(mapFn: (value: TValue) => Optional<TOtherValue>) {
        function* newGenerator(this: Stream<TValue>) {
            for (const value of this.#iterable) {
                const optional = mapFn(value)
                if (optional.hasValue) {
                    yield optional.get()
                }
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    flatMap<TOtherValue>(mapFn: (value: TValue) => Stream<TOtherValue>) {
        function* newGenerator(this: Stream<TValue>) {
            for (const value of this.#iterable) {
                yield* mapFn(value)
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    reduce<TOtherValue>(
        reduceFn: (acc: TOtherValue, value: TValue) => TOtherValue,
        initial: TOtherValue,
    ) {
        function* newGenerator(this: Stream<TValue>) {
            let accumulator = initial

            for (const value of this.#iterable) {
                accumulator = reduceFn(accumulator, value)
                yield accumulator
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    limit(numItems: number) {
        function* newGenerator(this: Stream<TValue>) {
            if (numItems <= 0) {
                return
            }

            let count = 0

            for (const value of this.#iterable) {
                yield value
                count += 1

                if (count >= numItems) {
                    return
                }
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    skip(numItems: number) {
        function* newGenerator(this: Stream<TValue>) {
            let skipsRemaining = numItems

            for (const value of this.#iterable) {
                if (skipsRemaining > 0) {
                    skipsRemaining -= 1
                } else {
                    yield value
                }
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    forEach(fn: (value: TValue) => void) {
        for (const value of this.#iterable) {
            fn(value)
        }
    }

    inspect(inspectFn: (value: TValue) => void) {
        function* newGenerator(this: Stream<TValue>) {
            for (const value of this.#iterable) {
                inspectFn(value)
                yield value
            }
        }

        return new Stream(newGenerator.bind(this)())
    }

    collect<TReturn, TAccumulator>(
        collector: Collector<TValue, TAccumulator, TReturn>,
    ) {
        let accumulator = collector.start()

        for (const value of this.#iterable) {
            accumulator = collector.collect(value, accumulator)
        }

        return collector.finish(accumulator)
    }

    toArray() {
        return Array.from(this.#iterable)
    }

    toMap<TMapKey, TMapValue>(
        keyFn: (value: TValue) => TMapKey,
        valueFn: (value: TValue) => TMapValue,
    ) {
        return new Map(this.map((v) => [keyFn(v), valueFn(v)]))
    }

    toSet() {
        return new Set(this.#iterable)
    }
}
