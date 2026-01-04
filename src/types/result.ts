import { Optional } from "./optional"

interface BaseResult<TValue, TError> {
    get(): TValue
    error(): TError

    getOrNull(): TValue | null
    getOrDefault<TOtherValue>(defaultValue: TOtherValue): TValue | TOtherValue
    getOrProvide<TOtherValue>(
        providerFn: () => TOtherValue,
    ): TValue | TOtherValue

    map<TOtherValue>(
        mapFn: (value: TValue) => TOtherValue,
    ): Result<TOtherValue, TError>
    mapErr<TOtherError>(
        mapFn: (error: TError) => TOtherError,
    ): Result<TValue, TOtherError>

    guard<TOtherError>(
        checkFn: (value: TValue) => boolean,
        error: TOtherError,
    ): Result<TValue, TError | TOtherError>

    inspect(inspectFn: (value: TValue) => void): Result<TValue, TError>
    inspectErr(inspectFn: (error: TError) => void): Result<TValue, TError>

    toOptional(): Optional<TValue>
    toOptionalErr(): Optional<TError>
}

export class Ok<TValue> implements BaseResult<TValue, never> {
    readonly #value: TValue

    private constructor(value: TValue) {
        this.#value = value
    }

    static of<TValue>(value: TValue) {
        return new Ok(value)
    }

    get isOk(): true {
        return true
    }

    get isErr(): false {
        return false
    }

    get() {
        return this.#value
    }

    error(): never {
        throw new TypeError("Cannot .err() from an Ok value")
    }

    getOrNull() {
        return this.#value
    }

    getOrDefault() {
        return this.#value
    }

    getOrProvide() {
        return this.#value
    }

    map<TOtherValue>(mapFn: (value: TValue) => TOtherValue) {
        return new Ok(mapFn(this.#value))
    }

    mapErr() {
        return this
    }

    guard<TOtherError>(
        checkFn: (value: TValue) => boolean,
        error: TOtherError,
    ) {
        if (!checkFn(this.#value)) {
            return Err.of(error)
        }

        return this
    }

    inspect(inspectFn: (value: TValue) => void) {
        inspectFn(this.#value)
        return this
    }

    inspectErr() {
        return this
    }

    toOptional() {
        return Optional.of(this.#value)
    }

    toOptionalErr() {
        return Optional.empty<never>()
    }
}

export class Err<TError> implements BaseResult<never, TError> {
    readonly #error: TError

    private constructor(error: TError) {
        this.#error = error
    }

    static of<TError>(error: TError) {
        return new Err(error)
    }

    get isOk(): false {
        return false
    }

    get isErr(): true {
        return true
    }

    get(): never {
        throw new TypeError("Cannot .get() from an Err value", {
            cause: this.#error,
        })
    }

    error() {
        return this.#error
    }

    getOrNull() {
        return null
    }

    getOrDefault<TOtherValue>(defaultValue: TOtherValue) {
        return defaultValue
    }

    getOrProvide<TOtherValue>(providerFn: () => TOtherValue) {
        return providerFn()
    }

    map() {
        return this
    }

    mapErr<TOtherError>(mapFn: (error: TError) => TOtherError) {
        return new Err(mapFn(this.#error))
    }

    guard() {
        return this
    }

    inspect() {
        return this
    }

    inspectErr(inspectFn: (error: TError) => void) {
        inspectFn(this.#error)
        return this
    }

    toOptional() {
        return Optional.empty<never>()
    }

    toOptionalErr() {
        return Optional.of(this.#error)
    }
}

export type Result<TValue, TError> = Ok<TValue> | Err<TError>

export function wrapThrowing<TValue, TError = unknown>(
    fn: () => TValue,
): Result<TValue, TError> {
    try {
        return Ok.of(fn())
    } catch (e) {
        return Err.of(e as TError)
    }
}
