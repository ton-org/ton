import * as fs from "fs";
import * as path from "path";

describe("package exports", () => {
    const pkg = JSON.parse(
        fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"),
    );

    it("exposes only the package root, so dist deep imports are banned", () => {
        expect(Object.keys(pkg.exports)).toEqual(["."]);
        expect(pkg.exports["."].types).toBe("./dist/index.d.ts");
        expect(pkg.exports["."].default).toBe("./dist/index.js");
    });
});
