export const PULAU = ['Sumatra', 'Jawa', 'Kalimantan', 'Sulawesi', 'Papua', 'Bali dan Nusa Tenggara'] as const;
export type Pulau = (typeof PULAU)[number];
export interface Species { slug: string; nama: string; latin: string; pulau: Pulau[]; tipe: 'Burung' | 'Mamalia' }

/** Daftar kurasi. Tambah satwa baru cukup dengan menambah satu baris di sini. */
export const SPECIES: Species[] = [
	{ slug: 'elang-jawa', nama: 'Elang Jawa', latin: 'Nisaetus bartelsi', pulau: ['Jawa'], tipe: 'Burung' },
	{ slug: 'owa-jawa', nama: 'Owa Jawa', latin: 'Hylobates moloch', pulau: ['Jawa'], tipe: 'Mamalia' },
	{ slug: 'jalak-bali', nama: 'Jalak Bali', latin: 'Leucopsar rothschildi', pulau: ['Bali dan Nusa Tenggara'], tipe: 'Burung' },
	{ slug: 'rangkong-badak', nama: 'Rangkong Badak', latin: 'Buceros rhinoceros', pulau: ['Sumatra', 'Kalimantan'], tipe: 'Burung' },
	{ slug: 'cenderawasih-kecil', nama: 'Cenderawasih Kecil', latin: 'Paradisaea minor', pulau: ['Papua'], tipe: 'Burung' },
	{ slug: 'kakatua-jambul-kuning', nama: 'Kakatua Jambul Kuning', latin: 'Cacatua sulphurea', pulau: ['Sulawesi', 'Bali dan Nusa Tenggara'], tipe: 'Burung' },
	{ slug: 'kutilang', nama: 'Kutilang', latin: 'Pycnonotus aurigaster', pulau: ['Jawa', 'Bali dan Nusa Tenggara'], tipe: 'Burung' },
	{ slug: 'merak-hijau', nama: 'Merak Hijau', latin: 'Pavo muticus', pulau: ['Jawa'], tipe: 'Burung' },
	{ slug: 'maleo', nama: 'Maleo', latin: 'Macrocephalon maleo', pulau: ['Sulawesi'], tipe: 'Burung' },
	{ slug: 'orangutan-kalimantan', nama: 'Orangutan Kalimantan', latin: 'Pongo pygmaeus', pulau: ['Kalimantan'], tipe: 'Mamalia' },
	{ slug: 'siamang', nama: 'Siamang', latin: 'Symphalangus syndactylus', pulau: ['Sumatra'], tipe: 'Mamalia' },
	{ slug: 'kasuari-gelambir', nama: 'Kasuari Gelambir', latin: 'Casuarius casuarius', pulau: ['Papua'], tipe: 'Burung' }
];
export const bySlug = (s: string | null | undefined) => SPECIES.find((x) => x.slug === s) ?? null;
