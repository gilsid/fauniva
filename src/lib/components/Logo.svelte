<script lang="ts">
	let {
		size = 40,
		alt = '',
		eager = false,
		class: className = ''
	}: {
		size?: number;
		alt?: string;
		eager?: boolean;
		class?: string;
	} = $props();

	// Rasio asli viewBox logo.svg adalah 128 × 110 agar proporsi selalu presisi dan bebas CLS.
	const height = $derived(size);
	const width = $derived(Math.round((size * 128) / 110));
</script>

<img
	src="/logo.svg"
	{alt}
	{width}
	{height}
	class="logo-mark {className}"
	aria-hidden={alt === '' ? 'true' : undefined}
	loading={eager ? 'eager' : 'lazy'}
	decoding="async"
/>

<style>
	.logo-mark {
		display: block;
		flex: none;
		user-select: none;
	}
</style>
