# OpenLineage Table Identity

A connector can report the native table ID it observed when it resolved an Iceberg or Delta Lake table. The optional `transductive_tableIdentity` dataset facet lets another plugin compare this claim with its own metadata while keeping each installation's dataset names intact.

## Version 1.0.0

Use the [dataset facet schema](1-0-0/TransductiveTableIdentityDatasetFacet.json) with the [OpenLineage object model](https://openlineage.io/docs/spec/object-model/). The canonical `_schemaURL` is

```text
https://transductive.github.io/spec/openlineage/1-0-0/TransductiveTableIdentityDatasetFacet.json#/$defs/TransductiveTableIdentityDatasetFacet
```

| Field | Value |
| --- | --- |
| `_producer` | URI identifying the component that made the observation |
| `_schemaURL` | Versioned pointer above |
| `format` | `iceberg` or `delta` |
| `nativeId` | Lowercase, hyphenated, nonzero table UUID |

Read [Iceberg's table UUID](https://iceberg.apache.org/spec/#table-metadata-fields) or [Delta Lake's metadata ID](https://github.com/delta-io/delta/blob/master/PROTOCOL.md#change-metadata) from the resolved metadata. Omit the identity facet when the ID is unavailable. Preserve the OpenLineage namespace and name. Use the standard [version facet](https://openlineage.io/docs/spec/facets/dataset-facets/version_facet/) for a known snapshot ID or log version as an exact decimal string. Zero is a valid Delta version. An empty Iceberg table can have an ID before its first snapshot.

## Dataset Identifiers

For interoperability between Transductive plugins, use 1 to 512 UTF-8 bytes **each** for the namespace and final dataset name, with no surrounding whitespace or control characters. Count after qualification and quoting, before JSON escaping. Reject an oversized projection without truncation. A connector may have tighter native naming rules. This limit applies to the plugin profile and leaves the general OpenLineage specification and native catalog APIs unchanged.

The [boundary cases](1-0-0/identifier-cases.json) apply independently to both fields. Repeat the `repeat` string `count` times and append `suffix`. Check the byte length and expected profile acceptance.

## Interoperability Examples

Compare these synthetic DatasetEvents independently of any running service.

| Format | First observation | Second observation | Revision |
| --- | --- | --- | --- |
| Iceberg | [Probe](1-0-0/examples/probe-iceberg.json) | [Lakecursor](1-0-0/examples/lakecursor-iceberg.json) | `"452"` |
| Delta | [Probe](1-0-0/examples/probe-delta.json) | [Lakecursor](1-0-0/examples/lakecursor-delta.json) | `"198"` |

Each pair carries distinct names and the same native claim. Treat that match as a candidate. A copied metadata tree can retain the original UUID. Verify the backing table and continuity through authorized metadata before associating histories. A replaced table starts a separate history. Preserve conflicting observations for review and keep authorization decisions independent.

An observation describes metadata. Only the engine or reader can supply evidence of an actual write, processed revision or checkpoint. Keep credentials, signed URLs and private storage configuration out of events.

Resolve known schemas from a pinned local registry. Ignore unsupported enrichment while retaining compatible standard fields. Release new schema versions under new directories and keep published schema URLs immutable.
