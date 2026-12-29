# Troubleshooting

Real messages from loki and what to do about each one.

## This loki is out of date

```text
loki: this loki (build 814fcde1ed65) is out of date: the latest release is build a9bbb1ce010f. Loki is rolling, so no other command runs until you run `loki update`.
```

loki is rolling release. Every command compares its build stamp with `build.txt` in the latest release. Run:

```sh
loki update
```

`loki update` replaces the binary in place. `--offline` skips the release check. `LOKI_UPDATE_SITE` points the check and update at a mirror or a local fixture.

## Selected tandem is too old

```text
loki: selected tandem 4.11.0 is older than the 4.12.0 that this loki supports: releases before 4.12.0 predate the manifest keys and bare imports loki needs. Install a newer one with `loki tandem install latest` and select it with `loki tandem use <version>`.
```

Install a supported Tandem and select it:

```sh
loki tandem install latest
loki tandem list
loki tandem use <version>
```

## TANDEM does not answer --version

```text
loki: TANDEM=/bin/true did not answer --version; check that it is a Tandem binary or unset TANDEM
```

Unset `TANDEM`, or point it at a real Tandem binary. `loki tandem current` shows what this directory resolves to.

## A .tandem-version or default names a missing version

```text
loki: /home/you/app/.tandem-version names tandem 4.11.0, which is not installed; run `loki tandem install 4.11.0`
loki: the default tandem 4.11.0 is not installed; run `loki tandem install 4.11.0` or `loki tandem default <installed version>`
```

Install that version, or write a different `.tandem-version` with `loki tandem use <version>`.

## No package.tdm

```text
loki: no package.tdm in /home/you/project
```

Run the command in a package directory, pass `--dir <path>`, or create a package with `loki init`.

## loki.lock is missing

```text
loki: loki.lock is missing; run `loki install`
loki: loki why: loki.lock is missing; run `loki install`
loki: loki tree: loki.lock is missing; run `loki install`
loki: loki outdated: loki.lock is missing; run `loki install`
loki: --locked was given but loki.lock is missing; run `loki install` first
loki: --offline was given but loki.lock is missing; run `loki install` online first
```

Run `loki install` online once. The read-only commands never create a lock.

## loki.lock is out of date

```text
loki: loki.lock is out of date: ansi 0.2.0 is required in loki.toon but not locked; --locked refuses to resolve again
loki: loki.lock is out of date: ansi 0.2.0 is required in loki.toon but not locked; run `loki install`
loki: loki.lock is out of date: <reason>; --offline refuses to resolve or fetch
```

Run `loki install` (or `loki refresh` for a rolling requirement). `--locked` and `--offline` never resolve.

## Unknown option or command

```text
loki: unknown option '--bogus' (see `loki --help`)
loki: unknown command 'bogus' (see `loki --help`)
```

Check `loki --help`. Options are global and may appear before or after the command.

## Unknown target or profile

```text
loki: loki.toon: no target named 'nope' in demo
loki: loki.toon: no profile named 'nope' (have: dev, release)
loki: target 'lib' is a library, and only a binary can be run
loki: loki.toon: demo has no binary target to run
```

Use a name from `loki.toon`. `build`, `check`, `run`, `test` and `bench` accept `--target <name>` and `--profile <name>`.

## Unknown key in package.tdm

```text
package.tdm:5: error: unknown key 'foo' (package metadata: name, version, source, compiler, loki; install information lives in loki.toon)
```

`package.tdm` holds only `name`, `version`, `source`, `compiler` and `loki`. Move install and build fields (`entry`, `deps`, `require`, `catalog`, `targets`, `profiles`, `scripts`, `bin`, `links`) to `loki.toon`. `loki lint` lists every unknown key with its line.

## Missing loki.toon

```text
loki: package.tdm: demo has no loki manifest: loki.toon is missing (a package carries loki.toon beside package.tdm with its entry, targets and install information)
```

Add `loki.toon` beside `package.tdm`, or point `loki` at the file that holds it.

## Missing entry in loki.toon

loki refuses a manifest with no `entry`, says the bare import has nothing to resolve to, and tells you to add `entry: src/lib.tdm`. An entry file that does not exist:

```text
loki: loki.toon: demo: entry src/lib.tdm is not a file in /home/you/demo
```

Set `entry` to a `.tdm` file in the package.

## Dependency is not installed

```text
loki: package.tdm: dependency 'geometry' is not installed; run `loki add geometry`
```

For a path dependency, check the path in `deps`. For an installed package, the shim is missing from `.loki/lib/<name>`. Run `loki install`.

## A bare import does not resolve

`loki verify` and `loki doctor` name the cause:

```text
loki: .loki/lib/ansi is missing, so a bare import of ansi will not resolve; run `loki install`
loki: .loki/lib/ansi/package.tdm points at /tmp/other/src/main.tdm, not /home/you/.loki/store/<sha256>/src/main.tdm; run `loki install`
loki: bin/ansi is missing (expected a link to apps/ansi/src-main.bin); run `loki install`
```

Run `loki install` to rewrite the shims and links. `loki clean` removes them and the next install or build restores them.

## Store entry missing, corrupt or edited

```text
loki: ansi 0.2.0 is locked but /home/you/.loki/store/<sha256> is missing; run `loki install`
loki: store entry /home/you/.loki/store/<sha256> for ansi 0.2.0 does not match the lock: expected <tree>, got <tree>
loki: <problem> ... --offline will not fetch it; run `loki install` online
```

Run `loki install` to replace the entry through the checksum and tree checks. `loki store` shows each entry's state. `loki store clean` empties the store.

## Checksum mismatch or a bad tarball

```text
loki: checksum mismatch for ansi: catalog says <want>, downloaded bytes hash to <got>
```

Nothing was written to the store. The catalog line and the tarball disagree. Do not work around it; check the catalog.

A tarball can also be refused for its listing:

```text
loki: refusing to unpack ansi: the tarball contains a symlink at `bin/ansi` (not a regular file or directory)
loki: refusing to unpack ansi: the tarball contains a hard link at `<path>` (not a regular file or directory)
loki: refusing to unpack ansi: the tarball names `../outside`, outside the package directory
loki: refusing to download ansi: <n> bytes is over the <cap>-byte cap; nothing was written
```

Only regular files and directories inside the package directory are accepted. `LOKI_MAX_DOWNLOAD` lowers the 64 MiB cap.

## --offline refuses a command

```text
loki: loki add: --offline cannot resolve dependencies
loki: loki refresh: --offline cannot fetch the catalog
loki: loki search: --offline cannot fetch the catalog
loki: loki info: --offline cannot fetch the catalog
loki: loki outdated: --offline cannot fetch the catalog
loki: loki publish: --offline cannot open a pull request
loki: loki update: --offline cannot fetch a release
loki: loki tandem install: --offline cannot download a Tandem release
```

`--offline` is for commands that can answer from `loki.lock` and the store. Online commands refuse it by name.

The commands that do work offline: `install`, `build`, `check`, `run`, `test`, `bench`, `verify`, `list`, `why`, `tree`, `audit`, `lint`, `fmt`, `init`, `store`, `clean`, `script`, `outdated` with no locked packages, and `publish --dry-run`.

## publish refuses

```text
loki: package.tdm: demo declares no source; add source = "owner/repo" naming the GitHub repository that owns the name
loki: loki publish: version 0.2.0 does not match package.tdm's version 0.1.0
loki: loki publish: demo 0.1.0 is already published in Unanimous-Inc/packages
loki: loki publish: the name demo is owned by other/repo, not octocat/demo; moving a name is the explicit transfer pull request described in docs/publishing.md
loki: loki publish needs the GitHub CLI signed in: run `gh auth login` (the device flow), then publish again
```

Add `source = "owner/repo"` to `package.tdm`, use the same version in the command and `package.tdm`, and sign in with `gh auth login`. A name owned by another repository needs a transfer pull request.

## loki.lock parse errors

```text
loki: loki.lock: no lockfile version; this file was not written by loki
loki: loki.lock: lockfile version 2 is not supported (this loki reads version 1)
loki: loki.lock: a package block has no name
loki: loki.lock: two package blocks are named 'ansi'
loki: loki.lock: a path block needs a name and a path
```

Restore `loki.lock` from git or run `loki install` to write a fresh one.

## script errors

```text
loki: demo defines no scripts
loki: loki.toon: demo has no script named 'build-all'
```

Add `scripts` to `loki.toon`: a list of `{ name, run }`. `loki script` with no name lists them.

## doctor or audit shows problems

Run the repair the detail names (`loki install`, `loki fmt`, `loki store clean`), then rerun:

```sh
loki doctor
loki audit --strict
```

`loki doctor` checks the compiler, store, package, deps, lock, locked trees, links, modules and catalog. `loki audit` reports lock, store, link and reproducibility findings offline with stable codes. See [doctor](doctor.md) and [audit](audit.md).
