# Tandem

loki builds with the Tandem compiler. Tandem keeps its releases; loki manages them the way fnm manages Node. The minimum supported Tandem is 4.12.0, stated by `loki --version` and refused by build commands when lower.

```sh
loki tandem install <version|latest>   # into ~/.loki/tandem/<version>/ (or $LOKI_HOME)
loki tandem list                       # installed, with default and project markers
loki tandem use <version>              # write .tandem-version at the project root
loki tandem default <version>          # default for projects without a version file
loki tandem current                    # what this directory resolves to
loki tandem uninstall <version>
```

No arguments prints the usage:

```text
Usage: loki tandem <install|list|use|default|current|uninstall> [version]
```

## Selection order

For a build, the compiler is selected in this order:

1. `TANDEM` environment variable (path to the binary)
2. `.tandem-version` in this directory or the nearest parent
3. the default file `~/.loki/tandem/default`
4. `tandem` on `PATH`

`loki tandem current` prints the selection and its source:

```text
4.13.0 (tandem on PATH)
```

or, when nothing is selected:

```text
no Tandem selected (no .tandem-version, no default, and tandem is not on PATH)
```

A `TANDEM` path that cannot answer `--version` is named instead of printing an empty version:

```text
loki: TANDEM=/bin/true did not answer --version; check that it is a Tandem binary or unset TANDEM
```

A `.tandem-version` that names a version loki does not have installed:

```text
loki: /home/you/app/.tandem-version names tandem 4.11.0, which is not installed; run `loki tandem install 4.11.0`
```

## install

`loki tandem install 4.13.0` or `loki tandem install latest` downloads `tandem-<version>-<target>.tar.gz` and `SHA256SUMS` from the Tandem releases.

```text
installed tandem 4.13.0 in /home/you/.loki/tandem/4.13.0
tandem 4.13.0 is already installed in /home/you/.loki/tandem/4.13.0
     replacing incomplete tandem 4.13.0 in /home/you/.loki/tandem/4.13.0
```

It:

- checks the tarball against `SHA256SUMS` and refuses a missing or malformed digest;
- refuses an archive holding a symlink, hardlink or device node, or a path outside its directory;
- requires a `runtime/` directory and a regular `tandem` binary;
- writes a launcher in `bin/tandem` that sets `TANDEM_RUNTIME` beside itself;
- smoke-tests the launcher's `--version` against the requested version before moving it into place;
- repairs an existing directory that is missing the binary or runtime.

The target is chosen from the platform:

| platform | target |
| --- | --- |
| Linux x86-64 | `linux-x86_64` |
| macOS arm64 | `macos-arm64` |
| macOS x86-64 | `macos-x86_64` |

Any other platform is refused:

```text
loki: there is no Tandem build for windows x64: Tandem ships Linux x86-64, macOS arm64 and macOS x86-64
```

Bad version input:

```text
loki: 'banana' is not a Tandem version (expected X.Y.Z, like 4.13.0)
```

## list

```text
Tandem versions in /home/you/.loki/tandem:
  4.13.0  default  project /home/you/app/.tandem-version
  4.12.0
```

An empty directory:

```text
no Tandem versions installed in /home/you/.loki/tandem (install one with `loki tandem install latest`)
```

## use

`loki tandem use <version>` writes `.tandem-version` at the project root: the nearest ancestor holding `package.tdm`. Running it from a subdirectory applies to the whole project. Outside a package it writes in the current directory.

```text
using tandem 4.13.0 in /home/you/app (.tandem-version)
```

Errors:

```text
loki: loki tandem use needs a version, like 4.13.0
loki: tandem 4.13.0 is not installed; run `loki tandem install 4.13.0` first
```

## default

`loki tandem default <version>` writes the default for projects without a `.tandem-version`.

```text
default tandem is now 4.13.0
```

Errors:

```text
loki: loki tandem default needs a version, like 4.13.0
loki: tandem 4.13.0 is not installed; run `loki tandem install 4.13.0` first
```

## uninstall

```text
removed tandem 4.12.0
```

If the removed version was the default, loki clears the default and says so. If a `.tandem-version` still names it, loki warns and points at `loki tandem use <version>`.

```text
loki: tandem 4.12.0 is not installed
```

## Support floor

Tandem is rolling release too. Every Tandem release installs, including ones before 4.12.0, and they are selectable. Build and package commands refuse a Tandem older than 4.12.0:

```text
loki: selected tandem 4.11.0 is older than the 4.12.0 that this loki supports: releases before 4.12.0 predate the manifest keys and bare imports loki needs. Install a newer one with `loki tandem install latest` and select it with `loki tandem use <version>`.
```

The commands that never run the compiler (clean, install, publish, list, verify, script, add, remove) answer before the toolchain is resolved.

## Environment

| variable | effect |
| --- | --- |
| `TANDEM` | path to the compiler; wins over project and default |
| `LOKI_HOME` | base for `tandem/` and `store/`; default `~/.loki` |
| `LOKI_TANDEM_SITE` | mirror for release downloads; default `https://github.com/Unanimous-Inc/tandem/releases/download` |
| `LOKI_TANDEM_API` | mirror for the latest release lookup; default `https://api.github.com/repos/Unanimous-Inc/tandem/releases/latest` |

`loki tandem install` refuses `--offline`:

```text
loki: loki tandem install: --offline cannot download a Tandem release
```
