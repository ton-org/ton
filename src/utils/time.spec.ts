import { exponentialBackoffDelay } from "./time";

describe("exponentialBackoffDelay", () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("ramps from minDelay to maxDelay as failures grow", () => {
        jest.spyOn(Math, "random").mockReturnValue(1);
        // First failure: just above minDelay, far below maxDelay.
        expect(exponentialBackoffDelay(1, 500, 15000, 50)).toBe(790);
        // Halfway: halfway between min and max.
        expect(exponentialBackoffDelay(25, 500, 15000, 50)).toBe(7750);
        // At the cap: exactly maxDelay.
        expect(exponentialBackoffDelay(50, 500, 15000, 50)).toBe(15000);
    });

    it("never exceeds maxDelay past the failure cap", () => {
        jest.spyOn(Math, "random").mockReturnValue(1);
        expect(exponentialBackoffDelay(100, 500, 15000, 50)).toBe(15000);
    });
});
