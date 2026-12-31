import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
    options: { check: { type: "boolean" }, tokens: { type: "boolean" } },
    allowPositionals: true,
});
if (positionals.length !== 1) {
    console.error("Usage: node tools/sync-design.mjs [--check] [--tokens] <static-directory>");
    process.exit(2);
}

const source = fileURLToPath(new URL("../site/design/v1/", import.meta.url));
const target = resolve(positionals[0]);
const files = ["transductive.css", ...readdirSync(join(source, "fonts")).map(name => join("fonts", name))];
if (!values.tokens) files.push("project.css");

function contents(file) {
    if (file.endsWith(".woff2")) return readFileSync(file);
    return Buffer.from(readFileSync(file, "utf8").replaceAll("\r\n", "\n"));
}

for (const path of [target, join(target, "fonts"), ...files.map(file => join(target, file))]) {
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) {
        throw new Error("Refusing a symbolic link at " + path);
    }
}
if (!values.check) mkdirSync(join(target, "fonts"), { recursive: true });
for (const file of files) {
    const from = join(source, file);
    const to = join(target, file);
    if (existsSync(to) && contents(from).equals(contents(to))) continue;
    if (values.check) {
        console.error("Missing or different: " + to);
        process.exitCode = 1;
    } else {
        copyFileSync(from, to);
        console.log("Updated " + to);
    }
}
