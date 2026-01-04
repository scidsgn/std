import { AsyncStream } from "./async-stream"

/**
 * General purpose value emitter.
 */
export class Emitter<TValue> {
    #listeners: ((value: TValue, emitter: Emitter<TValue>) => void)[] = []
    #isClosed = false

    /**
     * Returns `true` if the emitter is closed (i.e. will not emit new values).
     */
    get isClosed() {
        return this.#isClosed
    }

    /**
     * Closes the emitter and releases all listeners.
     */
    close() {
        this.#isClosed = true
        this.#listeners = []
    }

    /**
     * Emits a value to all connected listeners (if the emitter is not closed).
     * @param value Value to call all listeners with.
     */
    emit(value: TValue) {
        if (this.#isClosed) {
            return
        }

        for (const listener of this.#listeners) {
            listener(value, this)
        }
    }

    /**
     * Connects a listener to the emitter.
     * @param listener The function to be called when a value is emitted. It can accept a second parameter which will contain the {@link Emitter} which called it.
     * @returns An unsubscribe function, which can be used to disconnect the listener instead of {@link Emitter.off}.
     */
    on(listener: (value: TValue, emitter: Emitter<TValue>) => void) {
        this.#listeners.push(listener)

        return () => this.off(listener)
    }

    /**
     * Disconnect a listener from receiving values from this emitter.
     * @param listener The listener function previously passed to {@link Emitter.on}.
     */
    off(listener: (value: TValue, emitter: Emitter<TValue>) => void) {
        this.#listeners = this.#listeners.filter((fn) => fn !== listener)
    }

    /**
     * Creates an {@link AsyncStream} which will yield values emitted from the moment of its creation.
     * @returns An async stream which will yield the mitted values.
     */
    asyncStream() {
        async function* newGenerator(this: Emitter<TValue>) {
            const queue: TValue[] = []
            let signalNext = () => {}

            const listener = (value: TValue) => {
                queue.push(value)
                signalNext()
            }

            const unsubscribe = this.on(listener)

            try {
                while (true) {
                    if (queue.length > 0) {
                        yield queue.shift()!
                    } else {
                        await new Promise<void>((resolve) => {
                            signalNext = resolve
                        })
                    }
                }
            } finally {
                unsubscribe()
            }
        }

        return new AsyncStream(newGenerator.bind(this)()) as AsyncStream<TValue>
    }
}
