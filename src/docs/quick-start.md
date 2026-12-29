# Quick start

A project is a directory with `package.tdm`, `loki.toon`, sources and `loki.lock`.

## Scaffold

```sh
loki init demo
cd demo
```

```text
     created demo in /home/you/demo
     next: cd /home/you/demo && loki build
```

`loki init` writes `package.tdm`, a canonical `loki.toon`, `src/main.tdm` and `.gitignore` with `build/` and `.loki/`. `loki init demo --lib` writes `src/lib.tdm` with an exported `hello` function and a `library` target instead.

The generated `package.tdm`:

```toml
name = "demo"
version = "0.1.0"
compiler = "4.12.0"
loki = "loki.toon"
```

The generated `loki.toon`:

```yaml
entry: src/main.tdm
deps: []
targets[1]:
  - name: demo
    kind: binary
    sources[1]: src/main.tdm
    roots[1]: src
profiles[2]:
  - name: dev
    flags[1]: "-O0"
  - name: release
    flags[1]: "-O3"
```

## Install and lock

`loki install` resolves `require` against the catalog, fetches missing tarballs into the shared store, writes `loki.lock`, and writes the `.loki/lib` module shims and any `bin` links.

```sh
loki install
```

```text
     Wrote loki.lock: 0 path dependency(ies), 0 locked package(s)
```

Add a catalog package:

```sh
loki add ansi
```

```text
     Added ansi 0.2.0 from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm
```

`loki add ansi` writes the highest published version as an exact pin in `loki.toon`:

```yaml
entry: src/main.tdm
require[1]{name,version}:
  ansi,0.2.0
targets[1]:
  - name: demo
    kind: binary
    sources[1]: src/main.tdm
    roots[1]: src
profiles[2]:
  - name: dev
    flags[1]: "-O0"
  - name: release
    flags[1]: "-O3"
```

and writes its lock entry:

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
```

Use `loki add ansi@0.1.0` to pin a specific version, or `loki add ansi@rolling` to let `loki refresh` move it.

## Build and run

```sh
loki build
```

The first build compiles the units:

```text
   Compiling demo demo src/main.tdm
    Finished dev in 2.07s (1 units: 1 rebuilt, 0 cached)
```

A second build does nothing:

```text
    Finished dev in 0.00s (nothing to do, 1 units up to date)
```

Run the binary target:

```sh
loki run
```

```text
    Finished dev in 0.00s (nothing to do, 1 units up to date)
hello from demo
```

Typecheck without linking:

```sh
loki check
```

Build another profile with `--profile release`. The profile, target name and flags are part of every unit fingerprint and artefact path, so `build/dev` and `build/release` never collide.

## Test and bench

A test or benchmark target has `kind: test` or `kind: benchmark`. `loki test` and `loki bench` build every target of that kind and run each unit's binary:

```sh
loki test
```

```text
     Running app tests tests/one.tdm
test one
test app tests tests/one.tdm ... ok (0.01s)
     Running app tests tests/two.tdm
test two
test app tests tests/two.tdm ... ok (0.01s)
test result: ok. 2 passed; 0 failed
```

Failure prints each failing unit and exits 1:

```text
test result: FAILED. 1 passed; 1 failed
```

## Scripts

Scripts in `loki.toon` run through `sh -c` in the package directory with the terminal attached:

```yaml
scripts[1]{name,run}:
  hello,echo hello from app
```

```sh
loki script
```

```text
hello = echo hello from app
```

```sh
loki script hello
```

```text
hello from app
```

`loki script` reads `loki.toon` alone. It needs no lock and no compiler.

## Inspect the lock

```sh
loki list
loki tree
loki why ansi
loki verify
```

`loki list`, `loki tree`, `loki why` and `loki verify` read `package.tdm`, `loki.toon` and `loki.lock` as they are. They never resolve, fetch or write anything. A missing or stale lock is refused by name.

```sh
loki tree
```

```text
demo
  ansi 0.2.0  direct
```

```sh
loki why ansi
```

```text
demo requires ansi 0.2.0

ansi 0.2.0 is locked from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz
  sha256 2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431
  tree   b311eb8d8d440f81fccdc3439f89a7017e9505cfbee623c62f61b889f5fc6a6a
```

```sh
loki verify
```

```text
ok ansi 0.2.0
```

## Check the project

```sh
loki lint
loki fmt --check
loki doctor
loki audit
```

`loki lint` checks the two manifests without resolving. `loki fmt --check` exits 1 when `loki.toon` is not canonical. `loki doctor` prints one line per check. `loki audit` is the offline audit of the lock, store, links and reproducibility.

## Next

- [loki.toon](loki-toon.md) for targets, profiles, scripts, bin and links.
- [loki.lock](loki-lock.md) for pinning, refresh and read-only commands.
- [commands](commands.md) for the whole command surface.
