import { Optional } from "../types/optional"
import type { AsyncCollector, Collector } from "./collector"
import { Emitter } from "./emitter"
import type { Stream } from "./stream"

export class AsyncStream<TValue> implements AsyncIterable<TValue> {
    readonly #iterable: AsyncIterable<TValue>

    constructor(iterable: AsyncIterable<TValue>) {
        this.#iterable = iterable
    }

    static concat<TValue>(
        ...streams: (AsyncStream<TValue> | Stream<TValue>)[]
    ) {
        async function* generator() {
            for (const stream of streams) {
                yield* stream
            }
        }

        return new AsyncStream(generator())
    }

    static empty<TValue>() {
        async function* generator() {}

        return new AsyncStream<TValue>(generator())
    }

    static generate<TValue>(generatorFn: () => TValue | PromiseLike<TValue>) {
        async function* generator() {
            while (true) {
                yield await generatorFn()
            }
        }

        return new AsyncStream(generator())
    }

    static iterate<TValue>(
        iteratorFn: (value: TValue) => TValue | PromiseLike<TValue>,
        initial: TValue,
    ) {
        async function* generator() {
            let value = initial

            yield value

            while (true) {
                value = await iteratorFn(value)
                yield value
            }
        }

        return new AsyncStream(generator())
    }

    [Symbol.asyncIterator]() {
        return this.#iterable[Symbol.asyncIterator]()
    }

    async every(
        predicateFn: (value: TValue) => boolean | PromiseLike<boolean>,
    ) {
        for await (const value of this.#iterable) {
            if (!(await predicateFn(value))) {
                return false
            }
        }

        return true
    }

    async some(predicateFn: (value: TValue) => boolean | PromiseLike<boolean>) {
        for await (const value of this.#iterable) {
            if (await predicateFn(value)) {
                return true
            }
        }

        return false
    }

    async includes(expectedValue: TValue) {
        for await (const value of this.#iterable) {
            if (value === expectedValue) {
                return true
            }
        }

        return false
    }

    async count() {
        let count = 0

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        for await (const _value of this.#iterable) {
            count++
        }

        return count
    }

    distinct() {
        async function* newGenerator(this: AsyncStream<TValue>) {
            const alreadySeen = new Set<TValue>()

            for await (const value of this.#iterable) {
                if (!alreadySeen.has(value)) {
                    yield value
                    alreadySeen.add(value)
                }
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    distinctHashed<THash>(
        hashFn: (value: TValue) => THash | PromiseLike<THash>,
    ) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            const alreadySeen = new Set<THash>()

            for await (const value of this.#iterable) {
                const hash = await hashFn(value)

                if (!alreadySeen.has(hash)) {
                    yield value
                    alreadySeen.add(hash)
                }
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    async findFirst(
        predicateFn: (value: TValue) => boolean | PromiseLike<boolean>,
    ) {
        for await (const value of this.#iterable) {
            if (await predicateFn(value)) {
                return Optional.of(value)
            }
        }

        return Optional.empty<TValue>()
    }

    filter(predicateFn: (value: TValue) => boolean | PromiseLike<boolean>) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            for await (const value of this.#iterable) {
                if (await predicateFn(value)) {
                    yield value
                }
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    map<TOtherValue>(
        mapFn: (value: TValue) => TOtherValue | PromiseLike<TOtherValue>,
    ) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            for await (const value of this.#iterable) {
                yield await mapFn(value)
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    mapOptional<TOtherValue>(
        mapFn: (
            value: TValue,
        ) => Optional<TOtherValue> | PromiseLike<Optional<TOtherValue>>,
    ) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            for await (const value of this.#iterable) {
                const optional = await mapFn(value)
                if (optional.hasValue) {
                    yield optional.get()
                }
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    flatMap<TOtherValue>(
        mapFn: (
            value: TValue,
        ) =>
            | AsyncStream<TOtherValue>
            | PromiseLike<AsyncStream<TOtherValue>>
            | Stream<TOtherValue>
            | PromiseLike<Stream<TOtherValue>>,
    ) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            for await (const value of this.#iterable) {
                yield* await mapFn(value)
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    reduce<TOtherValue>(
        reduceFn: (
            acc: TOtherValue,
            value: TValue,
        ) => TOtherValue | PromiseLike<TOtherValue>,
        initial: TOtherValue,
    ) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            let accumulator = initial

            for await (const value of this.#iterable) {
                accumulator = await reduceFn(accumulator, value)
                yield accumulator
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    limit(numItems: number) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            if (numItems <= 0) {
                return
            }

            let count = 0

            for await (const value of this.#iterable) {
                yield value
                count += 1

                if (count >= numItems) {
                    return
                }
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    skip(numItems: number) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            let skipsRemaining = numItems

            for await (const value of this.#iterable) {
                if (skipsRemaining > 0) {
                    skipsRemaining -= 1
                } else {
                    yield value
                }
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    async forEach(fn: (value: TValue) => void) {
        for await (const value of this.#iterable) {
            fn(value)
        }
    }

    inspect(inspectFn: (value: TValue) => void) {
        async function* newGenerator(this: AsyncStream<TValue>) {
            for await (const value of this.#iterable) {
                inspectFn(value)
                yield value
            }
        }

        return new AsyncStream(newGenerator.bind(this)())
    }

    async collect<TReturn, TAccumulator>(
        collector:
            | Collector<TValue, TAccumulator, TReturn>
            | AsyncCollector<TValue, TAccumulator, TReturn>,
    ) {
        let accumulator = await collector.start()

        for await (const value of this.#iterable) {
            accumulator = await collector.collect(value, accumulator)
        }

        return collector.finish(accumulator)
    }

    async toArray() {
        const items: TValue[] = []

        for await (const value of this.#iterable) {
            items.push(value)
        }

        return Array.from(items)
    }

    async toMap<TMapKey, TMapValue>(
        keyFn: (value: TValue) => TMapKey,
        valueFn: (value: TValue) => TMapValue,
    ) {
        return new Map(
            (await this.toArray()).map((v) => [keyFn(v), valueFn(v)]),
        )
    }

    async toSet() {
        return new Set(await this.toArray())
    }

    toEmitter() {
        const emitter = new Emitter<TValue>()

        this.forEach((value) => {
            emitter.emit(value)
        }).then(() => {
            emitter.close()
        })

        return emitter
    }
}
