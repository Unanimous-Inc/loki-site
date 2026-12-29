# loki.toon

`loki.toon` is the loki manifest in TOON (`TOON.parse` and `TOON.stringify`). It sits beside `package.tdm` and holds everything loki installs and builds from.

```yaml
entry: src/main.tdm
deps[2]: ../geometry,../units
require[1]{name,version}:
  ansi,0.1.0
targets[4]:
  - name: app
    kind: binary
    sources[1]: src/main.tdm
    roots[1]: src
  - name: tests
    kind: test
    sources[2]: tests/one.tdm,tests/two.tdm
    roots[2]: src,tests
  - name: bench
    kind: benchmark
    sources[1]: bench/report.tdm
    roots[2]: src,bench
  - name: lib
    kind: library
    roots[1]: src
profiles[2]{name,flags}:
  dev,"-O0"
  release,"-O3"
scripts[1]:
  - name: hello
    run: "echo hello from app"
```

## Keys

| key | required | type | meaning |
| --- | --- | --- | --- |
| `entry` | yes | string | the module a bare import of this package resolves to; the file must exist |
| `deps` | no | `string[]` | path dependencies, as written relative to the package |
| `require` | no | `{ name, version }[]` | registry dependencies; `version` is an exact `X.Y.Z` pin or `rolling` |
| `catalog` | no | string | the catalog URL the lock records |
| `targets` | no | `{ name, kind, sources?, roots? }[]` | build units; `kind` is `binary`, `test`, `benchmark` or `library` |
| `profiles` | no | `{ name, flags }[]` | compiler flags per profile; default `dev` `-O0` and `release` `-O3` |
| `scripts` | no | `{ name, run }[]` | commands for `loki script <name> [args...]` |
| `bin` | no | `string[]` | package-relative artefacts that `loki install` links |
| `links` | no | `string[]` | extra bare names that point at the first `bin` |

Unknown keys in `loki.toon` are ignored. `loki add` and `loki remove` rewrite the file through `TOON.stringify`.

## entry

`entry` is required. A manifest without one is refused by name, and the error says to add `entry: src/lib.tdm`.

```text
loki: loki.toon: demo declares no entry ... add `entry: src/lib.tdm`
```

The file named by `entry` must exist. A consumer imports the package by name (`import { x } from "demo"`), or by subpath (`demo/src/sub.tdm`), never by the package's own main file path.

## deps: path dependencies

`deps` lists paths relative to the package:

```yaml
deps[2]: ../geometry,../units
```

A path dependency is loaded from that directory, recorded in `loki.lock` as a `path` marker, and given a module shim at `.loki/lib/<name>/package.tdm` pointing at its source. A bare name in `deps` is resolved through `$LOKI_PREFIX/lib/<name>`, then a pre-existing `vendor/<name>` or `<name>` directory from the package upward for older projects.

A missing path dependency fails with:

```text
package.tdm: dependency 'geometry' is not installed; run `loki add geometry`
```

`loki add ../geometry` adds a path dependency and rewrites `deps` sorted.

## require: registry dependencies

`require` has one `{ name, version }` row per registry package:

```yaml
require[2]{name,version}:
  ansi,0.1.0
  gizmo,rolling
```

- An exact version (`1.2.0`) is a pin. Only that version satisfies it.
- `rolling` is the one accepted floating spellings. `latest` is refused:

```text
loki.toon: gizmo has version 'latest'; a requirement is either an exact version like "1.2.0" or the word "rolling"
```

`loki add <name>` writes the highest published version as an exact pin. `loki add <name>@<version>` pins that version. `loki add <name>@rolling` writes `rolling`.

Rolling is experimental and not recommended for production. A rolling dependency can change under a build when `loki refresh` runs; `loki.lock` always records the exact version it resolved to, so builds and `verify` do not need the network.

`loki outdated` lists locked packages with a newer catalog version. Pinned rows say `(pinned)`, rolling rows say `(rolling)`, and transitive rows say `transitive`.

## targets

A target is a set of units:

```yaml
targets[2]:
  - name: app
    kind: binary
    sources[1]: src/main.tdm
    roots[1]: src
  - name: tests
    kind: test
    sources[2]: tests/one.tdm,tests/two.tdm
    roots[2]: src,tests
```

| kind | units |
| --- | --- |
| `binary` | one executable per `sources` entry |
| `test` | one executable per `sources` entry; `loki test` runs each |
| `benchmark` | one executable per `sources` entry; `loki bench` runs each |
| `library` | typechecks each `.tdm` under its `sources` and `roots`; the artefact is a `.ok` stamp |

- A non-library target needs at least one source.
- `sources` are package-relative file paths. Each one is a unit.
- `roots` are package-relative directories. Every `.tdm` under a root belongs to the target and is an input to every unit of it. For a library, every file under the roots gets a check unit.
- With no `targets` key, loki uses the package's `entry` as a single binary target named after the package.
- A target with no sources and no roots is refused, as is an unknown kind:

```text
loki.toon: target 'x' has kind 'tool', which is not one of: library, binary, test, benchmark
```

## profiles

```yaml
profiles[2]:
  - name: dev
    flags[1]: "-O0"
  - name: release
    flags[1]: "-O2"
```

`flags` are passed to the compiler verbatim (`-O0`, `-O2`, `-O3`, `-g`, `--keep`). The profile name and its flags are part of every unit fingerprint and artefact path (`build/<profile>/<package>/<target>/<file>.bin`), so profiles never share artefacts. With no `profiles` key, `dev` is `-O0` and `release` is `-O3`.

`--profile <name>` selects a profile. An unknown profile fails before any work:

```text
loki: loki.toon: no profile named 'nope' (have: dev, release)
```

## scripts

```yaml
scripts[2]{name,run}:
  hello,echo hello from app
  greet,echo hello $1
```

`loki script` lists scripts as `name = run`. `loki script <name> [args...]` runs `run` through `sh -c` in the package directory with this terminal attached. Arguments after the name, and anything after `--`, become positional parameters (`$1`, `$@`). The command string is not rewritten.

A script needs no `loki.lock` and no compiler. `loki script` reads `loki.toon` alone, so it works before `loki install`. A script name loki does not know fails with:

```text
loki: loki.toon: app has no script named 'build-all'
```

## bin and links

`bin` lists package-relative build artefacts that `loki install` installs. `links` lists extra bare names that answer to the first `bin`.

```yaml
bin[1]: build/dev/spoke/spoke/src-main.bin
links[18]: grep,wc,head,tail,cut,tr,uniq,sort,find,xargs,tee,sed,od,awk,diff,tar,ls,cp
```

- The first `bin` is installed under the package's own name: the symlink is `<prefix>/bin/<package>` pointing at `../apps/<package>/<file>`.
- Any further `bin` entries are installed as `<package>-<file>`.
- Every name in `links` is a symlink to the first `bin`, so one binary answers to several names.
- A `links` name must be a bare name (no `/`) and needs at least one `bin`.

Project installs use `<project>/.loki/` as the prefix. `loki install --global` uses `$LOKI_PREFIX` (default `~/.loki`). When a locked package's `bin` is not in its tarball, `loki install` builds that binary from the store source in a work copy and links it. See [store](store.md).

## catalog

`catalog` names the catalog `loki.lock` records and `loki install` resolves against. It must be an `http(s)` URL.

```yaml
catalog: "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"
```

With no `catalog` key, loki uses the default catalog in `Unanimous-Inc/packages`. See [catalog](catalog.md).

## Canonical form

`loki fmt` rewrites `loki.toon` in canonical TOON form: fixed key order (`entry`, `deps`, `catalog`, `require`, `targets`, `profiles`, `scripts`, `bin`, `links`), empty lists left out, one trailing newline. `loki fmt --check` exits 1 when the file is not canonical. Comment lines are refused rather than dropped. See [fmt](fmt.md).

## Manifest errors

`loki lint` reports every error and warning in both manifests without resolving or building. `loki build` and the other commands load the manifest directly and fail on the first error. Common messages:

```text
loki: package.tdm: demo has no loki manifest: loki.toon is missing (a package carries loki.toon beside package.tdm with its entry, targets and install information)
loki: loki.toon: demo: a target needs a name
loki: loki.toon: demo: two targets are named 'app'
loki: loki.toon: demo: a script needs a name and a run command
loki: loki.toon: demo: link name 'a/b' must be a bare name
loki: loki.toon: demo: links name a binary that `bin` does not declare
```
