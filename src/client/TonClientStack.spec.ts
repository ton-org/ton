import { Address, beginCell } from "@ton/core";
import { TonClient } from "./TonClient";

const testAddress = Address.parse(
    "EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N",
);

function clientReturning(stack: any[]) {
    const client = new TonClient({ endpoint: "https://example.invalid" });
    (client as any).api = {
        callGetMethod: async () => ({ exit_code: 0, gas_used: 1, stack }),
    };
    return client;
}

describe("TonClient get method stack parsing", () => {
    it("parses a tuple of arbitrary data types", async () => {
        const cell = beginCell().storeUint(42, 32).endCell();
        const client = clientReturning([
            [
                "tuple",
                {
                    "@type": "tvm.tuple",
                    elements: [
                        {
                            "@type": "tvm.stackEntryNumber",
                            number: {
                                "@type": "tvm.numberDecimal",
                                number: "-7",
                            },
                        },
                        {
                            "@type": "tvm.stackEntryCell",
                            cell: {
                                "@type": "tvm.cell",
                                bytes: cell.toBoc().toString("base64"),
                            },
                        },
                        {
                            "@type": "tvm.stackEntryTuple",
                            tuple: {
                                "@type": "tvm.tuple",
                                elements: [
                                    {
                                        "@type": "tvm.stackEntryNumber",
                                        number: {
                                            "@type": "tvm.numberDecimal",
                                            number: "123",
                                        },
                                    },
                                ],
                            },
                        },
                    ],
                },
            ],
        ]);

        const { stack } = await client.runMethod(testAddress, "get_data");
        const tuple = stack.readTuple();
        expect(tuple.readBigNumber()).toBe(-7n);
        expect(tuple.readCell().equals(cell)).toBe(true);
        expect(tuple.readTuple().readBigNumber()).toBe(123n);
    });

    it("parses top-level num, null, cell, slice, builder and list items", async () => {
        const cell = beginCell().storeUint(1, 8).endCell();
        const bytes = cell.toBoc().toString("base64");
        const client = clientReturning([
            ["num", "-5"],
            ["null", null],
            ["cell", { bytes }],
            ["slice", { bytes }],
            ["builder", { bytes }],
            [
                "list",
                {
                    "@type": "tvm.list",
                    elements: [
                        {
                            "@type": "tvm.stackEntryNumber",
                            number: {
                                "@type": "tvm.numberDecimal",
                                number: "9",
                            },
                        },
                    ],
                },
            ],
        ]);

        const { stack } = await client.runMethod(testAddress, "get_data");
        expect(stack.readBigNumber()).toBe(-5n);
        expect(stack.readTupleOpt()).toBeNull();
        expect(stack.readCell().equals(cell)).toBe(true);
        expect(stack.readCell().equals(cell)).toBe(true);
        expect(stack.readCell().equals(cell)).toBe(true);
        expect(stack.readTuple().readBigNumber()).toBe(9n);
    });
});
