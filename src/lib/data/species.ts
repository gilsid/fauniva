export const PULAU = [
	"Sumatra",
	"Jawa",
	"Kalimantan",
	"Sulawesi",
	"Bali dan Nusa Tenggara",
	"Maluku",
	"Papua"
] as const;
export type Pulau = (typeof PULAU)[number];
export interface Species {
	slug: string;
	nama: string;
	latin: string;
	pulau: Pulau[];
	tipe: "Burung" | "Mamalia";
}

/** Daftar kurasi 74 satwa Indonesia. Tambah satwa baru cukup menambah satu baris di sini. */
export const SPECIES: Species[] = [
	{ slug: "elang-jawa", nama: "Elang Jawa", latin: "Nisaetus bartelsi", pulau: ["Jawa"], tipe: "Burung" },
	{ slug: "owa-jawa", nama: "Owa Jawa", latin: "Hylobates moloch", pulau: ["Jawa"], tipe: "Mamalia" },
	{ slug: "jalak-bali", nama: "Jalak Bali", latin: "Leucopsar rothschildi", pulau: ["Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "rangkong-badak", nama: "Rangkong Badak", latin: "Buceros rhinoceros", pulau: ["Sumatra", "Kalimantan"], tipe: "Burung" },
	{ slug: "cenderawasih-kecil", nama: "Cenderawasih Kecil", latin: "Paradisaea minor", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "kakatua-jambul-kuning", nama: "Kakatua Jambul Kuning", latin: "Cacatua sulphurea", pulau: ["Sulawesi", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "kutilang", nama: "Kutilang", latin: "Pycnonotus aurigaster", pulau: ["Jawa", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "merak-hijau", nama: "Merak Hijau", latin: "Pavo muticus", pulau: ["Jawa"], tipe: "Burung" },
	{ slug: "maleo", nama: "Maleo", latin: "Macrocephalon maleo", pulau: ["Sulawesi"], tipe: "Burung" },
	{ slug: "orangutan-kalimantan", nama: "Orangutan Kalimantan", latin: "Pongo pygmaeus", pulau: ["Kalimantan"], tipe: "Mamalia" },
	{ slug: "siamang", nama: "Siamang", latin: "Symphalangus syndactylus", pulau: ["Sumatra"], tipe: "Mamalia" },
	{ slug: "kasuari-gelambir", nama: "Kasuari Gelambir", latin: "Casuarius casuarius", pulau: ["Papua", "Maluku"], tipe: "Burung" },
	{ slug: "orangutan-sumatra", nama: "Orangutan Sumatra", latin: "Pongo abelii", pulau: ["Sumatra"], tipe: "Mamalia" },
	{ slug: "bekantan", nama: "Bekantan", latin: "Nasalis larvatus", pulau: ["Kalimantan"], tipe: "Mamalia" },
	{ slug: "owa-kalimantan", nama: "Owa Kalimantan", latin: "Hylobates muelleri", pulau: ["Kalimantan"], tipe: "Mamalia" },
	{ slug: "ungko", nama: "Ungko", latin: "Hylobates agilis", pulau: ["Sumatra", "Kalimantan"], tipe: "Mamalia" },
	{ slug: "lutung-jawa", nama: "Lutung Jawa", latin: "Trachypithecus auratus", pulau: ["Jawa", "Bali dan Nusa Tenggara"], tipe: "Mamalia" },
	{ slug: "monyet-ekor-panjang", nama: "Monyet Ekor Panjang", latin: "Macaca fascicularis", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Mamalia" },
	{ slug: "yaki", nama: "Yaki", latin: "Macaca nigra", pulau: ["Sulawesi"], tipe: "Mamalia" },
	{ slug: "tarsius-spektrum", nama: "Tarsius Spektrum", latin: "Tarsius tarsier", pulau: ["Sulawesi"], tipe: "Mamalia" },
	{ slug: "kijang", nama: "Kijang", latin: "Muntiacus muntjak", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Mamalia" },
	{ slug: "rusa-timor", nama: "Rusa Timor", latin: "Rusa timorensis", pulau: ["Jawa", "Bali dan Nusa Tenggara", "Sulawesi", "Maluku", "Papua"], tipe: "Mamalia" },
	{ slug: "beruang-madu", nama: "Beruang Madu", latin: "Helarctos malayanus", pulau: ["Sumatra", "Kalimantan"], tipe: "Mamalia" },
	{ slug: "tapir-asia", nama: "Tapir Asia", latin: "Tapirus indicus", pulau: ["Sumatra"], tipe: "Mamalia" },
	{ slug: "harimau-sumatra", nama: "Harimau Sumatra", latin: "Panthera tigris", pulau: ["Sumatra"], tipe: "Mamalia" },
	{ slug: "gajah-sumatra", nama: "Gajah Sumatra", latin: "Elephas maximus", pulau: ["Sumatra", "Kalimantan"], tipe: "Mamalia" },
	{ slug: "anoa-dataran-rendah", nama: "Anoa Dataran Rendah", latin: "Bubalus depressicornis", pulau: ["Sulawesi"], tipe: "Mamalia" },
	{ slug: "babirusa-sulawesi", nama: "Babirusa Sulawesi", latin: "Babyrousa celebensis", pulau: ["Sulawesi"], tipe: "Mamalia" },
	{ slug: "kuskus-beruang", nama: "Kuskus Beruang Sulawesi", latin: "Ailurops ursinus", pulau: ["Sulawesi"], tipe: "Mamalia" },
	{ slug: "bajing-kelapa", nama: "Bajing Kelapa", latin: "Callosciurus notatus", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Mamalia" },
	{ slug: "rangkong-gading", nama: "Rangkong Gading", latin: "Rhinoplax vigil", pulau: ["Sumatra", "Kalimantan"], tipe: "Burung" },
	{ slug: "julang-emas", nama: "Julang Emas", latin: "Rhyticeros undulatus", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "kuau-raja", nama: "Kuau Raja", latin: "Argusianus argus", pulau: ["Sumatra", "Kalimantan"], tipe: "Burung" },
	{ slug: "murai-batu", nama: "Murai Batu", latin: "Copsychus malabaricus", pulau: ["Sumatra", "Jawa", "Kalimantan"], tipe: "Burung" },
	{ slug: "kucica-kampung", nama: "Kucica Kampung", latin: "Copsychus saularis", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "cucak-rowo", nama: "Cucak Rowo", latin: "Pycnonotus zeylanicus", pulau: ["Sumatra", "Jawa", "Kalimantan"], tipe: "Burung" },
	{ slug: "tiong-emas", nama: "Tiong Emas", latin: "Gracula religiosa", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "elang-bondol", nama: "Elang Bondol", latin: "Haliastur indus", pulau: ["Sumatra", "Jawa", "Kalimantan", "Sulawesi", "Bali dan Nusa Tenggara", "Maluku", "Papua"], tipe: "Burung" },
	{ slug: "elang-ular-bido", nama: "Elang Ular Bido", latin: "Spilornis cheela", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "celepuk-reban", nama: "Celepuk Reban", latin: "Otus lempiji", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "cekakak-sungai", nama: "Cekakak Sungai", latin: "Todiramphus chloris", pulau: ["Sumatra", "Jawa", "Kalimantan", "Sulawesi", "Bali dan Nusa Tenggara", "Maluku", "Papua"], tipe: "Burung" },
	{ slug: "raja-udang-biru", nama: "Raja Udang Biru", latin: "Alcedo coerulescens", pulau: ["Sumatra", "Jawa", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "paok-pancawarna-jawa", nama: "Paok Pancawarna Jawa", latin: "Hydrornis guajanus", pulau: ["Jawa", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "perkutut-jawa", nama: "Perkutut Jawa", latin: "Geopelia striata", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "tekukur-biasa", nama: "Tekukur Biasa", latin: "Spilopelia chinensis", pulau: ["Sumatra", "Jawa", "Kalimantan", "Sulawesi", "Bali dan Nusa Tenggara", "Maluku"], tipe: "Burung" },
	{ slug: "gelatik-jawa", nama: "Gelatik Jawa", latin: "Padda oryzivora", pulau: ["Jawa", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "kepodang-kuduk-hitam", nama: "Kepodang Kuduk Hitam", latin: "Oriolus chinensis", pulau: ["Sumatra", "Jawa", "Kalimantan", "Sulawesi", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "takur-ungkut-ungkut", nama: "Takur Ungkut-ungkut", latin: "Psilopogon haemacephalus", pulau: ["Sumatra", "Jawa", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "pelatuk-besi", nama: "Pelatuk Besi", latin: "Dinopium javanense", pulau: ["Sumatra", "Jawa", "Kalimantan", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "perenjak-jawa", nama: "Perenjak Jawa", latin: "Prinia familiaris", pulau: ["Sumatra", "Jawa", "Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "madu-sriganti", nama: "Burung Madu Sriganti", latin: "Cinnyris jugularis", pulau: ["Sumatra", "Jawa", "Kalimantan", "Sulawesi", "Bali dan Nusa Tenggara", "Maluku", "Papua"], tipe: "Burung" },
	{ slug: "bangau-tongtong", nama: "Bangau Tongtong", latin: "Leptoptilos javanicus", pulau: ["Sumatra", "Jawa", "Kalimantan"], tipe: "Burung" },
	{ slug: "julang-sulawesi", nama: "Julang Sulawesi", latin: "Rhyticeros cassidix", pulau: ["Sulawesi"], tipe: "Burung" },
	{ slug: "kangkareng-sulawesi", nama: "Kangkareng Sulawesi", latin: "Rhabdotorrhinus exarhatus", pulau: ["Sulawesi"], tipe: "Burung" },
	{ slug: "jalak-alis-api", nama: "Jalak Alis Api", latin: "Enodes erythrophris", pulau: ["Sulawesi"], tipe: "Burung" },
	{ slug: "perkici-dora", nama: "Perkici Dora", latin: "Trichoglossus ornatus", pulau: ["Sulawesi"], tipe: "Burung" },
	{ slug: "paok-laos", nama: "Paok Laos", latin: "Pitta elegans", pulau: ["Bali dan Nusa Tenggara", "Maluku", "Sulawesi"], tipe: "Burung" },
	{ slug: "cikukua-tanduk", nama: "Cikukua Tanduk", latin: "Philemon buceroides", pulau: ["Bali dan Nusa Tenggara", "Maluku"], tipe: "Burung" },
	{ slug: "perkici-pelangi", nama: "Perkici Pelangi", latin: "Trichoglossus haematodus", pulau: ["Bali dan Nusa Tenggara", "Maluku", "Papua"], tipe: "Burung" },
	{ slug: "gagak-flores", nama: "Gagak Flores", latin: "Corvus florensis", pulau: ["Bali dan Nusa Tenggara"], tipe: "Burung" },
	{ slug: "kakatua-maluku", nama: "Kakatua Maluku", latin: "Cacatua moluccensis", pulau: ["Maluku"], tipe: "Burung" },
	{ slug: "kakatua-putih", nama: "Kakatua Putih", latin: "Cacatua alba", pulau: ["Maluku"], tipe: "Burung" },
	{ slug: "nuri-maluku", nama: "Nuri Maluku", latin: "Eos bornea", pulau: ["Maluku"], tipe: "Burung" },
	{ slug: "bidadari-halmahera", nama: "Bidadari Halmahera", latin: "Semioptera wallacii", pulau: ["Maluku"], tipe: "Burung" },
	{ slug: "kasturi-ternate", nama: "Kasturi Ternate", latin: "Lorius garrulus", pulau: ["Maluku"], tipe: "Burung" },
	{ slug: "cenderawasih-merah", nama: "Cenderawasih Merah", latin: "Paradisaea rubra", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "cenderawasih-raja", nama: "Cenderawasih Raja", latin: "Cicinnurus regius", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "cenderawasih-botak", nama: "Cenderawasih Botak", latin: "Cicinnurus respublica", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "cenderawasih-dua-belas-kawat", nama: "Cenderawasih Dua Belas Kawat", latin: "Seleucidis melanoleucus", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "kakatua-raja", nama: "Kakatua Raja", latin: "Probosciger aterrimus", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "mambruk-ubiaat", nama: "Mambruk Ubiaat", latin: "Goura cristata", pulau: ["Papua"], tipe: "Burung" },
	{ slug: "nuri-bayan", nama: "Nuri Bayan", latin: "Eclectus roratus", pulau: ["Maluku", "Papua"], tipe: "Burung" },
	{ slug: "julang-papua", nama: "Julang Papua", latin: "Rhyticeros plicatus", pulau: ["Maluku", "Papua"], tipe: "Burung" },
	{ slug: "kukabura-perut-merah", nama: "Kukabura Perut Merah", latin: "Dacelo gaudichaud", pulau: ["Papua"], tipe: "Burung" }
];

const BY_SLUG = new Map<string, Species>(SPECIES.map((s) => [s.slug, s]));
export const bySlug = (s: string | null | undefined) => (s ? (BY_SLUG.get(s) ?? null) : null);
