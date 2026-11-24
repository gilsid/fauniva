<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>Halaman tidak tersedia · Fauniva</title></svelte:head>

<section>
	<h1>{page.status === 404 ? 'Halaman tidak ditemukan' : 'Ada yang salah'}</h1>
	<p>{page.error?.message ?? 'Coba muat ulang halaman.'}</p>
	<a class="back" href="/">Kembali ke daftar satwa</a>
</section>

<style>
	section { max-width: 520px; padding: 40px 0; }
	h1 { font-family: var(--font-display); font-size: clamp(32px, 5vw, 52px); margin: 0 0 12px; }
	p { color: var(--ink-2); }
	.back { display: inline-block; margin-top: 12px; min-height: 44px; padding: 10px 20px; border-radius: 999px; background: var(--ink); color: var(--panel-ink); text-decoration: none; }
</style>
