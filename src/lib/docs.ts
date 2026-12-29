const raw = import.meta.glob('../docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

export type NavItem = { slug: string; title: string };

export const nav: NavItem[] = [
  { slug: '', title: 'overview' },
  { slug: 'install', title: 'install' },
  { slug: 'quick-start', title: 'quick start' },
  { slug: 'package-tdm', title: 'package.tdm' },
  { slug: 'loki-toon', title: 'loki.toon' },
  { slug: 'loki-lock', title: 'loki.lock' },
  { slug: 'commands', title: 'command reference' },
  { slug: 'catalog', title: 'catalog' },
  { slug: 'store', title: 'store' },
  { slug: 'audit', title: 'audit' },
  { slug: 'lint', title: 'lint' },
  { slug: 'fmt', title: 'fmt' },
  { slug: 'doctor', title: 'doctor' },
  { slug: 'tandem', title: 'tandem' },
  { slug: 'troubleshooting', title: 'troubleshooting' }
];

export type Doc = { slug: string; title: string; html: string; raw: string };

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/`/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

function rewriteHref(href: string): string {
  if (/^(https?:|\/|#|mailto:)/.test(href)) return href;
  const m = href.match(/^([^/#?]+)\.md(#[^?]*)?$/);
  if (!m) return href;
  const base = m[1];
  const frag = m[2] ?? '';
  if (base === 'README' || base === '../README') return '/docs' + frag;
  return '/docs/' + base + frag;
}

function inline(text: string, rewriteLinks: boolean): string {
  let out = escapeHtml(text);
  const codes: string[] = [];
  out = out.replace(/`([^`]+)`/g, (_m, code: string) => {
    codes.push('<code>' + code + '</code>');
    return '\u0000' + String(codes.length - 1) + '\u0000';
  });
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
    const h = rewriteLinks ? rewriteHref(href) : href;
    const ext = /^https?:\/\//.test(h);
    return '<a href="' + h + '"' + (ext ? ' rel="noopener"' : '') + '>' + label + '</a>';
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codes[Number(i)]);
  return out;
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}

function renderTable(lines: string[], rewriteLinks: boolean): string {
  const head = splitRow(lines[0]);
  const rows = lines.slice(2).map(splitRow);
  const th = head.map((c) => '<th>' + inline(c, rewriteLinks) + '</th>').join('');
  const body = rows
    .map((r) => '<tr>' + r.map((c) => '<td>' + inline(c, rewriteLinks) + '</td>').join('') + '</tr>')
    .join('');
  return (
    '<div class="doc-table"><table><thead><tr>' +
    th +
    '</tr></thead><tbody>' +
    body +
    '</tbody></table></div>'
  );
}

export function renderMarkdown(md: string, rewriteLinks = true): { html: string; title: string } {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  const ids = new Map<string, number>();
  let title = '';
  let i = 0;

  const headingId = (text: string): string => {
    const base = slugify(text.replace(/`/g, ''));
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n === 0 ? base : base + '-' + String(n);
  };

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line)) {
      i++;
      const buf: string[] = [];
      while (i < lines.length && !/^```/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      i++;
      out.push(
        '<div class="doc-code"><button class="doc-copy" type="button" data-copy aria-label="Copy code">copy</button><pre><code>' +
          escapeHtml(buf.join('\n')) +
          '</code></pre></div>'
      );
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const rawText = h[2].trim();
      const id = headingId(rawText);
      const rendered = inline(rawText, rewriteLinks);
      const anchor = '<a class="doc-anchor" href="#' + id + '" aria-label="Link to this section">#</a>';
      if (level === 1) {
        if (!title) title = rawText.replace(/`/g, '');
        out.push('<h1 id="' + id + '">' + rendered + anchor + '</h1>');
      } else {
        out.push('<h' + String(level) + ' id="' + id + '">' + rendered + anchor + '</h' + String(level) + '>');
      }
      i++;
      continue;
    }

    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])
    ) {
      const tableLines = [line, lines[i + 1]];
      i += 2;
      while (i < lines.length && lines[i].includes('|') && lines[i].trim().length > 0) {
        tableLines.push(lines[i]);
        i++;
      }
      out.push(renderTable(tableLines, rewriteLinks));
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        if (/^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        } else if (items.length > 0) {
          items[items.length - 1] += ' ' + lines[i].trim();
        }
        i++;
      }
      out.push(
        '<ul>' +
          items.map((it) => '<li>' + inline(it, rewriteLinks) + '</li>').join('') +
          '</ul>'
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && (/^\s*\d+\.\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        if (/^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        } else if (items.length > 0) {
          items[items.length - 1] += ' ' + lines[i].trim();
        }
        i++;
      }
      out.push(
        '<ol>' +
          items.map((it) => '<li>' + inline(it, rewriteLinks) + '</li>').join('') +
          '</ol>'
      );
      continue;
    }

    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      out.push('<blockquote><p>' + inline(buf.join(' '), rewriteLinks) + '</p></blockquote>');
      continue;
    }

    if (/^\s*---+\s*$/.test(line)) {
      out.push('<hr />');
      i++;
      continue;
    }

    if (line.trim().length === 0) {
      i++;
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim().length > 0 &&
      !/^```/.test(lines[i]) &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1]))
    ) {
      para.push(lines[i].trim());
      i++;
    }
    out.push('<p>' + inline(para.join(' '), rewriteLinks) + '</p>');
  }

  return { html: out.join('\n'), title };
}

function fileToSlug(key: string): string {
  const base = key.split('/').pop() ?? '';
  const name = base.replace(/\.md$/, '');
  return name === 'README' ? '' : name;
}

const docMap = new Map<string, string>();
for (const [key, text] of Object.entries(raw)) {
  docMap.set(fileToSlug(key), text);
}

export const docSlugs: string[] = nav.map((n) => n.slug).filter((s) => docMap.has(s));

export function getDoc(slug: string): Doc | null {
  const text = docMap.get(slug);
  if (text === undefined) return null;
  const rendered = renderMarkdown(text, true);
  const navItem = nav.find((n) => n.slug === slug);
  return {
    slug,
    title: rendered.title || navItem?.title || 'loki docs',
    html: rendered.html,
    raw: text
  };
}
