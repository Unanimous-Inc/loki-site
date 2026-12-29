# audit

`loki audit` is an offline audit of `loki.lock`, the shared store, the installed link farm and the manifest's reproducibility. It never resolves, fetches or writes anything. It reports every finding it can in one run with a stable code, and exits 1 when there is an error. Warnings alone exit 0 unless `--strict` is given.

```sh
loki audit
```

```text
warning: url-insecure: hello 0.2.0 url is not https: http://127.0.0.1:8080/hello-0.2.0.tar.gz
warning: rolling: gizmo is rolling (locked 0.2.0); a rolling dependency can change under a build
warning: path: geometry is a path dependency at ../geometry; its tree is not verified
audit: 0 error(s), 3 warning(s)
```

A clean run prints `audit: clean`. `loki audit --strict` exits 1 when there are warnings too.

## Findings

### Manifest load

A missing or unreadable `package.tdm` or `loki.toon` is an error finding, not a bare exception:

```text
error: manifest: no package.tdm in /home/you/project
audit: 1 error(s), 0 warning(s)
```

### Lock consistency

| severity | code | meaning |
| --- | --- | --- |
| error | `catalog` | the catalog in `loki.toon` or the default does not match `loki.lock` |
| error | `lock-missing` | a direct requirement is in `loki.toon` but not locked |
| error | `lock-version` | a direct requirement is locked at the wrong version |
| error | `lock-missing-transitive` | a locked package requires something not locked |
| error | `lock-version-transitive` | a locked package requires a version that does not match the lock |
| error | `lock-orphan` | a locked package is not required by anything |
| error | `path-missing` | a path dependency in `deps` has no marker in the lock |
| error | `path-orphan` | a lock path marker is no longer in `deps` |

### Lock form

A warning when `loki.lock` is not in canonical form:

```text
warning: lock-format: loki.lock is not in canonical form; run `loki install`
```

A missing lock is `error: lock-missing`, and an unreadable lock is `error: lock-parse`.

### Digest and URL shapes

For every locked package:

| severity | code | meaning |
| --- | --- | --- |
| error | `version` | version is not `X.Y.Z` |
| error | `digest-sha256` | `sha256` is not 64 hex digits |
| error | `digest-tree` | `tree` is not 64 hex digits |
| error | `url-missing` | no url in the lock entry |
| warning | `url-insecure` | the url is not `https://` |

### Store integrity

| severity | code | meaning |
| --- | --- | --- |
| error | `store-missing` | a locked package has no store entry; `loki install` fixes it |
| error | `store-corrupt` | a store entry does not verify |
| error | `store-tree` | an entry verifies but its tree differs from the lock |
| warning | `store-orphan` | a store entry is not referenced by `loki.lock`; `loki store clean` removes it |
| warning | `store-staging` | a leftover dot-prefixed staging entry; `loki store clean` removes it |

### Reproducibility

| severity | code | meaning |
| --- | --- | --- |
| warning | `rolling` | a rolling requirement, direct or transitive, can change under a build |
| warning | `path` | a path dependency's tree is not verified |
| warning | `catalog-insecure` | `catalog` in `loki.toon` is not `https://` |

### Installed links and modules

| severity | code | meaning |
| --- | --- | --- |
| error | `links` | a declared binary link is missing or points somewhere else |
| error | `modules` | a module shim is missing, names no entry, points at another file, or its entry is gone |

### Manifest form

| severity | code | meaning |
| --- | --- | --- |
| warning | `format` | `loki.toon` is not canonical, so run `loki fmt` |
| warning | `format` | `loki.toon` has comment lines; `loki fmt` will not rewrite it |
| error | `format` | `loki.toon` does not parse or cannot be read |

## CI

```sh
loki install --locked
loki audit --strict
```

`--strict` fails on any warning, so a clean audit can be a CI gate.
