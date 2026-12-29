# lint

`loki lint` checks `package.tdm` and `loki.toon` for errors and publish hazards without resolving, building or writing anything. It reports every finding it can in one run, with the file and line it came from, and exits 1 when there is an error. Warnings alone exit 0. It needs no compiler.

```sh
loki lint
```

```text
package.tdm:6: error: unknown key 'foo' (package metadata: name, version, source, compiler, loki; install information lives in loki.toon)
package.tdm:1: warning: no source; loki publish will refuse (add source = "owner/repo")
lint: 1 error(s), 1 warning(s) in package.tdm and loki.toon
```

Clean:

```text
lint: package.tdm and loki.toon clean
```

Warnings only:

```text
package.tdm:1: warning: no source; loki publish will refuse (add source = "owner/repo")
lint: 0 error(s), 1 warning(s) in package.tdm and loki.toon
```

## package.tdm checks

| severity | check |
| --- | --- |
| error | unknown key, with its line number |
| error | missing `name` |
| warning | `name` cannot be a catalog name |
| error | `version` is not `X.Y.Z` |
| warning | `source` is missing; `loki publish` will refuse |
| warning | `source` is empty |
| error | `source` is not `owner/repo` |
| error | `compiler` is not `X.Y.Z` |
| error | `loki` names no file, or the named file does not exist |

Real lines:

```text
package.tdm:1: warning: no source; loki publish will refuse (add source = "owner/repo")
package.tdm:3: error: version must be X.Y.Z, got '1.0'
package.tdm:4: error: source must be a GitHub repository as "owner/repo", got 'octocat'
package.tdm:5: error: loki manifest 'loki.toon' is not a file in /home/you/demo
```

## loki.toon checks

| severity | check |
| --- | --- |
| error | `loki.toon` is missing or does not parse |
| error | `entry` is missing, or the file is not in the package |
| error | `catalog` is not an `http(s)` URL |
| error | duplicate `deps` entry, empty entry, dependency not installed, or resolved directory has no `package.tdm` |
| error | `require` has no name, duplicate name, missing version, or a version that is neither `X.Y.Z` nor `rolling` |
| error | target has no name, duplicate name, unknown kind, missing source file, missing root directory, or no sources and no roots |
| error | non-library target has no source |
| error | script has no name or no run command; duplicate script name |
| error | profile has no name, duplicate name, or `flags` is not an array of strings |
| error | empty `bin` or `links` entry; `links` name not bare; `links` with no `bin` |

Real lines:

```text
loki.toon: error: entry src/lib.tdm is not a file in /home/you/demo
loki.toon: error: catalog must be an http(s) URL, got 'file:///tmp/index.tdm'
loki.toon: error: target 'tests' source 'tests/one.tdm' is not a file in /home/you/demo
loki.toon: error: target 'lib' root 'src' is not a directory in /home/you/demo
loki.toon: error: link name 'a/b' must be a bare name
loki.toon: error: links name a binary that `bin` does not declare
```

## Use in CI

```sh
loki lint
loki fmt --check
```

`loki lint` allows warnings and exits 0 on a manifest that publishes poorly. `loki audit --strict` is the strict gate: it fails on any warning too. See [audit](audit.md).
