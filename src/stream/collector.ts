export interface Collector<TValue, TAccumulator, TReturn> {
    start(): TAccumulator
    collect(value: TValue, accumulator: TAccumulator): TAccumulator
    finish(accumulator: TAccumulator): TReturn
}

export interface AsyncCollector<TValue, TAccumulator, TReturn> {
    start(): PromiseLike<TAccumulator>
    collect(value: TValue, accumulator: TAccumulator): PromiseLike<TAccumulator>
    finish(accumulator: TAccumulator): PromiseLike<TReturn>
}
