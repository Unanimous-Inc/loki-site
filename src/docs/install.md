# Install

loki ships as one binary in the rolling `latest` release, for Linux x86-64 and macOS on Apple silicon and Intel.

loki also checks the latest release on every command. A binary whose build differs from `build.txt` in the latest release refuses every command except `loki update`.

## One-line installer

```sh
curl -fsSL https://loki.artificialx.dev/install.sh | sh
```

The script reads `uname`, downloads the archive for this machine, and checks it against the release's own `SHA256SUMS` before unpacking; a mismatch is refused. It installs into `/usr/local` when that is writable and into `~/.local` otherwise, with the binary in `lib/loki/loki` and a launcher in `bin/loki`. Options:

```sh
sh install.sh --version 0.1.0       # require the rolling release to be this version
sh install.sh --prefix "$HOME/opt"  # install under another prefix
sh install.sh --dry-run             # print what would be installed, write nothing
```

The same script is the release asset `install.sh` and the site's `/install.sh`. On macOS, `install-macos.command` downloads and runs it when double-clicked.

## Release tarball

Download the tarball, check it, and put `loki` on PATH:

```sh
curl -fsSLO https://github.com/Unanimous-Inc/loki/releases/latest/download/loki-0.1.0-linux-x86_64.tar.gz
curl -fsSLO https://github.com/Unanimous-Inc/loki/releases/latest/download/SHA256SUMS
sha256sum --check --strict SHA256SUMS
tar -xzf loki-0.1.0-linux-x86_64.tar.gz
install -m 755 loki ~/.local/bin/loki
```

The release assets are:

- `loki-0.1.0-linux-x86_64.tar.gz`, `loki-0.1.0-macos-arm64.tar.gz`, `loki-0.1.0-macos-x86_64.tar.gz`: the binary for each machine
- `SHA256SUMS`: the checksums for all three archives
- `VERSION`: the version the archives carry
- `build.txt`: the commit the release was built from
- `install.sh` and `install-macos.command`: the installer and its macOS wrapper

## Confirm

```sh
loki --version
```

```text
loki 0.1.0 (build 814fcde1ed6563eee7b84ebe101da831b793ed79) (tandem 4.13.0) supports tandem >= 4.12.0
```

`loki --version` prints the loki version, the build stamp, the Tandem runtime built into loki, and the floor for the Tandem compiler that build commands need.

## Tandem

Build, check, run, test and bench need a supported Tandem on `PATH` or selected through loki:

```sh
loki tandem install latest
loki tandem list
loki tandem default <version>
```

`loki tandem install latest` installs the newest release into `~/.loki/tandem/<version>/`. `loki tandem default <version>` makes that version the default. The floor is 4.12.0. `loki tandem list` shows what is installed and which version is selected. The commands that never run the compiler (clean, install, publish, list, verify, script, add, remove) answer before the toolchain is resolved.

See [tandem](tandem.md).

## Update

```sh
loki update
```

`loki update` downloads `loki-<version>-<target>.tar.gz` and `SHA256SUMS` from the latest release, checks the checksum, refuses a symlink, hardlink or device node in the archive, unpacks beside the running binary, smoke tests `--version`, and renames the new binary over the old one.

There is no version argument:

```text
loki: loki is rolling: there is no version to pin; `loki update` always installs the latest release
```

`upgrade` is the same command.

## Build from source

loki is written in Tandem. The release workflow builds Tandem from main, then runs:

```sh
git clone https://github.com/Unanimous-Inc/loki
cd loki
make TANDEM=/path/to/tandem/bin/tandem
./bin/loki --version
```

`make` stamps the commit into `src/stamp.tdm` and builds `bin/loki`. `make test` runs the unit cases and the CLI cases.

## Environment

| Variable | Effect |
| --- | --- |
| `LOKI_HOME` | loki's home; default `~/.loki`. Holds `store/` and `tandem/` |
| `LOKI_STORE` | overrides the shared store path |
| `LOKI_PREFIX` | prefix for `--global` installs and the `lib/` and `bin/` lookup; default `~/.loki` |
| `TANDEM` | path to the Tandem binary; overrides project and default selection |
| `LOKI_UPDATE_SITE` | mirror or local fixture for the rolling release check and update |
| `LOKI_TANDEM_SITE`, `LOKI_TANDEM_API` | mirrors for `loki tandem install` |
| `LOKI_MAX_DOWNLOAD` | lowers the 64 MiB download cap; a testing knob |
