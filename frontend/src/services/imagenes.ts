export type Fuente = 'apple' | 'anilist' |'openverse' | 'wikimedia';

export interface ResultadoImagen{
    id: string;
    titulo: string,
    autor: string,
    anio ?: string;
    img: string,
    fuente:Fuente;
}

interface RespuestaApple{
    results?:{
        collectionId: number;
        collectionName: string;
        artistName?: string;
        releaseDate?: string;
        artworkUrl100?: string;
    }[];
}
interface MediaAniList {
  id: number;
  title?: { romaji?: string; english?: string };
  startDate?: { year?: number };
  coverImage?: { extraLarge?: string };
}

interface RespuestaAniList {
  data?: {
    anime?: { media?: MediaAniList[] };
    manga?: { media?: MediaAniList[] };
  };
}
interface RespuestaOpenverse {
  results?: {
    id: string;
    title?: string;
    creator?: string;
    url?: string;
    thumbnail?: string;
  }[];
}
interface RespuestaWikimedia{
    query?: {
        pages?: Record <
            string,{
                pageid: number;
                title: string;
                imageinfo?: { url?: string; thumburl?: string}[];
            }
            >;
    };
}
/**
 * Anilist : portadas de anime y manga
 * @param termino 
 * @param pais 
 * @returns ResultadoImagen[]
 */
async function buscarApple(termino: string, pais: string): Promise <ResultadoImagen[]>{
    const params = new URLSearchParams({
        term: termino,
        entity: 'album',
        limit: '12',
        country: pais,
    });
    const res= await fetch (`https://itunes.apple.com/search?${params}`);
    if (!res.ok) throw new Error(`Apple music responde: ${res.status}`);
    const data = (await res.json()) as RespuestaApple;

    return (data.results ?? [])
        .filter((r) => r.artworkUrl100)
        .map((r) => ({
            id:`apple-${r.collectionId}`,
            titulo: r.collectionName ?? 'Sin titulo',
            autor: r.artistName ?? 'Desconocido',
            anio: String(r.releaseDate ?? '').slice(0,4),
            img: String(r.artworkUrl100).replace('100x100bb','600x600bb'),
            fuente: 'apple' as const,
        }));
}
/**
 * Anilist: Portadas de anime y manga
 * @param termino: String 
 * @returns ResultadoImagen[]
 */
async function buscarAniList(termino: string): Promise<ResultadoImagen[]> {
  const query = `
    query ($buscar: String) {
      anime: Page(perPage: 6) {
        media(search: $buscar, type: ANIME) {
          id
          title { romaji english }
          startDate { year }
          coverImage { extraLarge }
        }
      }
      manga: Page(perPage: 6) {
        media(search: $buscar, type: MANGA) {
          id
          title { romaji english }
          startDate { year }
          coverImage { extraLarge }
        }
      }
    }
  `;

  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables: { buscar: termino } }),
  });
  if (!res.ok) throw new Error(`Anilist responde: ${res.status}`);
  const data = (await res.json()) as RespuestaAniList;

  const aResultados = (
    lista: MediaAniList[] | undefined,
    tipo: string,
  ): ResultadoImagen[] =>
    (lista ?? [])
      .filter((m) => m.coverImage?.extraLarge)
      .map((m) => ({
        id: `anilist-${m.id}`,
        titulo: m.title?.english || m.title?.romaji || 'Sin Titulo',
        autor: `AniList · ${tipo}`,
        anio: m.startDate?.year ? String(m.startDate.year) : '',
        img: String(m.coverImage?.extraLarge),
        fuente: 'anilist' as const,
      }));

  return [
    ...aResultados(data.data?.anime?.media, 'Anime'),
    ...aResultados(data.data?.manga?.media, 'Manga'),
  ];
}
/**
 * Funcion que busca fotos de figuras y merch con licencia libre
 * @param termino 
 * @returns ResultadoImagen[]
 */
async function buscarOpenverse(termino: string) : Promise <ResultadoImagen[]>{
    const params= new URLSearchParams({q: termino, page_size:'12'});
    const res = await fetch (`https://api.openverse.org/v1/images/?${params}`);
    if (!res.ok) throw new Error(`Openverse responde: ${res.status}`);
    const data= (await res.json()) as RespuestaOpenverse;

    return (data.results ?? [])
        .filter((r) => r.thumbnail || r.url)
        .map((r) => ({
            id: `openverse-${r.id}`,
            titulo: r.title || 'Sin titulo',
            autor: r.creator || 'Desconocido',
            img: String(r.thumbnail || r.url),
            fuente: 'openverse' as const,
        }));
}

/**
 * Funcion que busca fotos de figuras y merch en wikimedia
 * @param termino 
 * @returns ResultadoImagen[]
 */
async function buscarWikimedia(termino:string): Promise <ResultadoImagen[]> {
    const params= new URLSearchParams({
        action:'query',
        format:'json',
        origin: '*',
        generator: 'search',
        gsrsearch: termino,
        gsrnamespace: '6',
        gsrlimit:'12',
        prop:'imageinfo',
        iiprop:'url',
        iiurlwidth:'600',
    });
    const res= await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    if (!res.ok) throw new Error(`Wikimedia responde: ${res.status}`);
    const data = (await res.json()) as RespuestaWikimedia;
    const paginas=Object.values(data.query?.pages ?? {});

    return paginas
        .map((p) => ({
            id:`wikimedia-${p.pageid}`,
            titulo: String(p.title).replace(/^File:/,''),
            autor:'Wikimedia Commons',
            img: String(p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url ||''),
            fuente: 'wikimedia' as const,
        }))
        .filter((r)=> r.img !== '')
    
}

export async function buscarImagenes(
  termino: string,
  fuente: Fuente,
  pais = 'JP',
): Promise<ResultadoImagen[]> {
  const t = termino.trim();
  if (t === '') return [];

  const buscadores: Record<Fuente, () => Promise<ResultadoImagen[]>> = {
    apple: () => buscarApple(t, pais),
    anilist: () => buscarAniList(t),
    openverse: () => buscarOpenverse(t),
    wikimedia: () => buscarWikimedia(t),
  };

  return buscadores[fuente]();
}



