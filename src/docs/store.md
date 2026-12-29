# Store

loki keeps one content-addressed store shared by every project on the machine. A package version is downloaded and unpacked once; every project that locks it points into the same directory.

## Location

| variable | path |
| --- | --- |
| `LOKI_STORE` | the store itself, when set |
| `LOKI_HOME` | base for `store/` and `tandem/`; default `~/.loki` |
| default | `~/.loki/store` |

Inside the store:

```text
~/.loki/store/<sha256>/       the unpacked package; <sha256> is the catalog tarball digest
~/.loki/store/<sha256>.tree   the tree digest sidecar written after unpack
~/.loki/store/.download-*     temporary tarball during a fetch
~/.loki/store/.unpack-<sha>   staging directory during a fetch
```

A tarball digest is the catalog's `sha256` for the package version. The tree digest is the sha256 over the unpacked files (`file <path> <file-digest>` lines, sorted). Both are recorded in `loki.lock`.

## Fetch checks

`loki install` (and `add`, `refresh`, `remove`) fetches a package only if the store entry is missing or no longer matches the lock. Every fetch runs these steps in order and keeps the entry only if all pass:

1. **Size cap** - a download over 64 MiB is refused before it is written. `LOKI_MAX_DOWNLOAD` can lower the cap.
2. **sha256 before anything is written** - the downloaded bytes must hash to the catalog's digest.
3. **Tar listing checked** - `tar -tzf` and `tar -tvzf` are both read. An absolute path, a `..` component, a symlink, a hard link, or any entry that is not a regular file or a directory is refused.
4. **Unpack to staging** - the tarball is unpacked into `store/.unpack-<sha256>/`, never straight into the final directory.
5. **Manifest required** - a top-level `package.tdm` or `loki.toon` must exist.
6. **Tree digest** - the unpacked tree is hashed and compared with the lock's `tree` when there is one. If the store entry already existed and no longer matches, it is removed and fetched again. If the fresh unpack still does not match the lock, it is refused.
7. **Atomic move** - only then is the staged directory renamed to `store/<sha256>/`, and `<sha256>.tree` is written.

Real errors:

```text
loki: checksum mismatch for ansi: catalog says <want>, downloaded bytes hash to <got>
```
```text
loki: refusing to unpack ansi: the tarball contains a symlink at `bin/ansi` (not a regular file or directory)
```
```text
loki: refusing to download ansi: <n> bytes is over the <cap>-byte cap; nothing was written
```
```text
loki: loki.lock: ansi has no sha256 digest (got '<value>')
```

What is not covered: there is no signature. The catalog is the trust root. Whoever can change `index.tdm` can name any tarball and its sha256. `loki publish` checks name ownership through GitHub, but that is an authorization rule, not a signature over the bytes at install time.

## Reuse

On every `build`, `run`, `test`, `bench`, `check` and `verify`, a locked store entry's tree digest is recomputed and compared with `loki.lock`. A store entry that fails verification is never built from. The command refuses, names the entry, the expected digest and the digest it got, and says to run `loki install`.

`loki install` fetches every locked requirement whose store entry is missing or does not match the lock. `loki install --locked` does the same from `loki.lock` alone, without consulting the catalog. `loki install --offline` uses only the lock and the store: a missing or stale lock, or a missing or corrupt entry, is refused and nothing is fetched.

```text
loki install --locked
     Installed 1 locked package(s) from loki.lock

loki install --offline
     Installed 1 locked package(s) from loki.lock (offline)
```

## Listing and cleaning

```sh
loki store
```

```text
store /home/you/.loki/store
2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431 b311eb8d8d440f81fccdc3439f89a7017e9505cfbee623c62f61b889f5fc6a6a ok
```

Each line is `<sha256> <tree> <state>`. `state` is `ok` when the entry still verifies and `corrupt` when it does not. An empty store prints:

```text
store /home/you/.loki/store (empty)
```

```sh
loki store clean
```

```text
     Removed 1 store entry(ies) from /home/you/.loki/store
```

`loki store clean` removes every entry, its `.tree` sidecar, and any dot-prefixed temporary download or staging directory. Any other action is refused:

```text
loki: loki store: unknown action 'prune' (use `loki store` or `loki store clean`)
```

## Project links and no vendor directory

There is no `vendor/` directory of copied sources. A project keeps its manifest, `loki.lock`, and loki's generated `build/` and `.loki/`.

For each locked package and path dependency, loki writes a two-line module shim:

```text
<project>/.loki/lib/<name>/package.tdm
```

```toml
name = "ansi"
entry = "/home/you/.loki/store/<sha256>/src/main.tdm"
```

Every compiler child runs with `LOKI_PREFIX=<project>/.loki`. The compiler resolves a bare import (`import { x } from "ansi"`) through `$LOKI_PREFIX/lib/<name>/package.tdm` and follows its `entry`. The package sources stay in the store; the project holds only the shim.

A package is either:

- **local** (default): its shim and `bin` links live under `<project>/.loki/`, and the project's `loki.lock` is the only place that names it.
- **global** (`loki install --global`): its shim goes in `$LOKI_PREFIX/lib/<name>/` and its binaries in `$LOKI_PREFIX/bin/`, so any project on the machine resolves it without listing it.

In both cases the package bytes live once in the shared store.

## Binaries

For a package that declares `bin`, each artefact is copied to `<prefix>/apps/<name>/` and linked into `<prefix>/bin/`:

- the first `bin` under the package's own name: `bin/<package>` -> `../apps/<package>/<file>`
- further `bin` entries as `<package>-<file>`
- every `links` name as an extra symlink to the first `bin`

A locked package's tarball carries source, not built binaries. When its declared `bin` file is not in the store entry, `loki install` builds the package's binary target from the store source in a work copy under `<prefix>/build/<name>-<version>-<sha12>/` and links the result. The store tree is never modified, so its digest still matches the lock. This build needs a supported Tandem.

`loki install` reconciles the links from the current manifests: when a locked package's version, `bin` or `links` list changes, or a path dependency's or the root package's `bin`/`links` changes, the old app binaries and links are removed before the new ones are written. `loki remove` removes the shim and every link, leaving no dangling name on PATH. The store entry stays because another project may be using it.

`loki verify` fails when a module shim or a link is missing, when a shim points at a file other than the package's declared entry, or when that entry is gone. `loki audit` and `loki doctor` report the same shim findings.

## clean

`loki clean` removes `build/` and `.loki/`. It leaves `loki.lock`, `loki.toon` and the shared store untouched.

```sh
loki clean
     Removed build
```

- `loki clean` removes `build/` and `.loki/` in the current directory; works outside a package too.
- `loki clean --profile <name>` removes only `build/<name>` and leaves `.loki/` alone.
- `loki clean --target <name>` removes only `build/<profile>/<package>/<name>`, leaves the rest alone, and refuses an unknown target.
- `loki clean --global` removes the global link farm under `$LOKI_PREFIX`: bin links that point into `apps/`, `apps/` itself, and shims under `lib/`. It leaves the project's `build/` and `.loki/` alone, and works outside a package.

`loki build` recreates the module shims it needs. `loki install` restores the links.

## audit and doctor

`loki audit` reports store findings with stable codes: `store-missing`, `store-corrupt`, `store-tree`, and warnings `store-orphan` and `store-staging`. `loki doctor` checks the store for corrupt entries and the `locked` tree digests against the lock. See [audit](audit.md) and [doctor](doctor.md).
