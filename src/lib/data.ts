export type Pkg = {
  name: string;
  latest: string;
  versions: string[];
  owner: string;
  line: string;
};

export const packages: Pkg[] = [
  { name: 'ansi', latest: '0.2.0', versions: ['0.2.0', '0.1.0'], owner: 'Unanimous-Inc/packages', line: 'SGR styling for a terminal. Bold, the usual eight colours, 256 colour, and strip.' },
  { name: 'semver', latest: '0.3.0', versions: ['0.3.0', '0.2.0', '0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse and order X.Y.Z versions, resolve ranges: ^, ~, x-ranges, hyphen, ||.' },
  { name: 'args', latest: '0.2.0', versions: ['0.2.0', '0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse command line arguments against a declared option list.' },
  { name: 'crush', latest: '0.3.0', versions: ['0.3.0', '0.2.0', '0.1.0'], owner: 'Unanimous-Inc/crush', line: 'A lossless compressor: LZ, BWT, dedupe across files, deflate recompression.' },
  { name: 'toml', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse TOML documents into plain objects.' },
  { name: 'datetime', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Civil date and time arithmetic in UTC.' },
  { name: 'csv', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse and write RFC 4180 CSV text.' },
  { name: 'uuid', latest: '0.2.0', versions: ['0.2.0', '0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Generate and inspect RFC 9562 UUIDs.' },
  { name: 'yaml', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse YAML 1.2 documents into plain objects and arrays.' },
  { name: 'redis-tandem', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/redis-tandem', line: 'A Redis client speaking RESP over a socket.' },
  { name: 'diff', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Unified diffs and patches.' },
  { name: 'ip', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'IPv4 and IPv6 addresses and CIDR ranges.' },
  { name: 'markdown', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Render a CommonMark subset to HTML, all text escaped.' },
  { name: 'tar', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Read and write tar archives: ustar and pax.' },
  { name: 'ini', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse and write INI configuration files.' },
  { name: 'logging', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Leveled structured logging with fields, a child logger, text and JSON sinks.' },
  { name: 'xml', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/packages', line: 'Parse and write XML documents.' },
  { name: 'spoke', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/spoke', line: 'grep and the core unix utilities rewritten in Tandem, one binary, 18 links.' },
  { name: 'hel', latest: '0.1.0', versions: ['0.1.0'], owner: 'Unanimous-Inc/hel', line: 'A confined sandbox for JavaScript: lexer, parser, compiler, VM and heap.' }
];

export const catalogUrl = 'https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm';
export const installLine = 'curl -fsSL https://loki.artificialx.dev/install.sh | sh';
export const installShort = 'install.sh';
export const repoUrl = 'https://github.com/Unanimous-Inc/loki';
export const catalogRepo = 'https://github.com/Unanimous-Inc/packages';
export const tandemRepo = 'https://github.com/Unanimous-Inc/tandem';
export const crushRepo = 'https://github.com/Unanimous-Inc/crush';

export type Beat = {
  key: string;
  title: string;
  body: string;
  commands: string[];
};

export const beats: Beat[] = [
  {
    key: 'manifest',
    title: 'manifest',
    body: 'A package is two files. package.tdm holds the name, the version and the source. loki.toon holds what loki reads: entry, deps, require, targets, scripts.',
    commands: ['loki add crush', 'loki lint', 'loki fmt']
  },
  {
    key: 'lock',
    title: 'lock',
    body: 'loki install fetches each locked requirement, checks the catalog sha256 before anything is unpacked, and writes loki.lock. loki list and loki verify read both files as they are. Nothing is resolved, fetched or written.',
    commands: ['loki install', 'loki list', 'loki verify']
  },
  {
    key: 'install',
    title: 'install',
    body: 'One content addressed store shared by every project. A project keeps a manifest, a lock and a two line shim per package in .loki/lib. No vendor directory. No copied sources.',
    commands: ['loki install --locked', 'loki install --offline', 'loki why crush']
  }
];

export const lockLines = [
  'lockfile = 1',
  'catalog = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"',
  '',
  'package "crush" {',
  '  version = "0.3.0"',
  '  url     = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/crush-0.3.0.tar.gz"',
  '  sha256  = "1f32a68a2cb4868bf330b55f89c4967f35e2f02966019b68aef684fddc42727a"',
  '  require = []',
  '}'
];

export const checksums = [
  'f18643cd938de300e0449b5380d988a19ca8e2cea00a5b5320b1fcecff5cac6b',
  '2e27efd5a0c0fd5ee02ae93e7569ff44afad93647423b0d1c62d6c48d8ece431',
  '69cac43df72ae21e5677bf7b4f17ae9db45e48e1652ad761b741a5be5b96049a',
  '21dab64298e6a279214bc1e9b23993fd2c788f2ebe7464d02626cb044e3d1b74',
  '3fc1135f80531232d275667de45d68a4fea3b7ad15bad829f8cbe6dd3f3d65a2',
  '7f8d02ca1aedc950700db84eab2dbdb339648b998b535f9b2a7f55bef2af27af',
  'd4ee6cd1e06636a4a03cbcfea8f28372086168afcde74881e165703d8563ca80',
  '1a3ab31357163fce639ded05516ffd3635d82d13905ecce733de7b726e3e8407',
  '58953e576214c66fc89b675707e8c1c03d7d6e6223f8672a454ef19fd9d50e0d',
  '1f32a68a2cb4868bf330b55f89c4967f35e2f02966019b68aef684fddc42727a',
  '2fea53338008691a7d6bd03c22e261c09b6b5d7babc214f23f4a2f4441a50ec7',
  'cd2ba649de8174c9a7820c7aa34f0c65e2a7f67c55841a7d644d98fb5da3e5a3',
  '33c91edf2605fa3aee1037bc6f3f15f9f37a7332c16e8894cce050c5c155c35c',
  '04e39d0e9d5a4a5417d1f584078b37c9788134c67870cf07d4cce0f946653232',
  '776f372123b7e505f1a0e022bf74d8181dca98d3768155c08725d3d386078419',
  '18962fa4fcccf0b6d36a1659ed537d1e1e39b302900cc323ded232569ba556cf',
  '0088b59d548b6d00eefcf478fb2865eaeb9ef7e6daeb0913bd669ace11828204',
  '0b0f42553ce44ada20b01ecb44b68c2b2b41758f627979b051ee8ec756e2b675',
  'c3751776e851cf971aa972295c004f7db57c22fbbd7d74dba6b1db466bb68c31',
  '55c5062d90f4b16c3b77bd9a345c689e3cf98dcdf2e596f49fabb73d6221a910',
  '0e7e0f6feccc219218c83e091cc1049881db7a41385bc2c773278dc762cf1806',
  '0e2f44b0d86b583c77ad639cc2da7d618ea592c0f1a4ce85547a54d6cb61fce5',
  'a7ff0fe25396494791c254f0ece49840804ace527043a55b992702bb8c4b8308',
  '38c078d6158e3aac965b16a3f2f7036c0499f7808bba6257f0770e65107bb39c',
  'a220bc5fe973b5277d9dc1570d443860eb7fc1fcddc52fc815e9e61f201d1e3e',
  '3bb3ebdcc3ad56ad610801b32bfe3105b374b9f9a25c6a2846bd70975626bb27'
];

export type Session = {
  prompt: string;
  out: string[];
  cmd: string;
};

export type Run = {
  cwd: string;
  session: Session[];
};

export const runs: Run[] = [
  {
    cwd: 'demo',
    session: [
      { cmd: 'loki init demo', prompt: '', out: ['     created demo in /home/you/demo', '     next: cd /home/you/demo && loki build'] },
      { cmd: 'loki lint', prompt: 'demo', out: ['lint: package.tdm and loki.toon clean'] }
    ]
  },
  {
    cwd: 'demo',
    session: [
      { cmd: 'loki add crush', prompt: 'demo', out: ['     Added crush 0.3.0 from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm'] },
      { cmd: 'loki install', prompt: 'demo', out: ['     Wrote loki.lock: 0 path dependency(ies), 1 locked package(s)'] },
      { cmd: 'loki remove crush', prompt: 'demo', out: ['     Removed crush'] }
    ]
  },
  {
    cwd: 'demo',
    session: [
      { cmd: 'loki search sem', prompt: 'demo', out: ['semver 0.3.0 Unanimous-Inc/packages'] },
      { cmd: 'loki fmt', prompt: 'demo', out: ['     formatted loki.toon'] }
    ]
  },
  {
    cwd: 'app',
    session: [
      { cmd: 'loki tree', prompt: 'app', out: ['app', '  liba 0.1.0  direct', '    base 0.1.0  transitive', '  geometry  path ../geometry'] },
      { cmd: 'loki outdated', prompt: 'app', out: ['hello 0.1.0 0.3.0 direct (pinned)', 'outdated: 1 package(s) outdated'] }
    ]
  },
  {
    cwd: 'demo',
    session: [
      { cmd: 'loki install --offline', prompt: 'demo', out: ['     Installed 2 locked package(s) from loki.lock (offline)'] },
      { cmd: 'loki refresh', prompt: 'demo', out: ['     Updated loki.lock: 0 path dependency(ies), 2 locked package(s)'] }
    ]
  },
  {
    cwd: 'demo',
    session: [
      { cmd: 'loki info crush', prompt: 'demo', out: ['name    crush', 'claim   Unanimous-Inc/crush', 'latest  0.3.0', 'versions:', '   0.1.0  https://github.com/Unanimous-Inc/packages/releases/download/crush-0.1.0/crush-0.1.0.tar.gz', '   0.2.0  https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/crush-0.2.0.tar.gz', ' * 0.3.0  https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/crush-0.3.0.tar.gz'] }
    ]
  }
];
