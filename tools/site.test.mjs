import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const repos = ["basis", "lakecursor", "object-storage-controller", "open-lake-upsert",
    "origin-cli", "presence", "probe"];
const html = readFileSync("site/index.html", "utf8");
const design = readFileSync("site/design/index.html", "utf8");

test("each project has a homepage, guide, repository and category", () => {
    const rows = [...html.matchAll(/<li id="([^"]+)" data-category="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g)];
    assert.deepEqual(rows.map(row => row[1]).sort(), repos);
    for (const [, name, category, row] of rows) {
        const links = [...row.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
        assert.equal(links.length, 3);
        assert.equal(links[0], `/${name}/`);
        assert.ok(links[1].startsWith(links[0]) || links[1].startsWith(links[2] + "/") ||
            links[1].startsWith(links[2] + "#"));
        assert.equal(links[2], `https://github.com/Transductive/${name}`);
        assert.ok(html.includes(">" + category + "</button>"));
    }
});

test("internal links, styles, fonts, notices and palette resolve", () => {
    for (const [body, prefix] of [[html, "/"], [design, "/design/"]]) {
        for (const [, path] of body.matchAll(/<(?:a|link|script|img)\b[^>]*?\b(?:href|src)="([^"]+)"/g)) {
            if (path.startsWith("https://")) continue;
            const url = new URL(path, "https://transductive.github.io" + prefix);
            if (repos.includes(url.pathname.split("/")[1])) continue;
            const local = "site" + url.pathname + (url.pathname.endsWith("/") ? "index.html" : "");
            assert.ok(readFileSync(local).length > 0, path);
        }
    }
    const css = readFileSync("site/design/v1/transductive.css", "utf8");
    for (const [, file] of css.matchAll(/url\("([^"]+)"\)/g)) {
        assert.equal(readFileSync("site/design/v1/" + file).toString("ascii", 0, 4), "wOF2");
    }
    assert.match(readFileSync("site/design/v1/project.css", "utf8"), /@import url\("transductive\.css"\)/);
    for (const [, name] of design.matchAll(/var\((--[a-z-]+)\)/g)) assert.ok(css.includes(name + ":"));
});

test("sync checks drift without writing and keeps project styles intact", () => {
    const dir = mkdtempSync(join(tmpdir(), "oss-design-"));
    const sync = (...args) => spawnSync(process.execPath, ["tools/sync-design.mjs", ...args, dir]);
    try {
        writeFileSync(join(dir, "site.css"), "/* local */");
        assert.equal(sync("--tokens").status, 0);
        assert.equal(sync("--tokens", "--check").status, 0);
        assert.equal(sync("--check").status, 1);
        assert.equal(sync().status, 0);
        assert.equal(sync("--check").status, 0);
        writeFileSync(join(dir, "project.css"), "changed");
        assert.equal(sync("--check").status, 1);
        assert.equal(readFileSync(join(dir, "project.css"), "utf8"), "changed");
        assert.equal(readFileSync(join(dir, "site.css"), "utf8"), "/* local */");
    } finally {
        rmSync(dir, { recursive: true });
    }
});
