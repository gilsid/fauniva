import { defineEnvVars } from '@sveltejs/kit/env';

// Variabel lingkungan (hanya di server). Opsional: tanpa key, suara tetap diambil dari iNaturalist.
export const variables = defineEnvVars({
	XENO_CANTO_API_KEY: { schema: (value) => value || undefined }
});
