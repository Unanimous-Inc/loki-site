# package.tdm

`package.tdm` holds the package's metadata. Everything loki installs and builds from lives in [loki.toon](loki-toon.md) beside it.

```toml
name     = "app"
version  = "0.2.0"
compiler = "4.12.0"
source   = "octocat/app"
loki     = "loki.toon"
```

## Keys

| key | required | type | meaning |
| --- | --- | --- | --- |
| `name` | yes | string | the package name; bare imports and the catalog use it |
| `version` | no | `X.Y.Z` | the published version; `loki publish <version>` refuses a mismatch |
| `compiler` | no | `X.Y.Z` | minimum Tandem version; a lower selected Tandem is refused before a build |
| `source` | no | `owner/repo` | the GitHub repository that owns the name; required by `loki publish` |
| `loki` | no | string | path to the loki manifest; defaults to `loki.toon` |

## Rules

- A package needs a `name`. A manifest without one is refused with `package.tdm: a package needs a name`.
- The `loki` file must exist beside `package.tdm`. When it is missing, the error names the package and the missing file.
- `source`, when present, must be a single GitHub `owner/repo` slug. `loki lint` reports the shape without loading the package.
- `version` and `compiler`, when present, must be three dot-separated numbers.
- An unknown key is refused with its line number:

```text
package.tdm:6: error: unknown key 'foo' (package metadata: name, version, source, compiler, loki; install information lives in loki.toon)
```

- Old install keys such as `entry`, `deps`, `require`, `catalog`, `targets`, `profiles`, `scripts`, `bin` and `links` are unknown keys in `package.tdm` and are refused the same way. They belong in `loki.toon`.

`loki lint` checks these rules without loading, resolving or writing anything and reports every finding in one run. See [lint](lint.md).

## Names

A catalog name uses lowercase letters, digits, `.`, `_` and `-`. `loki init` accepts letters, digits, `-`, `_` and `.` and refuses anything else:

```text
loki: loki init: 'foo bar' is not a package name (use letters, digits, '-', '_' or '.')
```

## Example manifests

A binary package:

```toml
name = "demo"
version = "0.1.0"
compiler = "4.12.0"
loki = "loki.toon"
```

A published package:

```toml
name = "crush"
version = "0.3.0"
compiler = "4.13.0"
source = "Unanimous-Inc/crush"
loki = "loki.toon"
```
