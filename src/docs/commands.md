# Command reference

```text
Usage: loki <command> [options]
```

Exit status is 0 on success and 1 on any refusal or failure. Errors go to stderr as one `loki: <message>` line. A command that answers before the toolchain is resolved does not need a compiler.

## Global options

Options may appear before or after the command. `--opt=value` works for `--profile`, `--target`, `--jobs` and `--repo`.

| option | effect |
| --- | --- |
| `--profile <name>` | profile to build; default `dev`, or any profile `loki.toon` names |
| `--target <name>` | build one target instead of every target |
| `-j N`, `--jobs N` | units to build at once; default one per core; whole number of at least 1 |
| `--locked` | refuse to resolve; fail if `loki.lock` is missing or out of date |
| `--offline` | use `loki.lock` and the store only: skip the rolling check and refuse network commands |
| `--force` | rebuild every unit even when its fingerprint matches |
| `-v`, `--verbose` | print a unit's output when it succeeds too |
| `--global` | install into `$LOKI_PREFIX` (default `~/.loki`) instead of the project |
| `--use-experimental-global-install` | old spelling of `--global` |
| `--dry-run` | with `publish`: print the tarball, sha256 and lines; send nothing |
| `--repo <owner/name>` | with `publish`: the catalog repository; default `Unanimous-Inc/packages` |
| `--check` | with `fmt`: exit 1 when `loki.toon` is not canonical; write nothing |
| `--stdout` | with `fmt`: print the canonical `loki.toon`; write nothing |
| `--strict` | with `audit`: treat warnings as failures |
| `--all` | with `outdated`: list current packages too |
| `--json` | with `outdated`: print the rows as a JSON array |
| `--lib` | with `init`: create a library package instead of a binary |
| `--dir <path>` | set the project directory; accepted by the parser, not listed in `--help` |
| `-h`, `--help` | usage |
| `-V`, `--version` | version, build stamp, runtime and supported Tandem floor |
| `--` | everything after it is positional; for `run` and `script`, passed to the program or script |

Unknown options and commands:

```text
loki: unknown option '--bogus' (see `loki --help`)
loki: unknown command 'bogus' (see `loki --help`)
loki: -j wants a whole number of at least 1, got 'zero' (see `loki --help`)
loki: --profile needs a value (see `loki --help`)
```

The rolling check runs before every command except `update`, `upgrade`, `help`, `--help`, `--version` and commands with `--offline`. See [install](install.md).

## Build

### `loki build`

Build every target of this package, or one with `--target <name>`, in `--profile <profile>`.

```text
   Compiling demo demo src/main.tdm
    Finished dev in 2.07s (1 units: 1 rebuilt, 0 cached)
```

A build with nothing stale prints one line and returns in milliseconds:

```text
    Finished dev in 0.00s (nothing to do, 1 units up to date)
```

A failing unit prints its output under `error: <unit>`, then a summary, and exits 1:

```text
error: geometry:lib:src/lib.tdm
<compiler diagnostics>
error: 1 unit(s) failed, 2 skipped, 0 built
```

Units run `-j N` at a time. Each unit's output is buffered and printed only if it fails. A failure stops units that have not started, lets running units finish, and skips dependents. The first unit of a parallel build runs alone so the compiler's shared runtime cache is written once.

`build`, `check`, `run`, `test` and `bench` resolve the toolchain, write `loki.lock` if it is missing or stale (unless `--locked` or `--offline`), and ensure `.loki/lib` shims.

### `loki run`

Build a binary target and run it. With no `--target`, picks the first binary target.

```sh
loki run -- one two
```

Arguments after `--` are passed to the binary as positional arguments. Errors:

```text
loki: target 'lib' is a library, and only a binary can be run
loki: loki.toon: demo has no binary target to run
loki: loki.toon: no target named 'nope' in demo
```

### `loki test`

Build every target of kind `test`, then run each unit's binary in graph order. Exits 1 when any unit fails.

```text
     Running app tests tests/one.tdm
test one
test app tests tests/one.tdm ... ok (0.01s)
test result: ok. 2 passed; 0 failed
```

A package with no test target:

```text
loki: demo has no test target
```

### `loki bench`

Build every target of kind `benchmark` and run each unit's binary.

```text
     Running app bench bench/report.tdm
bench report
bench app bench bench/report.tdm ... ok (0.00s)
bench result: ok. 1 passed; 0 failed
```

### `loki check`

Typecheck every source without linking. Same units and fingerprints as `build`, with action `check` and a `.ok` stamp as each unit's artefact. Prints `Checking` lines:

```text
   Checking demo demo src/main.tdm
    Finished dev in 0.01s (1 units: 1 rebuilt, 0 cached)
```

### `loki clean`

Remove `build/` and `.loki/`, leaving `loki.lock`, `loki.toon` and the store alone. Works outside a package.

| flags | effect |
| --- | --- |
| none | remove `build/` and `.loki/` in the current directory |
| `--profile <name>` | remove only `build/<name>`, leave `.loki/` alone |
| `--target <name>` | remove only `build/<profile>/<package>/<name>`; needs a package |
| `--global` | remove bin links pointing into `apps/`, `apps/` itself and `lib/` shims under `$LOKI_PREFIX` |

```text
     Removed build
     Removed build/dev/app/app
loki: nothing to clean
```

### `loki init [name]`

Scaffold a package in the current directory (no name) or in a new directory `name` or path. Writes `package.tdm`, a canonical `loki.toon`, `src/main.tdm` (or `src/lib.tdm` with `--lib`) and `.gitignore` with `build/` and `.loki/` when no `.gitignore` exists.

```text
     created demo in /home/you/demo
     next: cd /home/you/demo && loki build
```

- `--lib` writes `entry: src/lib.tdm`, a `library` target and an exported `hello` function.
- The name may use letters, digits, `-`, `_` and `.`.
- Refuses to overwrite an existing `package.tdm`, `loki.toon` or source file.
- Needs no compiler.

```text
loki: loki init: /home/you/demo/package.tdm already exists; refusing to overwrite
```

### `loki script [name] [args...]`

List scripts (no name) or run one through `sh -c` in the package directory with the terminal attached.

```text
hello = echo hello from app
```

Arguments after the name, and anything after `--`, become positional parameters (`$1`, `$@`):

```sh
loki script greet -- world
```

- Reads `loki.toon` alone. Needs no `loki.lock`, resolves nothing, and writes nothing.
- Needs no compiler.
- Errors:

```text
loki: demo defines no scripts
loki: loki.toon: demo has no script named 'build-all'
```

## Dependencies

### `loki install`

Resolve every `require` against the catalog, fetch missing store entries, write `loki.lock`, install module shims and binaries.

```text
     Wrote loki.lock: 0 path dependency(ies), 1 locked package(s)
```

or `loki.lock is up to date with <name>`. It reconciles links when a locked package's version, `bin` or `links` list changes, or when a path dependency's or root package's `bin`/`links` changes. See [store](store.md).

- `loki install --locked` installs from `loki.lock` alone, without the catalog. Refuses a missing or stale lock.

```text
     Installed 1 locked package(s) from loki.lock
```

- `loki install --offline` uses only `loki.lock` and the store. Refuses a missing or stale lock and a missing or corrupt store entry.

```text
     Installed 1 locked package(s) from loki.lock (offline)
```

### `loki add <name|path>`

Add a registry package or a path dependency.

- `loki add ansi`: resolves the highest published version, pins it exactly in `require`, fetches it, writes `loki.lock`, installs changed entries.

```text
     Added ansi 0.2.0 from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm
```

- `loki add ansi@0.1.0`: pins `0.1.0`.
- `loki add ansi@rolling`: writes `rolling`; the message says `rolling (resolved 0.2.0)`.
- `loki add ../geometry`: adds a path dependency, sorted in `deps`.

```text
     Added geometry (../geometry)
```

Errors:

```text
loki: loki add needs a package name or path (see `loki --help`)
loki: loki add: ansi is already required
loki: loki add: 'la' is neither an exact version like 1.2.0 nor "rolling"
loki: loki add: no package.tdm in /home/you/geometry
loki: loki add: geometry is already a dependency
```

`loki add` refuses `--offline`.

```text
loki: loki add: --offline cannot resolve dependencies
```

### `loki remove <name>`

Remove a registry requirement or a path dependency from `loki.toon`, rewrite `loki.lock`, remove its shim and links. The store entry stays.

```text
     Removed ansi
```

Errors:

```text
loki: loki remove needs a name (see `loki --help`)
loki: loki remove: ansi is not a dependency of demo
```

`loki remove` refuses `--offline`.

### `loki refresh`

Look up every rolling requirement again, move each to the highest published version, fetch any missing or changed store entry, and rewrite `loki.lock`. Pinned requirements do not move.

```text
     Updated loki.lock: 0 path dependency(ies), 2 locked package(s)
     loki.lock is already up to date
```

Refuses `--offline`:

```text
loki: loki refresh: --offline cannot fetch the catalog
```

### `loki list`

Print the graph in `loki.lock` as it is: no resolve, no fetch, no write.

```text
ansi 0.2.0 https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz  entry src/main.tdm
```

A path dependency prints `name path <path>  entry <entry>`. Refuses a missing or stale lock:

```text
loki: loki.lock is missing; run `loki install`
loki: loki.lock is out of date: <reason>; run `loki install`
```

### `loki why <name>`

Explain why a package is in `loki.lock` and who requires it. Reads the manifest and lock as they are.

```text
demo requires ansi 0.2.0

ansi 0.2.0 is locked from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz
  sha256 2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431
  tree   b311eb8d8d440f81fccdc3439f89a7017e9505cfbee623c62f61b889f5fc6a6a
```

For a path dependency:

```text
app deps includes ../geometry
geometry is a path dependency at ../geometry (/home/you/geometry)
```

Errors:

```text
loki: loki why needs a package name
loki: loki why: loki.lock is missing; run `loki install`
loki: loki why: ansi is not in loki.lock
```

### `loki tree`

Print the resolved dependency tree from the lock, two spaces per level, with `direct`, `transitive`, `path`, `(seen)`, `(cycle)` and `(not locked)` markers, plus an `orphan` heading when needed.

```text
demo
  ansi 0.2.0  direct
```

```text
loki: loki tree: loki.lock is missing; run `loki install`
```

### `loki verify`

Recompute every locked tree digest from the store, check every module shim and binary link, and report each path dependency as unverified. Reads the lock as it is, writes nothing, makes no network call.

```text
ok ansi 0.2.0
```

```text
loki: the lock has nothing to verify
```

A missing shim, a wrong link or an edited store entry exits 1 and names the package and the fix (`run `loki install``).

### `loki outdated`

Compare every locked package with the catalog's latest published version. Reads the manifest and lock as they are. Fetches the catalog only when the lock has registry packages. Exits 1 when something is outdated or missing, 0 when everything is current.

```text
hello 0.1.0 0.3.0 direct (pinned)
outdated: 1 package(s) outdated
```

```text
outdated: everything is current
```

`--all` lists current packages too. `--json` prints a JSON array with fields `name`, `current`, `latest`, `scope`, `outdated` and `missing`. A package missing from the catalog prints `-` and `(not in catalog)`. `--offline` is refused only when packages are locked:

```text
loki: loki outdated: --offline cannot fetch the catalog
```

### `loki store`

List the shared store, or clean it.

```text
store /home/you/.loki/store (empty)
```

```text
store /home/you/.loki/store
2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431 b311eb8d8d440f81fccdc3439f89a7017e9505cfbee623c62f61b889f5fc6a6a ok
```

```sh
loki store clean
```

```text
     Removed 1 store entry(ies) from /home/you/.loki/store
```

See [store](store.md).

## Catalog

### `loki search [term]`

Search the catalog by case-insensitive substring of package name. No term lists every package.

```text
ansi 0.2.0 Unanimous-Inc/packages
redis-tandem 0.1.0 Unanimous-Inc/redis-tandem
```

No match:

```text
no packages match 'xyz' in https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm
```

Uses the `catalog` in the project's `loki.toon`, or the default catalog outside a package. Reads `claims.tdm` beside the catalog; a missing claims ledger shows `-`. Refuses `--offline`.

### `loki info <name>`

Show the claim, latest version and every published version with its url and sha256. The latest is marked `*`.

```text
name    ansi
claim   Unanimous-Inc/packages
latest  0.2.0
versions:
    0.1.0  https://github.com/Unanimous-Inc/packages/releases/download/ansi-0.1.0/ansi-0.1.0.tar.gz  f18643cd938de300e0449b5380d988a19ca8e2cea00a5b5320b1fcecff5cac6b
  * 0.2.0  https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz  2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431
```

A catalog with no claims ledger shows `(unclaimed)`. A name not in the catalog:

```text
loki: loki info: xyz is not in https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm
```

Refuses `--offline`.

## Diagnostics

### `loki doctor`

Check the compiler, store, package, path dependencies, lock, locked store trees, links, modules and catalog. One line per check, `ok  `, `skip` or `FAIL`, followed by a summary. Exits 1 when any check fails.

```text
ok   compiler  4.13.0 (PATH) at tandem
ok   store  8 entry(ies) in /home/you/.loki/store
ok   package  demo in /home/you/demo
ok   deps  no path dependencies
ok   lock  0 package(s), 0 path dependency(ies)
ok   locked  no locked packages
ok   links  no installed binaries
ok   modules  installed modules are importable
ok   catalog  no registry requirements
doctor: 9 check(s) ok
```

- A missing or unsupported Tandem is `skip compiler`, with the reason and `build commands need a supported Tandem`. It does not fail the run.
- `--offline` makes the catalog check `skipped (--offline)` instead of fetching.
- A missing lock skips the `locked` check. A missing package skips every project check.
- Does not resolve or write anything.

See [doctor](doctor.md).

### `loki lint`

Check `package.tdm` and `loki.toon` for errors and publish hazards without resolving, building or writing. Reports every finding with its file and line. Errors exit 1; warnings alone exit 0.

```text
package.tdm:1: warning: no source; loki publish will refuse (add source = "owner/repo")
lint: 0 error(s), 1 warning(s) in package.tdm and loki.toon
```

Clean:

```text
lint: package.tdm and loki.toon clean
```

See [lint](lint.md).

### `loki fmt [path]`

Rewrite `loki.toon` in canonical TOON form. With no path, reads `package.tdm` to find the manifest. With a path, formats that file.

```text
     formatted loki.toon
     loki.toon is already formatted
```

- `--check` writes nothing, prints `loki.toon is formatted` or `<file> is not formatted; run `loki fmt``, and exits 1 when not canonical.
- `--stdout` prints the canonical bytes and writes nothing.
- `--check` and `--stdout` cannot be combined:

```text
loki: loki fmt: --check and --stdout cannot be combined
```

- A file with `#` comment lines is refused rather than losing them.
- Needs no compiler. See [fmt](fmt.md).

### `loki audit`

Offline audit of the lock, store, links and reproducibility. Reports findings with stable codes, exits 1 on errors, and on warnings with `--strict`.

```text
audit: clean
audit: 0 error(s), 0 warning(s)
```

See [audit](audit.md).

## Tandem versions

### `loki tandem install <version|latest>`

Download and install a Tandem release into `~/.loki/tandem/<version>/` (or `$LOKI_HOME/tandem`). Verifies `SHA256SUMS`, checks the archive, requires `runtime/` and a `tandem` binary, and smoke-tests the launcher's `--version`.

```text
installed tandem 4.13.0 in /home/you/.loki/tandem/4.13.0
tandem 4.13.0 is already installed in /home/you/.loki/tandem/4.13.0
```

### `loki tandem list`

```text
Tandem versions in /home/you/.loki/tandem:
  4.13.0  default
```

Marks `default`, `project <file>`, and `(missing binary)`.

### `loki tandem use <version>`

Write `.tandem-version` at the project root (the nearest ancestor holding `package.tdm`, else the current directory).

```text
using tandem 4.13.0 in /home/you/demo (.tandem-version)
```

### `loki tandem default <version>`

Set the default for projects without a version file.

```text
default tandem is now 4.13.0
```

### `loki tandem current`

Print the version this directory resolves to.

```text
4.13.0 (tandem on PATH)
```

### `loki tandem uninstall <version>`

Remove an installed version. Clears the default if it named this version, and warns when a `.tandem-version` still names it.

```text
removed tandem 4.12.0
```

See [tandem](tandem.md).

## Self-update

### `loki update`, `loki upgrade`

Replace this loki with the latest rolling release. No version argument.

```text
loki is current (build 814fcde1ed65)
updated loki to build <build> (/home/you/.local/bin/loki)
```

```text
loki: loki is rolling: there is no version to pin; `loki update` always installs the latest release
loki: could not reach <site>/build.txt to find the latest loki release
loki: loki update: --offline cannot fetch a release
```

## Publishing

### `loki publish <version>`

Build the tarball from `package.tdm`, `loki.toon`, `src/` and `tests/`, hash it, and open a pull request against the catalog repository.

```text
     Published demo 0.2.0 (demo-0.2.0.tar.gz, sha256 <hash>)
Opened Unanimous-Inc/packages pull request: https://github.com/Unanimous-Inc/packages/pull/<n>
```

`--dry-run` prints the lines and sends nothing:

```text
     tarball  /tmp/loki-publish-<id>/demo-0.1.0.tar.gz
     sha256   <hash>
     index    demo 0.1.0 https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/demo-0.1.0.tar.gz <hash>
     claim    demo octocat/demo
     dry run: nothing was sent; the tarball is at /tmp/loki-publish-<id>/demo-0.1.0.tar.gz
```

`--repo <owner/name>` names another catalog. Needs `gh` signed in (`gh auth login`) unless `--dry-run`. Refusals:

```text
loki: loki publish needs a version, for example `loki publish 0.2.0` (see `loki --help`)
loki: loki publish: version must be X.Y.Z, got '0.1'
loki: loki publish: version 0.2.0 does not match package.tdm's version 0.1.0
loki: package.tdm: demo declares no source; add source = "owner/repo" naming the GitHub repository that owns the name
loki: loki publish: demo 0.1.0 is already published in Unanimous-Inc/packages
loki: loki publish: the name demo is owned by other/repo, not octocat/demo; moving a name is the explicit transfer pull request described in docs/publishing.md
loki: loki publish needs the GitHub CLI signed in: run `gh auth login` (the device flow), then publish again
loki: loki publish: --offline cannot open a pull request
```

See [catalog](catalog.md).
