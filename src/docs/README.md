# loki docs

loki is the build half of Tandem's package manager. It reads `package.tdm` and `loki.toon`, consumes `loki.lock`, builds units with one content fingerprint each, and keeps packages in one shared store.

loki is rolling release. There is no version to pin; `loki update` replaces the binary with the latest build.

Start with [install](install.md) and [quick start](quick-start.md).

## Reference

| Page | What it covers |
| --- | --- |
| [install](install.md) | release tarball, checksum, PATH, the one-line installer |
| [quick start](quick-start.md) | init, add, install, build, run, test, the lock |
| [package.tdm](package-tdm.md) | package metadata keys |
| [loki.toon](loki-toon.md) | targets, bin, links, deps, require, scripts, catalog |
| [loki.lock](loki-lock.md) | pinning, refresh, why, verify, list read-only semantics |
| [command reference](commands.md) | every command and option |
| [catalog](catalog.md) | index.tdm, claims.tdm, publish, verify.sh |
| [store](store.md) | the shared store, shims and links |
| [audit](audit.md) | offline lock, store and link audit |
| [lint](lint.md) | manifest checks before anything resolves |
| [fmt](fmt.md) | canonical TOON form for loki.toon |
| [doctor](doctor.md) | one line per check, with the repair |
| [tandem](tandem.md) | Tandem versions, selection and installs |
| [troubleshooting](troubleshooting.md) | real errors and their fixes |

## Repositories

- [Unanimous-Inc/loki](https://github.com/Unanimous-Inc/loki)
- [Unanimous-Inc/packages](https://github.com/Unanimous-Inc/packages) (the catalog)
- [Unanimous-Inc/tandem](https://github.com/Unanimous-Inc/tandem) (the compiler)
