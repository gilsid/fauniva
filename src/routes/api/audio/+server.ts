import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { UA } from '#lib/server/http.ts';

// Proxy kecil agar spektrogram bisa dihitung walau server sumber tidak mengirim header CORS.
const ALLOW = ['xeno-canto.org', 'static.inaturalist.org', 'inaturalist-open-data.s3.amazonaws.com', 'upload.wikimedia.org'];

export const GET: RequestHandler = async ({ url, fetch }) => {
	let target: URL;
	try { target = new URL(url.searchParams.get('url') ?? ''); } catch { error(400, 'url tidak valid'); }
	if (target.protocol !== 'https:' || !ALLOW.some((h) => target.hostname === h || target.hostname.endsWith(`.${h}`))) error(403, 'host tidak diizinkan');
	const r = await fetch(target, { headers: { 'user-agent': UA } }).catch(() => null);
	if (!r?.ok || !r.body) error(502, 'sumber audio tidak bisa dibuka');
	if (Number(r.headers.get('content-length') ?? 0) > 12_000_000) error(413, 'file terlalu besar');
	return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type') ?? 'audio/mpeg', 'cache-control': 'public, max-age=86400' } });
};
