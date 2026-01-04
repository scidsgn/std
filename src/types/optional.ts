const EMPTY_OPTIONAL_PLACEHOLDER_VALUE = Symbol()

/**
 * A container which can either contain a value, or be empty.
 *
 * Use it for operations that might not return the expected value based on their inputs, environment, or other external factors.
 */
export class Optional<TValue> {
    readonly #hasValue: boolean
    readonly #value: TValue

    private constructor(hasValue: boolean, value: TValue) {
        this.#hasValue = hasValue
        this.#value = value
    }

    get hasValue() {
        return this.#hasValue
    }

    /**
     * Creates an {@link Optional} containing no value.
     */
    static empty<TValue>() {
        return new Optional<TValue>(
            false,
            EMPTY_OPTIONAL_PLACEHOLDER_VALUE as TValue,
        )
    }

    /**
     * Creates an {@link Optional} containing a value.
     * @param value The value to be wrapped by {@link Optional}.
     */
    static of<TValue>(value: TValue) {
        return new Optional(true, value)
    }

    /**
     * Creates an {@link Optional} containing a non-nullable (i.e. not `null` or `undefined`) value.
     *
     * If either `null` or `undefined` are provided, an empty {@link Optional} will be returned.
     * @param value The value to be wrapped by an {@link Optional} if non-nullable.
     */
    static ofNullable<TValue>(value: TValue) {
        if (value === undefined || value === null) {
            return new Optional<NonNullable<TValue>>(
                false,
                EMPTY_OPTIONAL_PLACEHOLDER_VALUE as NonNullable<TValue>,
            )
        }

        return new Optional<NonNullable<TValue>>(true, value)
    }

    /**
     * Unsafely retrieves the value stored by this {@link Optional}.
     *
     * If no value present, it will throw a `TypeError`.
     */
    get() {
        if (!this.#hasValue) {
            throw new TypeError("Cannot .get() an empty Optional")
        }

        return this.#value
    }

    /**
     * Retrieves the value stored by this {@link Optional} if one exists, `null` otherwise.
     */
    getOrNull() {
        if (!this.#hasValue) {
            return null
        }

        return this.#value
    }

    getOrDefault<TOtherValue>(other: TOtherValue) {
        if (!this.#hasValue) {
            return other
        }

        return this.#value
    }

    getOrProvide<TOtherValue>(providerFn: () => TOtherValue) {
        if (!this.#hasValue) {
            return providerFn()
        }

        return this.#value
    }

    map<TOtherValue>(
        mapFn: (value: TValue) => TOtherValue | Optional<TOtherValue>,
    ) {
        if (!this.#hasValue) {
            return this
        }

        const newValue = mapFn(this.#value)
        if (newValue instanceof Optional) {
            return newValue
        }

        return new Optional(true, newValue)
    }

    filter(predicateFn: (value: TValue) => boolean) {
        if (!this.#hasValue) {
            return this
        }
        if (predicateFn(this.#value)) {
            return this
        }

        return Optional.empty<TValue>()
    }

    inspect(inspectFn: (value: TValue) => void) {
        if (this.#hasValue) {
            inspectFn(this.#value)
        }

        return this
    }

    inspectEmpty(inspectFn: () => void) {
        if (!this.#hasValue) {
            inspectFn()
        }

        return this
    }
}
