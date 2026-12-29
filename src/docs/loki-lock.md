# loki.lock

`loki.lock` is what resolution writes and what every build reads. Exact versions only, sorted by name, one fixed field order, one contiguous block per dependency.

```text
lockfile = 1
catalog = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"

package "ansi" {
  version = "0.2.0"
  url     = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz"
  sha256  = "2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431"
  tree    = "b311eb8d8d440f81fccdc3439f89a7017e9505cfbee623c62f61b889f5fc6a6a"
  require = []
}
path "geometry" { path = "../geometry" }
```

## Fields

| field | meaning |
| --- | --- |
| `lockfile` | format version, currently `1`; any other value is refused |
| `catalog` | the catalog URL resolution used |
| `package "<name>"` | one registry package: `version`, `url`, `sha256`, `tree`, `require`, optional `bin` and `links` |
| `path "<name>" { path = "..." }` | one path dependency, with the path as written in `deps` |

- `bin` and `links` are written when the locked package declares them. They are read back from the store entry on install.
- `version` must be `X.Y.Z`; `sha256` and `tree` are 64 hex digits.
- A malformed or unsupported lock is refused by name:

```text
loki: loki.lock: no lockfile version; this file was not written by loki
loki: loki.lock: lockfile version 2 is not supported (this loki reads version 1)
loki: loki.lock: a package block has no name
loki: loki.lock: two package blocks are named 'ansi'
```

- `loki.lock` is rewritten only when its bytes change. `install` prints `loki.lock is up to date with <name>` when it is unchanged.

## Pinning

A pinned requirement (`ansi,0.2.0`) is satisfied only by that exact version. A newer catalog version does not move it. Asking for a version the catalog does not publish is an error naming the versions that exist:

```text
loki: catalog: ansi has no version 9.9.9 (have: 0.1.0, 0.2.0)
```

A rolling requirement (`ansi,rolling`) resolves to the highest published version on install. The lock then records that exact version, url, sha256 and tree, so `build`, `verify` and `install --locked` stay offline and reproducible.

`loki refresh` moves rolling requirements to the catalog's highest published version and leaves pinned requirements where they are:

```text
     Updated loki.lock: 0 path dependency(ies), 2 locked package(s)
```

or:

```text
     loki.lock is already up to date
```

## When the lock is written

| command | lock behavior |
| --- | --- |
| `loki install` | resolves every requirement, fetches missing store entries, writes `loki.lock` |
| `loki install --locked` | installs from `loki.lock` alone; refuses a missing or stale lock, never consults the catalog |
| `loki install --offline` | uses only `loki.lock` and the store; refuses a missing, stale or corrupt entry and never fetches |
| `loki add` | updates `loki.toon`, resolves, writes `loki.lock`, installs changed entries |
| `loki remove` | removes the dependency, resolves, writes `loki.lock`, prunes links |
| `loki refresh` | re-resolves rolling requirements, fetches what is missing or changed, rewrites `loki.lock` |
| `loki build`, `check`, `run`, `test`, `bench` | consume `loki.lock`; when missing or stale they rewrite it first, unless `--locked` or `--offline` |

With `--locked`, a stale lock is refused and nothing is written:

```text
loki: loki.lock is out of date: ansi 0.2.0 is required in loki.toon but not locked; --locked refuses to resolve again
```

With `--offline`, a missing lock is refused:

```text
loki: --offline was given but loki.lock is missing; run `loki install` online first
```

and a stale one:

```text
loki: loki.lock is out of date: ...; --offline refuses to resolve or fetch
```

A locked store entry that is missing is an error naming the fix (`loki install`); a missing store entry under `--offline` says `--offline will not fetch it; run `loki install` online`.

## Consistency checks

`lock.check` verifies, and `doctor`, `audit` and `verify` report, these conditions:

- `loki.lock` records the catalog `loki.toon` names, or the default catalog when `loki.toon` names none.
- Every direct requirement is locked at a version that satisfies it.
- Every transitive requirement of every locked package is locked and satisfied.
- Nothing is locked that nothing requires.
- Every path dependency in `deps` has a `path` marker.
- Every `path` marker names a path dependency still in `deps`.

A stale lock says what changed:

```text
loki.lock is out of date: the catalog is https://... in loki.toon but https://... in loki.lock
loki.lock is out of date: ansi 0.2.0 is required in loki.toon but not locked
loki.lock is out of date: ansi 0.2.0 is required in loki.toon but 0.1.0 is locked
loki.lock is out of date: the path dependency geometry is not in loki.lock
loki.lock is out of date: geometry is locked as a path dependency but is not in deps
```

## Read-only commands

`loki list`, `loki verify`, `loki why`, `loki tree` and `loki outdated` read the manifest and the lock as they are. They never resolve, fetch or write anything, and never rebuild the link farm.

- **`loki list`** prints one line per locked entry: `name version url  entry <entry>` for a registry package, or `name path <path>  entry <entry>` for a path dependency. A missing or stale lock is refused with `loki.lock is missing; run `loki install`` or `loki.lock is out of date: <reason>; run `loki install``.
- **`loki verify`** recomputes every locked tree digest from the shared store and checks that every locked package and path dependency has a module shim whose `entry` is the one its manifest declares, with the file present. A missing or wrong shim fails and names the package. Every path dependency is named as not verified because a directory being edited is not a fact the lock can hold. It makes no network call and writes nothing.
- **`loki why <name>`** prints every chain from a direct requirement to `<name>`, then the lock entry. A path dependency is explained from `deps` and its marker. An unreachable locked package says `is locked but nothing requires it`. A name not in the lock exits 1.
- **`loki tree`** prints the resolved tree from the root: `direct`, `transitive`, `path`, `(seen)`, `(cycle)`, `(not locked)`, and an `orphan` section for locked packages nothing reaches.
- **`loki outdated`** compares each locked package with the catalog's latest published version, only fetching the catalog when the lock has registry packages. It exits 1 when anything is outdated or missing.

## Verify

```sh
loki verify
```

```text
ok ansi 0.2.0
```

or, when the lock has nothing to verify:

```text
loki: the lock has nothing to verify
```

A path dependency is reported as unverified, with its path named.

A bad shim or a missing link also exits 1 and names the package and the fix (`run `loki install``).

## Why

```sh
loki why ansi
```

```text
demo requires ansi 0.2.0

ansi 0.2.0 is locked from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz
  sha256 2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431
  tree   b311eb8d8d440f81fccdc3439f89a7017e9505cfbee623c62f61b889f5fc6a6a
```

Errors:

```text
loki: loki why: loki.lock is missing; run `loki install`
loki: loki why: ansi is not in loki.lock
loki: ansi 0.2.0 is required in loki.toon but is not in loki.lock; run `loki install`
```

## Tree

```sh
loki tree
```

```text
demo
  ansi 0.2.0  direct
```

```text
loki: loki tree: loki.lock is missing; run `loki install`
```

## Outdated

```sh
loki outdated
```

```text
outdated: everything is current
```

Rows look like `name current latest scope`: `direct (pinned)`, `direct (rolling)`, or `transitive`. `--all` lists current packages too. `--json` prints the selected rows as a JSON array with `name`, `current`, `latest`, `scope`, `outdated` and `missing` fields. The exit status still reports whether anything needs attention.

## Store checks on every reuse

Every `build`, `run`, `test`, `bench`, `check` and `verify` recomputes a locked store entry's tree digest and compares it with `loki.lock`. A tree that was edited after it was fetched is refused: the error names the entry, the expected digest, the digest it got, and says to run `loki install`.

The fix is `loki install`, which replaces the entry through the fetch checks in [store](store.md).

## Verify from CI

```sh
loki install --locked
loki verify
loki audit --strict
```

`install --locked` proves the lock is complete and installs from it. `verify` proves the store matches the lock. `audit --strict` fails on any warning, including non-canonical `loki.lock` or `loki.toon`.
