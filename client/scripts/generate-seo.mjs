import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '..');
const distDir = path.join(clientRoot, 'dist');
const apiManifestPath = path.resolve(clientRoot, '..', 'api', 'seo_manifest.php');

const fallbackManifest = () => ({
    site: {
        base_url: 'https://www.badajozchampionsleague.com',
        generated_at: new Date().toISOString(),
        static_routes: ['/', '/seasons', '/news', '/rules', '/join', '/equipos', '/jugadores']
    },
    seasons: [],
    teams: [],
    players: [],
    news: [],
    season_pages: []
});

const readJsonManifest = () => {
    try {
        const raw = execFileSync('php', [apiManifestPath], {
            cwd: clientRoot,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore']
        });

        if (!raw || !raw.trim()) {
            throw new Error('Empty SEO manifest');
        }

        return JSON.parse(raw);
    } catch (error) {
        console.warn('SEO manifest fallback in use:', error.message);
        return fallbackManifest();
    }
};

const ensureDir = async (targetPath) => {
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
};

const escapeHtml = (value = '') => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const stripHtml = (value = '') => String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const injectSeo = (template, seo) => {
    let html = template;

    html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
    html = html.replace(/<meta name="description"[\s\S]*?>/gi, '');
    html = html.replace(/<meta name="keywords"[\s\S]*?>/gi, '');
    html = html.replace(/<meta name="robots"[\s\S]*?>/gi, '');
    html = html.replace(/<link rel="canonical"[\s\S]*?>/gi, '');
    html = html.replace(/<meta property="og:[^"]+"[\s\S]*?>/gi, '');
    html = html.replace(/<meta name="twitter:[^"]+"[\s\S]*?>/gi, '');
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

    const seoBlock = `
  <title>${escapeHtml(seo.title)}</title>
  <meta name="description" content="${escapeHtml(seo.description)}" />
  <meta name="keywords" content="${escapeHtml(seo.keywords || '')}" />
  <meta name="robots" content="${escapeHtml(seo.robots || 'index,follow')}" />
  <link rel="canonical" href="${escapeHtml(seo.canonical)}" />
  <meta property="og:type" content="${escapeHtml(seo.ogType || 'website')}" />
  <meta property="og:url" content="${escapeHtml(seo.canonical)}" />
  <meta property="og:site_name" content="Liga Profesional BCL" />
  <meta property="og:title" content="${escapeHtml(seo.ogTitle || seo.title)}" />
  <meta property="og:description" content="${escapeHtml(seo.ogDescription || seo.description)}" />
  <meta property="og:image" content="${escapeHtml(seo.image || 'https://www.badajozchampionsleague.com/logo.png')}" />
  <meta property="og:locale" content="es_ES" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(seo.twitterTitle || seo.title)}" />
  <meta name="twitter:description" content="${escapeHtml(seo.twitterDescription || seo.description)}" />
  <meta name="twitter:image" content="${escapeHtml(seo.image || 'https://www.badajozchampionsleague.com/logo.png')}" />
  <script type="application/ld+json">${JSON.stringify(seo.structuredData || {}, null, 0)}</script>`;

    html = html.replace('</head>', `${seoBlock}\n</head>`);
    html = html.replace('<div id="root"></div>', `<div id="root">${seo.bodyHtml || ''}</div>`);
    return html;
};

const writePage = async (template, routePath, seo) => {
    const filePath = routePath === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, routePath.replace(/^\//, ''), 'index.html');

    await ensureDir(filePath);
    await fs.writeFile(filePath, injectSeo(template, seo), 'utf8');
};

const createLayout = ({ eyebrow = '', title, description, cardsHtml = '', extraHtml = '' }) => `
<main style="min-height:100vh;background:#09090b;color:#f8fafc;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:48px 0;">
  <div style="max-width:1120px;margin:0 auto;padding:0 24px;">
    <section style="border:1px solid rgba(212,175,55,.28);border-radius:28px;padding:40px;background:linear-gradient(135deg, rgba(212,175,55,.12), rgba(255,255,255,.03));box-shadow:0 24px 80px rgba(0,0,0,.28);margin-bottom:24px;">
      <div style="display:inline-block;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.05);color:#d4af37;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:16px;">${escapeHtml(eyebrow)}</div>
      <h1 style="font-size:clamp(2.4rem,4vw,4rem);line-height:1;margin:0 0 16px;">${escapeHtml(title)}</h1>
      <p style="max-width:780px;font-size:1.05rem;line-height:1.7;color:rgba(255,255,255,.72);margin:0;">${escapeHtml(description)}</p>
    </section>
    ${cardsHtml ? `<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:24px;">${cardsHtml}</section>` : ''}
    ${extraHtml}
  </div>
</main>`;

const card = ({ href, title, description, meta = '' }) => `
<a href="${escapeHtml(href)}" style="display:block;text-decoration:none;color:inherit;border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:20px;background:linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.015));min-height:180px;">
  ${meta ? `<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#d4af37;font-weight:700;margin-bottom:12px;">${escapeHtml(meta)}</div>` : ''}
  <h2 style="font-size:1.2rem;line-height:1.2;margin:0 0 12px;">${escapeHtml(title)}</h2>
  <p style="margin:0;color:rgba(255,255,255,.7);line-height:1.6;">${escapeHtml(description)}</p>
</a>`;

const buildSitemap = (manifest) => {
    const urls = new Map();
    const add = (route) => {
        if (!route) return;
        urls.set(route, `${manifest.site.base_url}${route}`);
    };

    manifest.site.static_routes.forEach(add);
    manifest.seasons.forEach((season) => add(`/season/${season.id_temporada}/standings`));
    manifest.teams.forEach((team) => add(team.path));
    manifest.players.forEach((player) => add(player.path));
    manifest.news.forEach((item) => add(item.path));

    const items = Array.from(urls.values())
        .map((loc) => `<url><loc>${escapeHtml(loc)}</loc></url>`)
        .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`;
};

const main = async () => {
    const manifest = readJsonManifest();
    const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
    const baseUrl = manifest.site.base_url;

    const teamsCards = manifest.teams
        .map((team) => card({
            href: team.path,
            title: team.nombre,
            description: 'Ficha oficial del club dentro de la Liga BCL de futbol 7 en Badajoz.',
            meta: `${team.total_temporadas || 0} temporadas`
        }))
        .join('');

    const playersCards = manifest.players
        .map((player) => card({
            href: player.path,
            title: `${player.nombre} ${player.apellido || ''}`.trim(),
            description: player.equipo_nombre
                ? `Jugador relacionado con ${player.equipo_nombre} dentro de la competicion.`
                : 'Ficha de jugador con trayectoria registrada en la Liga BCL.',
            meta: player.temporada_nombre || 'Liga BCL'
        }))
        .join('');

    await writePage(template, '/', {
        title: 'Liga BCL | Liga y Campeonato de Futbol 7 en Badajoz',
        description: 'Liga BCL, competicion y campeonato de futbol 7 en Badajoz. Consulta temporadas, equipos, jugadores, noticias, clasificaciones y resultados del torneo.',
        keywords: 'liga futbol 7 badajoz, campeonato futbol 7 badajoz, torneo futbol 7 badajoz, liga amateur badajoz, liga bcl',
        canonical: `${baseUrl}/`,
        bodyHtml: createLayout({
            eyebrow: 'Liga BCL',
            title: 'Liga y campeonato de futbol 7 en Badajoz',
            description: 'Sigue temporadas, equipos, jugadores, clasificaciones, noticias y resultados del torneo BCL desde una estructura preparada para Google y para usuarios.',
            cardsHtml: [
                card({ href: '/seasons', title: 'Temporadas', description: 'Acceso al historial del campeonato con clasificaciones, partidos y goleadores.' }),
                card({ href: '/equipos', title: 'Equipos', description: 'Indice publico de clubes y equipos de la Liga BCL.' }),
                card({ href: '/jugadores', title: 'Jugadores', description: 'Indice publico de jugadores para busquedas por nombre.' }),
                card({ href: '/news', title: 'Noticias', description: 'Actualidad, cronicas y publicaciones oficiales del torneo.' })
            ].join(''),
            extraHtml: '<section style="border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:24px;background:rgba(255,255,255,.02);"><p style="margin:0;color:rgba(255,255,255,.72);line-height:1.7;">La Liga BCL es una competicion de futbol 7 en Badajoz orientada a temporadas, equipos y jugadores con fichas publicas y contenido indexable para buscadores.</p></section>'
        }),
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'SportsOrganization',
            name: 'Liga BCL',
            url: `${baseUrl}/`,
            sport: 'Football',
            areaServed: 'Badajoz'
        }
    });

    await writePage(template, '/equipos', {
        title: 'Equipos de la Liga BCL | Clubes de Futbol 7 en Badajoz',
        description: 'Descubre todos los equipos de la Liga BCL de Badajoz y entra en cada ficha oficial del club.',
        canonical: `${baseUrl}/equipos`,
        bodyHtml: createLayout({
            eyebrow: 'Clubes indexados',
            title: 'Equipos de la Liga BCL',
            description: 'Indice publico de clubes para captar busquedas por nombre de equipo, campeonato y futbol 7 en Badajoz.',
            cardsHtml: teamsCards
        }),
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Equipos de la Liga BCL',
            url: `${baseUrl}/equipos`
        }
    });

    await writePage(template, '/jugadores', {
        title: 'Jugadores de la Liga BCL | Futbol 7 en Badajoz',
        description: 'Consulta los jugadores de la Liga BCL de Badajoz. Busca futbolistas por nombre, equipo y trayectoria.',
        canonical: `${baseUrl}/jugadores`,
        bodyHtml: createLayout({
            eyebrow: 'Perfiles indexados',
            title: 'Jugadores de la Liga BCL',
            description: 'Indice publico preparado para captar busquedas por nombre de jugadores, futbolistas de la Liga BCL y trayectorias dentro del torneo.',
            cardsHtml: playersCards
        }),
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Jugadores de la Liga BCL',
            url: `${baseUrl}/jugadores`
        }
    });

    await writePage(template, '/seasons', {
        title: 'Temporadas | Liga BCL de Futbol 7 en Badajoz',
        description: 'Explora el historial completo de temporadas de la Liga BCL de futbol 7 en Badajoz.',
        canonical: `${baseUrl}/seasons`,
        bodyHtml: createLayout({
            eyebrow: 'Historial',
            title: 'Temporadas de la Liga BCL',
            description: 'Consulta el campeonato por temporadas con acceso a clasificacion, equipos, partidos y goleadores.',
            cardsHtml: manifest.seasons.map((season) => card({
                href: `/season/${season.id_temporada}/standings`,
                title: season.nombre,
                description: `Temporada ${season.ano_inicio}-${season.ano_fin} con acceso a su clasificacion y contexto competitivo.`,
                meta: season.estado
            })).join('')
        }),
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Temporadas Liga BCL',
            url: `${baseUrl}/seasons`
        }
    });

    for (const team of manifest.teams) {
        await writePage(template, team.path, {
            title: `${team.nombre} | Equipo de la Liga BCL en Badajoz`,
            description: `Ficha oficial de ${team.nombre} en la Liga BCL de Badajoz. Club de futbol 7 con historial dentro de la competicion.`,
            canonical: `${baseUrl}${team.path}`,
            ogType: 'profile',
            bodyHtml: createLayout({
                eyebrow: 'Equipo',
                title: team.nombre,
                description: `Ficha oficial del club dentro de la Liga BCL, campeonato de futbol 7 en Badajoz. Esta pagina sirve como referencia canonicamente indexable del equipo.`,
                extraHtml: '<section style="border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:24px;background:rgba(255,255,255,.02);"><p style="margin:0;color:rgba(255,255,255,.72);line-height:1.7;">La version con temporada sigue existiendo para UX, pero esta URL es la referencia SEO principal del club.</p></section>'
            }),
            image: team.escudo_url || undefined,
            structuredData: {
                '@context': 'https://schema.org',
                '@type': 'SportsTeam',
                name: team.nombre,
                sport: 'Football',
                url: `${baseUrl}${team.path}`,
                logo: team.escudo_url || undefined
            }
        });
    }

    for (const player of manifest.players) {
        const fullName = `${player.nombre} ${player.apellido || ''}`.trim();
        await writePage(template, player.path, {
            title: `${fullName} | Jugador Liga BCL en Badajoz`,
            description: `${fullName}, jugador de la Liga BCL${player.equipo_nombre ? ` vinculado a ${player.equipo_nombre}` : ''}. Consulta su ficha y trayectoria en el campeonato de futbol 7 en Badajoz.`,
            canonical: `${baseUrl}${player.path}`,
            ogType: 'profile',
            bodyHtml: createLayout({
                eyebrow: 'Jugador',
                title: fullName,
                description: player.equipo_nombre
                    ? `${fullName} aparece asociado a ${player.equipo_nombre} dentro de la competicion. Esta es la URL canonica preparada para buscadores.`
                    : `${fullName} cuenta con ficha publica y trayectoria registrada dentro de la Liga BCL.`
            }),
            image: player.foto_url || undefined,
            structuredData: {
                '@context': 'https://schema.org',
                '@type': 'Person',
                name: fullName,
                image: player.foto_url || undefined,
                jobTitle: player.posicion || 'Jugador',
                memberOf: player.equipo_nombre ? { '@type': 'SportsTeam', name: player.equipo_nombre } : undefined,
                url: `${baseUrl}${player.path}`
            }
        });
    }

    for (const item of manifest.news) {
        const description = stripHtml(item.contenido).slice(0, 160);
        await writePage(template, item.path, {
            title: `${item.titulo} | Noticias Liga BCL`,
            description,
            canonical: `${baseUrl}${item.path}`,
            ogType: 'article',
            image: item.imagen_url || undefined,
            bodyHtml: createLayout({
                eyebrow: 'Noticia',
                title: item.titulo,
                description
            }),
            structuredData: {
                '@context': 'https://schema.org',
                '@type': 'NewsArticle',
                headline: item.titulo,
                datePublished: item.created_at,
                image: item.imagen_url || undefined,
                mainEntityOfPage: `${baseUrl}${item.path}`,
                author: { '@type': 'Organization', name: 'Liga Profesional BCL' },
                publisher: {
                    '@type': 'Organization',
                    name: 'Liga Profesional BCL',
                    logo: { '@type': 'ImageObject', url: `${baseUrl}/logo.png` }
                },
                description
            }
        });
    }

    for (const season of manifest.season_pages) {
        await writePage(template, season.path, {
            title: `${season.nombre} | Clasificacion Liga BCL`,
            description: `Sigue la clasificacion, equipos y contexto competitivo de ${season.nombre} en la Liga BCL de Badajoz.`,
            canonical: `${baseUrl}${season.path}`,
            bodyHtml: createLayout({
                eyebrow: 'Temporada',
                title: season.nombre,
                description: 'Pagina de temporada enlazada desde el sitemap para reforzar descubrilidad de clasificacion y ediciones del campeonato.'
            }),
            structuredData: {
                '@context': 'https://schema.org',
                '@type': 'SportsEvent',
                name: season.nombre,
                url: `${baseUrl}${season.path}`
            }
        });
    }

    await fs.writeFile(path.join(distDir, 'sitemap.xml'), buildSitemap(manifest), 'utf8');
    console.log('SEO assets generated.');
};

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
