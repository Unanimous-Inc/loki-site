# doctor

`loki doctor` checks the pieces a project depends on and prints one line per check, `ok  `, `skip` or `FAIL`, with a detail that names what is broken and the command that repairs it. It exits 1 when any check fails. It does not resolve or write anything.

```sh
loki doctor
```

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

## Checks

| check | passes when |
| --- | --- |
| `compiler` | the selected Tandem resolves and is supported |
| `store` | no corrupt entry in the content-addressed store |
| `package` | `package.tdm` loads |
| `deps` | every path dependency loads |
| `lock` | `loki.lock` exists, reads, and matches `loki.toon` and the catalog |
| `locked` | every locked package's store tree matches the lock |
| `links` | every declared binary has its link |
| `modules` | every locked package and path dependency has a module shim whose `entry` is the one its manifest declares, with the file present |
| `catalog` | the catalog named by the project (or the default) is reachable when the project has registry requirements or names a catalog |

## Skips and failures

A missing or unsupported Tandem is `skip`, not a failure:

```text
skip compiler  TANDEM=/bin/true did not answer --version; check that it is a Tandem binary or unset TANDEM; build commands need a supported Tandem
doctor: 8 check(s) ok, 1 skipped
```

A missing package skips every project check:

```text
ok   compiler  4.13.0 (PATH) at tandem
ok   store  9 entry(ies) in /home/you/.loki/store
FAIL package  no package.tdm in /home/you/project
doctor: 1 problem(s) in 3 check(s)
```

A missing lock skips the `locked` check and does not stop the other checks:

```text
FAIL lock  loki.lock is missing; run `loki install`
```

with:

```text
doctor: 1 problem(s) in 8 check(s)
```

With `--offline`, the catalog check is skipped instead of fetching:

```text
ok   catalog  skipped (--offline)
```

A broken lock, store tree, link or module fails with the fix:

```text
FAIL lock  ansi 0.2.0 is required in loki.toon but not locked
FAIL locked  1 locked package(s) missing from the store (first: ansi); run `loki install`
FAIL links  ansi: bin/ansi is missing (expected a link to apps/ansi/src-main.bin); run `loki install`
FAIL modules  .loki/lib/ansi/package.tdm points at /tmp/other/src/main.tdm, not /home/you/.loki/store/<sha256>/src/main.tdm; run `loki install`
```

## Exit status

- 0 when every check is `ok` or `skip`.
- 1 when any check is `FAIL`.

`loki verify` is the narrower check for the lock, store and links. `loki audit` reports every lock, store, link and reproducibility finding offline. See [loki.lock](loki-lock.md) and [audit](audit.md).
