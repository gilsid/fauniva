export interface Photo { url: string; square: string | null; attribution: string | null; license: string | null }
export interface Taxon { id: number; name: string; common: string | null; photo: Photo | null }
export interface Recording {
	id: string; src: string; sono: string | null; by: string | null; license: string | null;
	pageUrl: string | null; source: 'Xeno-canto' | 'iNaturalist'; place: string | null; type: string | null; length: string | null;
}
export interface Video { title: string; src: string; mime: string; poster: string | null; pageUrl: string; license: string | null; author: string | null }
export interface Wiki { text: string; url: string; lang: string }
export interface MapData { points: [number, number][]; count: number }
export interface Detail { taxon: Taxon | null; wiki: Wiki | null; recs: Recording[]; vids: Video[]; map: MapData }
export interface FallbackEntry { photo: Photo | null; rec: Recording | null; wiki: Wiki | null; map: MapData }

export interface MapPoint {
	lat: number; lng: number; slug: string; nama: string; tipe: 'Burung' | 'Mamalia'; pulau: string[];
}
