import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const base = "spec/openlineage/1-0-0/";
const read = file => JSON.parse(readFileSync("site/" + base + file, "utf8"));
const type = "TransductiveTableIdentityDatasetFacet";
const schema = read(type + ".json");
const uri = "https://transductive.github.io/" + base + type + ".json";
const pointer = "#/$defs/" + type;
const definition = schema.$defs[type].allOf[1];

function validIdentifier(value) {
    return value.length > 0 && Buffer.byteLength(value) <= 512 &&
        value.trim() === value && !/\p{Cc}/u.test(value);
}

test("the identifier profile counts the final UTF-8 bytes", () => {
    for (const item of read("identifier-cases.json")) {
        const value = item.repeat.repeat(item.count) + item.suffix;
        assert.equal(Buffer.byteLength(value), item.bytes, item.label);
        assert.equal(validIdentifier(value), item.accepted, item.label);
    }
});

test("the v1 facet resolves at its canonical pointer", () => {
    assert.equal(schema.$id, uri);
    assert.equal(schema.properties.transductive_tableIdentity.$ref, pointer);
    assert.equal(definition.properties._schemaURL.const, uri + pointer);
    assert.deepEqual(definition.required, ["format", "nativeId"]);
    assert.deepEqual(definition.properties.format.enum, ["iceberg", "delta"]);
    assert.equal(definition.properties.nativeId.not.const, "00000000-0000-0000-0000-000000000000");
});

for (const [format, version] of [["iceberg", "452"], ["delta", "198"]]) {
    test(format + " observations preserve independent aliases and exact versions", () => {
        const observations = ["probe", "lakecursor"].map(source => {
            const event = read("examples/" + source + "-" + format + ".json");
            const { namespace, name, facets } = event.dataset;
            assert.ok(validIdentifier(namespace) && validIdentifier(name));
            const identity = facets.transductive_tableIdentity;
            assert.equal(event.schemaURL, "https://openlineage.io/spec/2-0-2/OpenLineage.json#/$defs/DatasetEvent");
            assert.equal(identity._producer, event.producer);
            assert.equal(identity._schemaURL, uri + pointer);
            assert.equal(identity.format, format);
            if (source === "lakecursor") {
                assert.match(namespace, /^lakecursor:\/\/[a-zA-Z0-9][a-zA-Z0-9._-]*$/);
            } else {
                assert.equal(facets.catalog.type, format === "iceberg" ? "rest" : "delta");
            }
            assert.match(identity.nativeId, new RegExp(definition.properties.nativeId.pattern));
            assert.notEqual(identity.nativeId, definition.properties.nativeId.not.const);
            assert.equal(facets.version.datasetVersion, version);
            return { namespace, name, id: identity.nativeId };
        });
        const [a, b] = observations;
        assert.equal(a.id, b.id);
        assert.notEqual(a.namespace, b.namespace);
        assert.notEqual(a.name, b.name);
    });
}
