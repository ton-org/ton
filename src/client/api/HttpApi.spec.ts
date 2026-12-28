import { HttpApi } from "./HttpApi";
import { TonCache } from "./TonCache";

describe("HttpApi cache", () => {
    it("uses a caller-provided cache and does not retain settled shard loads", async () => {
        let calls = 0;
        const cache: TonCache = {
            get: async () => null,
            set: async () => {},
        };
        const adapter = async (config: any) => {
            calls++;
            return {
                data: { ok: true, result: { shards: [] } },
                status: 200,
                statusText: "OK",
                headers: {},
                config,
            };
        };
        const api = new HttpApi("https://example.invalid", {
            adapter: adapter as any,
            cache,
        });
        expect(api.cache).toBe(cache);
        await api.getShards(1);
        await api.getShards(1);
        // No-op cache + cleared DataLoader entry: second call reloads
        // instead of serving a retained in-memory result.
        expect(calls).toBe(2);
    });
});
