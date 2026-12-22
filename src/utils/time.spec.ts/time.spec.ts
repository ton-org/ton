import { delayBreakable } from "./time";

describe("delayBreakable", () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("clears its timer when resolver() cancels the delay", async () => {
        const { promise, resolver } = delayBreakable(10000);
        expect(jest.getTimerCount()).toBe(1);

        resolver();
        await promise;

        // The pending setTimeout must not outlive the cancellation.
        expect(jest.getTimerCount()).toBe(0);
    });

    it("still resolves on its own after the delay", async () => {
        const { promise } = delayBreakable(1000);
        let resolved = false;
        void promise.then(() => {
            resolved = true;
        });

        jest.advanceTimersByTime(999);
        await Promise.resolve();
        expect(resolved).toBe(false);

        jest.advanceTimersByTime(1);
        await promise;
        expect(resolved).toBe(true);
        expect(jest.getTimerCount()).toBe(0);
    });
});
