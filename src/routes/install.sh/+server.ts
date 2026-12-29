// The site serves the loki repository's own install.sh, byte for byte.
// There is no second copy here: the file in Unanimous-Inc/loki is the one
// installer, attached to every release and served at this path.
const source = 'https://raw.githubusercontent.com/Unanimous-Inc/loki/main/install.sh';

export const prerender = false;

export const GET = async ({ setHeaders }: { setHeaders: (headers: Record<string, string>) => void }) => {
  let res: Response;
  try {
    res = await fetch(source, { headers: { 'cache-control': 'no-cache' } });
  } catch {
    return new Response('cannot reach the loki installer\n', { status: 502 });
  }
  if (!res.ok) {
    return new Response('cannot reach the loki installer\n', { status: 502 });
  }
  const bytes = await res.arrayBuffer();
  setHeaders({
    'content-type': 'text/x-shellscript; charset=utf-8',
    'cache-control': 'public, max-age=300'
  });
  return new Response(bytes);
};
