# fmt

`loki fmt` rewrites `loki.toon` in canonical TOON form through `TOON.stringify`, without resolving, building or changing what the manifest means. It preserves keys loki does not know, and leaves an already canonical file byte-identical. It needs no compiler.

```sh
loki fmt
```

```text
     formatted loki.toon
```

```sh
loki fmt
```

```text
     loki.toon is already formatted
```

## Canonical form

- Fixed key order: `entry`, `deps`, `catalog`, `require`, `targets`, `profiles`, `scripts`, `bin`, `links`.
- Empty lists are left out.
- One trailing newline.
- The bytes are produced by `TOON.stringify`, so the file is exactly what `TOON.parse` accepts.

`loki add` and `loki remove` rewrite `loki.toon` through the same canonical renderer.

## Flags

```sh
loki fmt --check
```

Writes nothing. Prints one line and exits 1 when the file is not canonical:

```text
loki.toon is not formatted; run `loki fmt`
```

or, when canonical:

```text
loki.toon is formatted
```

```sh
loki fmt --stdout
```

Prints the canonical bytes to stdout and writes nothing.

`--check` and `--stdout` cannot be combined:

```text
loki: loki fmt: --check and --stdout cannot be combined
```

## Files

With no path, `loki fmt` reads `package.tdm` to find the manifest path (`loki` key, default `loki.toon`). With a path, it formats that file directly:

```sh
loki fmt loki.toon
```

Errors:

```text
loki: loki fmt: loki.toon is missing
loki: loki fmt: loki.toon is not a file
loki: loki fmt: loki.toon: has 1 comment line(s); loki fmt rewrites through TOON.stringify and would drop them
```

TOON comments are not part of the value model, so a file with `#` comment lines is refused rather than silently losing them. Remove the comments or keep them in a separate file.

## audit

`loki audit` reports a non-canonical `loki.toon` as a warning (`format`) and comment lines as a warning that `loki fmt` will not rewrite it. `loki audit --strict` fails on either. See [audit](audit.md).
