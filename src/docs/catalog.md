# Catalog

The catalog is two plain text files in `Unanimous-Inc/packages`: `index.tdm` and `claims.tdm`. There is no registry server. A publish is a pull request against that repository, and the pull request's CI (`scripts/verify.sh`) is the gate.

The default catalog URL is:

```text
https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm
```

A project names another catalog with `catalog` in `loki.toon`:

```yaml
catalog: "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"
```

## index.tdm

One line per published version:

```text
name version url sha256
```

```text
ansi   0.2.0  https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/ansi-0.2.0.tar.gz  2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431
crush  0.3.0  https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/crush-0.3.0.tar.gz  1f32a68a2cb4868bf330b55f89c4967f35e2f02966019b68aef684fddc42727a
```

- `#` starts a comment line. Blank lines are ignored.
- A line must have exactly four whitespace-separated fields or the catalog fails to parse:

```text
loki: catalog: https://.../index.tdm:12: expected `name version url sha256`, got `<line>`
loki: catalog: https://.../index.tdm:12: ansi 0.2.0 has no sha256 digest (got `<value>`)
```

- `sha256` is 64 hex digits: the digest of the tarball the url points at.
- A tarball holds `package.tdm`, `loki.toon`, `src/` and `tests/` at its top level. Older tarballs predate `loki.toon`.
- Exact versions only. A pinned requirement asks for one version; a rolling requirement takes the highest published version.
- A fetch that cannot reach the catalog fails with `catalog: could not fetch <url>` or `catalog: <url> answered HTTP <status>, not 200`.

At this writing `index.tdm` lists 19 packages and 26 versions:

| package | latest | owner | versions |
| --- | --- | --- | --- |
| ansi | 0.2.0 | `Unanimous-Inc/packages` | 0.2.0, 0.1.0 |
| semver | 0.3.0 | `Unanimous-Inc/packages` | 0.3.0, 0.2.0, 0.1.0 |
| args | 0.2.0 | `Unanimous-Inc/packages` | 0.2.0, 0.1.0 |
| crush | 0.3.0 | `Unanimous-Inc/crush` | 0.3.0, 0.2.0, 0.1.0 |
| toml | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| datetime | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| csv | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| uuid | 0.2.0 | `Unanimous-Inc/packages` | 0.2.0, 0.1.0 |
| yaml | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| redis-tandem | 0.1.0 | `Unanimous-Inc/redis-tandem` | 0.1.0 |
| diff | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| ip | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| markdown | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| tar | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| ini | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| logging | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| xml | 0.1.0 | `Unanimous-Inc/packages` | 0.1.0 |
| spoke | 0.1.0 | `Unanimous-Inc/spoke` | 0.1.0 |
| hel | 0.1.0 | `Unanimous-Inc/hel` | 0.1.0 |

`docs/catalog.md` in the packages repository is generated from `index.tdm` and `claims.tdm` by `scripts/catalog-page.sh`.

## claims.tdm

The name ledger. One line per package name:

```text
name owner/repo
```

```text
crush   Unanimous-Inc/crush
spoke   Unanimous-Inc/spoke
hel     Unanimous-Inc/hel
```

The claim names the GitHub repository that owns the name. The publisher names the same repository in `package.tdm`:

```toml
source = "Unanimous-Inc/crush"
```

`loki search` shows the claim. `loki info` shows `claim <owner/repo>`, or `(unclaimed)` when there is no ledger or no line. `loki publish` refuses a name whose claim belongs to another repository. Moving a name is an explicit transfer pull request that changes its line and carries `/transfer approve` from the current owner.

## publish

`loki publish <version>` turns a package into a pull request against the catalog:

```sh
loki publish 0.2.0 --dry-run
```

```text
     tarball  /tmp/loki-publish-<id>/demo-0.2.0.tar.gz
     sha256   <hash>
     index    demo 0.2.0 https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/demo-0.2.0.tar.gz <hash>
     claim    demo octocat/demo
     dry run: nothing was sent; the tarball is at /tmp/loki-publish-<id>/demo-0.2.0.tar.gz
```

```sh
loki publish 0.2.0
```

```text
     Published demo 0.2.0 (demo-0.2.0.tar.gz, sha256 <hash>)
Opened Unanimous-Inc/packages pull request: https://github.com/Unanimous-Inc/packages/pull/<n>
```

What it does:

1. Tars `package.tdm`, `loki.toon`, `src/` and `tests/` at the top level.
2. Checks the archive with the same rule install uses: no absolute path, no `..`, no symlink, no hard link, no special entry, and top-level `package.tdm` and `loki.toon` present.
3. Computes the sha256.
4. Using `gh` (signed in with `gh auth login`), forks `Unanimous-Inc/packages` if needed, syncs the fork, and commits `dist/<name>-<version>.tar.gz`, one `index.tdm` line, and (for a new name) one `claims.tdm` line to a `publish/<name>-<version>` branch of the fork.
5. Opens the pull request with the hash and `source` filled in.

Refusals:

- A version already in the index.
- A version that disagrees with the `version` in `package.tdm`:

```text
loki: loki publish: version 0.2.0 does not match package.tdm's version 0.1.0
```

- A manifest without `source`:

```text
loki: package.tdm: demo declares no source; add source = "owner/repo" naming the GitHub repository that owns the name
```

- A name claimed by a different repository.
- `gh` not signed in:

```text
loki: loki publish needs the GitHub CLI signed in: run `gh auth login` (the device flow), then publish again
```

- `--offline` without `--dry-run`:

```text
loki: loki publish: --offline cannot open a pull request
```

`--repo owner/name` names another catalog repository. `--dry-run` stops after the hash and prints the lines.

## verify.sh

`Unanimous-Inc/packages/scripts/verify.sh` is the catalog gate. Run it locally:

```sh
cd packages
sh scripts/verify.sh
```

Without `BASE_SHA`, `HEAD_SHA`, `AUTHOR` and `PR_NUMBER`, it runs the static catalog checks. It can run against a throwaway catalog and a stub `gh` through the repository's test cases.

It checks:

- `index.tdm` and `claims.tdm` exist and every non-comment line has the right field count.
- No duplicate `name version` in the index; no duplicate name in claims; names are lowercase letters, digits, `.`, `_` or `-`; claims are `owner/repo`.
- Every index entry has a tarball in `dist/` whose bytes hash to the sha256 on its line.
- The url is `https` and is either `https://raw.githubusercontent.com/<repo>/main/dist/<name>-<version>.tar.gz` or `https://github.com/<repo>/releases/download/<name>-<version>/<name>-<version>.tar.gz`.
- Every tarball is a readable gzip archive with top-level `package.tdm` and `loki.toon`, holds only `package.tdm`, `loki.toon`, `src/` and `tests/`, has no path escaping the package or links or special files, and its `package.tdm` names the package, version and claim.
- Every `packages/<name>/` folder holds only `package.tdm` and `loki.toon` (no source, tests, README or scripts), and those agree with the latest published tarball.
- Every `require` row in every `loki.toon` names a claimed package at an exact published version or `rolling`.
- Every `bin` path stays inside the package; every `links` name is bare and needs a `bin`; `loki` in `package.tdm` is `loki.toon` when present.
- For a pull request, `AUTHOR` is the repository owner, an organization member, or a collaborator with write, maintain or admin permission on the claimed `source` repository. `CATALOG_TOKEN`, `GH_TOKEN` or `GITHUB_TOKEN` provides the API token.

The workflow also runs `scripts/catalog-page.sh --check`, the verifier test cases, and `scripts/install-check.sh` (which serves the catalog locally, requires packages in `scripts/install-check-names.txt`, and runs `loki install` and `loki build`). `docs/publishing.md` in the packages repository is the full rule.
