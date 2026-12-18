<script lang="ts">
	import { page } from '$app/state';
	import Logo from '#lib/components/Logo.svelte';

	const title = $derived(page.status === 404 ? 'Halaman tidak ditemukan' : 'Terjadi kendala saat memuat halaman');
	const message = $derived(
		page.status === 404
			? 'Tautan yang kamu buka tidak tersedia atau satwa yang dicari tidak ditemukan.'
			: 'Ada gangguan sementara saat menyiapkan data. Coba muat ulang beberapa saat lagi.'
	);
</script>

<svelte:head><title>{title} · Fauniva</title></svelte:head>

<section>
	<Logo size={56} eager />
	<p class="kicker">Galat {page.status}</p>
	<h1>{title}</h1>
	<p class="msg">{message}</p>
	<a class="btn btn-primary" href="/">Kembali ke daftar satwa</a>
</section>

<style>
	section { max-width: 520px; padding: var(--s-6) 0; display: grid; gap: var(--s-3); justify-items: start; }
	p { margin: 0; }
	h1 { margin: 0; font: 600 var(--t-xl)/1.08 var(--font-display); letter-spacing: -0.015em; }
	.msg { color: var(--ink-2); }
	.btn { margin-top: var(--s-2); }
</style>
