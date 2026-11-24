export function fmtTime(s: number): string {
	if (!Number.isFinite(s) || s < 0) return '0:00';
	const m = Math.floor(s / 60);
	return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}
/** "cc-by-nc" -> "CC BY-NC"; URL lisensi Xeno-canto -> "CC BY-NC-SA 4.0" */
export function licLabel(v: string | null | undefined): string | null {
	if (!v) return null;
	const m = v.match(/licenses\/([a-z-]+)\/([\d.]+)/i);
	if (m) return `CC ${m[1].toUpperCase()} ${m[2]}`;
	if (/publicdomain\/zero/i.test(v)) return 'CC0';
	return v.toUpperCase().replace(/^CC-/, 'CC ');
}
export const stripHtml = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").trim();
