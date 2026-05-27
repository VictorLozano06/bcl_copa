import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
    Activity,
    ArrowRight,
    CalendarDays,
    ChevronRight,
    Newspaper,
    Shield,
    Sparkles,
    Trophy,
    UserRound
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import seasonService from '../services/seasonService';
import newsService from '../services/newsService';

const Home = () => {
    const { t, i18n } = useTranslation();
    const [activeSeason, setActiveSeason] = useState(null);
    const [latestNews, setLatestNews] = useState([]);

    useEffect(() => {
        seasonService.getAll()
            .then((data) => {
                if (Array.isArray(data) && data.length > 0) {
                    const active = data.find((season) => season.estado === 'activa') || data[0];
                    setActiveSeason(active);
                }
            })
            .catch((err) => console.error(err));

        newsService.getAll(3)
            .then((data) => {
                setLatestNews(Array.isArray(data) ? data.slice(0, 3) : []);
            })
            .catch((err) => console.error(err));
    }, []);

    const spotlightNews = latestNews[0] || null;

    return (
        <div className="home-page animate-fade-in">
            <Helmet>
                <title>Liga BCL | Liga y Campeonato de Futbol 7 en Badajoz</title>
                <meta
                    name="description"
                    content="Liga BCL, competicion y campeonato de futbol 7 en Badajoz. Consulta temporadas, equipos, jugadores, noticias, clasificaciones y resultados del torneo."
                />
                <meta
                    name="keywords"
                    content="liga futbol 7 badajoz, campeonato futbol 7 badajoz, torneo futbol 7 badajoz, liga amateur badajoz, liga bcl, futbol 7 extremadura"
                />
                <link rel="canonical" href="https://www.badajozchampionsleague.com/" />
                <meta property="og:type" content="website" />
                <meta property="og:title" content="Liga BCL | Liga y Campeonato de Futbol 7 en Badajoz" />
                <meta property="og:description" content="Competicion de futbol 7 en Badajoz con temporadas, equipos, jugadores, resultados y noticias." />
                <meta property="og:image" content="https://www.badajozchampionsleague.com/logo.png" />
                <meta property="og:site_name" content="Liga Profesional BCL" />
                <meta property="og:locale" content="es_ES" />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="Liga BCL | Liga y Campeonato de Futbol 7 en Badajoz" />
                <meta name="twitter:description" content="Competicion de futbol 7 en Badajoz con temporadas, equipos, jugadores, noticias y clasificaciones." />
                <meta name="twitter:image" content="https://www.badajozchampionsleague.com/logo.png" />
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'SportsOrganization',
                        name: 'Liga BCL',
                        url: 'https://www.badajozchampionsleague.com/',
                        sport: 'Football',
                        areaServed: 'Badajoz',
                        description: 'Liga y campeonato de futbol 7 en Badajoz con temporadas, equipos, jugadores y noticias.'
                    })}
                </script>
            </Helmet>

            <section className="home-hero">
                <div className="container">
                    <div className="home-hero__shell">
                        <div className="home-hero__copy">
                            <div className="home-eyebrow">
                                <Sparkles size={14} />
                                <span>{activeSeason?.nombre || 'Temporada Activa'}</span>
                            </div>

                            <div className="home-hero__brand">
                                <img src="/logo.png" alt="Liga BCL" />
                                <span>Badajoz Champions League</span>
                            </div>

                            <h1>
                                Liga BCL,
                                <span> el futbol 7 de referencia en Badajoz</span>
                            </h1>

                            <p className="home-hero__lead">
                                Sigue cada temporada con clasificaciones, partidos, goleadores, plantillas y toda la actualidad
                                de la competicion.
                            </p>

                            <div className="home-hero__actions">
                                <Link to="/seasons" className="btn btn-primary home-hero__primary">
                                    Ver temporada <ArrowRight size={18} />
                                </Link>
                                <Link to="/news" className="home-hero__secondary">
                                    Ultimas noticias <ChevronRight size={18} />
                                </Link>
                            </div>

                            <div className="home-hero__ticker">
                                <div>
                                    <span>Competicion local</span>
                                    <strong>Badajoz</strong>
                                </div>
                                <div>
                                    <span>Formato</span>
                                    <strong>Futbol 7</strong>
                                </div>
                                <div>
                                    <span>Enfoque</span>
                                    <strong>Temporadas reales</strong>
                                </div>
                            </div>
                        </div>

                        <div className="home-hero__stage">
                            <div className="home-stage__halo"></div>

                            <article className="home-stage__season-card">
                                <div className="home-stage__season-top">
                                    <div>
                                        <span className="home-card__label">Temporada destacada</span>
                                        <h2>{activeSeason?.nombre || 'Liga BCL'}</h2>
                                    </div>
                                    <div className="home-stage__season-badge">
                                        <Trophy size={18} />
                                    </div>
                                </div>

                                <p>
                                    Consulta la edicion actual de la Liga BCL con acceso directo a clasificacion, calendario,
                                    equipos y estadisticas.
                                </p>

                                <div className="home-stage__season-meta">
                                    <div>
                                        <span>Estado</span>
                                        <strong>{activeSeason?.estado || 'Activa'}</strong>
                                    </div>
                                    <div>
                                        <span>Formato</span>
                                        <strong>Futbol 7</strong>
                                    </div>
                                </div>
                            </article>

                            <article className="home-stage__news-spotlight">
                                <div className="home-card__label">Actualidad BCL</div>
                                {spotlightNews ? (
                                    <>
                                        <h3>{spotlightNews.titulo}</h3>
                                        <p>{truncate(stripHtml(spotlightNews.contenido_resumen || spotlightNews.contenido), 120)}</p>
                                        <Link to={spotlightNews.path || `/news/${spotlightNews.slug || spotlightNews.id_noticia}`}>
                                            Leer noticia <ArrowRight size={16} />
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <h3>Noticias de la competicion</h3>
                                        <p>Cronicas, anuncios y novedades de la liga para seguir el ritmo de la temporada semana a semana.</p>
                                        <Link to="/news">
                                            Ir a noticias <ArrowRight size={16} />
                                        </Link>
                                    </>
                                )}
                            </article>

                            <div className="home-stage__corner-card">
                                <Shield size={18} />
                                <span>Equipos, jugadores y temporadas conectados en una misma experiencia</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="home-ribbon">
                <div className="container">
                    <div className="home-ribbon__track">
                        <RibbonItem title="Temporadas" text="Cada edicion se consulta por separado." />
                        <RibbonItem title="Equipos" text="Fichas limpias y contexto competitivo." />
                        <RibbonItem title="Jugadores" text="Trayectorias y nombres propios del torneo." />
                        <RibbonItem title="Noticias" text="Actualidad, cronicas y anuncios." />
                    </div>
                </div>
            </section>

            <section className="home-main-grid">
                <div className="container">
                    <div className="home-grid">
                        <article className="home-block home-block--manifesto">
                            <div className="home-card__label">Sobre la Liga BCL</div>
                            <h2>La competicion de futbol 7 organizada por temporadas en Badajoz.</h2>
                            <p>
                                La Liga BCL es una competicion de futbol 7 en Badajoz organizada por temporadas, con seguimiento
                                de equipos, jugadores, resultados y estadisticas.
                            </p>
                            <p>
                                Un espacio pensado para seguir la liga con claridad, desde la jornada actual hasta el historial
                                completo de cada equipo.
                            </p>
                        </article>

                        <div className="home-block home-block--stack">
                            <QuickLink
                                to="/equipos"
                                icon={<Shield size={20} />}
                                title="Equipos"
                                text="Consulta los clubes que forman parte de la competicion y entra en su ficha para ver plantilla, contexto de temporada e historial."
                            />
                            <QuickLink
                                to="/jugadores"
                                icon={<UserRound size={20} />}
                                title="Jugadores"
                                text="Accede a perfiles de jugadores, trayectoria en la liga y datos vinculados a cada temporada."
                            />
                            <QuickLink
                                to="/seasons"
                                icon={<CalendarDays size={20} />}
                                title="Temporadas"
                                text="Explora cada edicion de la Liga BCL con su clasificacion, partidos, goleadores y equipos participantes."
                            />
                        </div>

                        <article className="home-block home-block--feature">
                            <div className="home-card__label">Cobertura completa</div>
                            <h2>Toda la informacion principal de la competicion en un solo lugar</h2>
                            <div className="home-feature-list">
                                <FeatureLine icon={<Activity size={18} />} text="Clasificaciones y resultados actualizados." />
                                <FeatureLine icon={<Newspaper size={18} />} text="Noticias y anuncios de la competicion." />
                                <FeatureLine icon={<Trophy size={18} />} text="Acceso directo a equipos, jugadores y temporadas." />
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            <section className="home-news-section">
                <div className="container">
                    <div className="home-section-head">
                        <div>
                            <span className="home-card__label">Actualidad</span>
                            <h2>{t('home.latest_news', 'Ultimas Noticias')}</h2>
                        </div>
                        <Link to="/news" className="home-inline-link">
                                            {t('home.view_all_news', 'Ver todas')} <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="home-news-grid">
                        {latestNews.length > 0 ? (
                            latestNews.map((item, index) => (
                                <Link
                                    key={item.id_noticia}
                                    to={item.path || `/news/${item.slug || item.id_noticia}`}
                                    className={`home-news-card ${index === 0 ? 'home-news-card--lead' : ''}`}
                                >
                                    <div className="home-news-card__image">
                                        {item.imagen_url ? (
                                            <img src={item.imagen_url} alt={item.titulo} />
                                        ) : (
                                            <div className="home-news-card__fallback">
                                                <Newspaper size={34} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="home-news-card__body">
                                        <span className="home-card__label">
                                            {new Date(item.fecha_publicacion || item.created_at).toLocaleDateString(
                                                i18n.language === 'es' ? 'es-ES' : 'en-US',
                                                { day: '2-digit', month: 'short', year: 'numeric' }
                                            )}
                                        </span>
                                        <h3>{item.titulo}</h3>
                                        <p>{truncate(stripHtml(item.contenido_resumen || item.contenido), index === 0 ? 180 : 110)}</p>
                                        <span className="home-inline-link">
                                            Leer mas <ArrowRight size={15} />
                                        </span>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="home-news-empty">
                                <Newspaper size={38} />
                                <p>No hay noticias publicadas todavia.</p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <style>{`
                .home-page {
                    position: relative;
                    overflow: hidden;
                }

                .home-page::before,
                .home-page::after {
                    content: '';
                    position: fixed;
                    inset: auto;
                    pointer-events: none;
                    z-index: 0;
                    filter: blur(18px);
                }

                .home-page::before {
                    top: 120px;
                    left: -140px;
                    width: 320px;
                    height: 320px;
                    border-radius: 999px;
                    background: rgba(212, 175, 55, 0.08);
                }

                .home-page::after {
                    right: -120px;
                    top: 420px;
                    width: 260px;
                    height: 260px;
                    border-radius: 999px;
                    background: rgba(255, 255, 255, 0.035);
                }

                .home-hero,
                .home-ribbon,
                .home-main-grid,
                .home-news-section {
                    position: relative;
                    z-index: 1;
                }

                .home-hero {
                    padding: 2rem 0 1.5rem;
                }

                .home-hero__shell {
                    display: grid;
                    grid-template-columns: minmax(0, 1.12fr) minmax(320px, 0.88fr);
                    gap: 1.5rem;
                    align-items: stretch;
                }

                .home-hero__copy,
                .home-hero__stage {
                    border: 1px solid rgba(255,255,255,0.08);
                    background:
                        linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015)),
                        rgba(8,8,10,0.96);
                    border-radius: 32px;
                    box-shadow: 0 24px 70px rgba(0,0,0,0.28);
                }

                .home-hero__copy {
                    position: relative;
                    overflow: hidden;
                    padding: 2rem;
                    background:
                        radial-gradient(circle at top left, rgba(212,175,55,0.16), transparent 34%),
                        linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015)),
                        rgba(8,8,10,0.96);
                }

                .home-hero__copy::after {
                    content: '';
                    position: absolute;
                    right: -40px;
                    bottom: -40px;
                    width: 220px;
                    height: 220px;
                    border-radius: 28px;
                    background: linear-gradient(135deg, rgba(212,175,55,0.12), rgba(255,255,255,0.01));
                    transform: rotate(18deg);
                    opacity: 0.75;
                }

                .home-eyebrow,
                .home-card__label {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    color: var(--primary);
                    font-size: 0.76rem;
                    font-weight: 700;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                }

                .home-eyebrow {
                    padding: 0.45rem 0.75rem;
                    border-radius: 999px;
                    background: rgba(255,255,255,0.05);
                    margin-bottom: 1.15rem;
                }

                .home-hero__brand {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1rem;
                    color: rgba(255,255,255,0.72);
                }

                .home-hero__brand img {
                    width: 44px;
                    height: 44px;
                    object-fit: contain;
                    filter: drop-shadow(0 0 12px rgba(212,175,55,0.45));
                }

                .home-hero__copy h1 {
                    max-width: 780px;
                    font-size: clamp(3rem, 6.2vw, 6.2rem);
                    line-height: 0.93;
                    margin-bottom: 1.2rem;
                    letter-spacing: -0.045em;
                }

                .home-hero__copy h1 span {
                    display: block;
                    color: #e0c15c;
                }

                .home-hero__lead {
                    max-width: 680px;
                    color: rgba(255,255,255,0.74);
                    font-size: 1.08rem;
                    line-height: 1.75;
                    margin-bottom: 1.75rem;
                }

                .home-hero__actions {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    flex-wrap: wrap;
                    margin-bottom: 1.8rem;
                }

                .home-hero__primary {
                    box-shadow: 0 0 36px rgba(212,175,55,0.18);
                }

                .home-hero__secondary,
                .home-inline-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    color: #f5efe0;
                    text-decoration: none;
                    font-weight: 700;
                }

                .home-hero__secondary {
                    padding: 0.95rem 1.15rem;
                    border-radius: 999px;
                    border: 1px solid rgba(255,255,255,0.1);
                    background: rgba(255,255,255,0.04);
                }

                .home-hero__ticker {
                    position: relative;
                    z-index: 1;
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 0.85rem;
                    max-width: 760px;
                }

                .home-hero__ticker div {
                    padding: 1rem;
                    border-radius: 18px;
                    background: rgba(255,255,255,0.035);
                    border: 1px solid rgba(255,255,255,0.07);
                }

                .home-hero__ticker span {
                    display: block;
                    color: rgba(255,255,255,0.5);
                    font-size: 0.74rem;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    margin-bottom: 0.4rem;
                }

                .home-hero__ticker strong {
                    font-size: 1rem;
                }

                .home-hero__stage {
                    position: relative;
                    padding: 1.25rem;
                    display: grid;
                    grid-template-columns: 1fr;
                    grid-template-rows: auto auto auto;
                    gap: 1rem;
                    overflow: hidden;
                    min-height: 100%;
                }

                .home-stage__halo {
                    position: absolute;
                    inset: 8% 14% auto auto;
                    width: 220px;
                    height: 220px;
                    border-radius: 999px;
                    background: radial-gradient(circle, rgba(212,175,55,0.22), rgba(212,175,55,0) 72%);
                    filter: blur(10px);
                    pointer-events: none;
                }

                .home-stage__season-card,
                .home-stage__news-spotlight,
                .home-stage__corner-card {
                    position: relative;
                    z-index: 1;
                    border-radius: 24px;
                    border: 1px solid rgba(255,255,255,0.08);
                    background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02));
                }

                .home-stage__season-card {
                    padding: 1.25rem;
                    min-height: 250px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .home-stage__season-top {
                    display: flex;
                    justify-content: space-between;
                    gap: 1rem;
                    align-items: flex-start;
                }

                .home-stage__season-top h2 {
                    font-size: 1.8rem;
                    line-height: 1.02;
                }

                .home-stage__season-badge {
                    width: 54px;
                    height: 54px;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(212,175,55,0.12);
                    color: var(--primary);
                    flex-shrink: 0;
                }

                .home-stage__season-card p,
                .home-stage__news-spotlight p,
                .home-block p,
                .home-news-card p {
                    color: rgba(255,255,255,0.68);
                    line-height: 1.7;
                }

                .home-stage__season-meta {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 0.75rem;
                }

                .home-stage__season-meta div {
                    padding: 0.9rem;
                    border-radius: 18px;
                    background: rgba(0,0,0,0.24);
                }

                .home-stage__season-meta span {
                    display: block;
                    color: rgba(255,255,255,0.48);
                    font-size: 0.74rem;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    margin-bottom: 0.35rem;
                }

                .home-stage__news-spotlight {
                    padding: 1.2rem;
                }

                .home-stage__news-spotlight h3 {
                    font-size: 1.35rem;
                    line-height: 1.2;
                    margin: 0.5rem 0 0.85rem;
                }

                .home-stage__news-spotlight a {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.45rem;
                    margin-top: 0.8rem;
                    color: var(--primary);
                    text-decoration: none;
                    font-weight: 700;
                }

                .home-stage__corner-card {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem 1.15rem;
                    color: rgba(255,255,255,0.76);
                }

                .home-stage__corner-card svg {
                    color: var(--primary);
                    flex-shrink: 0;
                }

                .home-ribbon {
                    padding: 0.6rem 0 2.2rem;
                }

                .home-ribbon__track {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 1px;
                    border-radius: 22px;
                    overflow: hidden;
                    background: rgba(255,255,255,0.08);
                }

                .home-ribbon__item {
                    padding: 1rem 1.1rem;
                    background: rgba(11,11,14,0.92);
                }

                .home-ribbon__item strong {
                    display: block;
                    margin-bottom: 0.35rem;
                    color: #f3e2a6;
                }

                .home-ribbon__item span {
                    color: rgba(255,255,255,0.58);
                    font-size: 0.92rem;
                }

                .home-main-grid {
                    padding: 0 0 2.2rem;
                }

                .home-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.78fr);
                    gap: 1rem;
                    align-items: start;
                }

                .home-block {
                    border-radius: 28px;
                    border: 1px solid rgba(255,255,255,0.08);
                    background:
                        linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015)),
                        rgba(8,8,10,0.95);
                    padding: 1.5rem;
                    box-shadow: 0 18px 40px rgba(0,0,0,0.18);
                }

                .home-block h2 {
                    font-size: clamp(1.7rem, 2.5vw, 2.35rem);
                    line-height: 1.08;
                    margin: 0.65rem 0 1rem;
                }

                .home-block--manifesto {
                    min-height: 100%;
                }

                .home-block--stack {
                    display: grid;
                    gap: 1rem;
                    background: transparent;
                    border: 0;
                    padding: 0;
                    box-shadow: none;
                }

                .home-quick-link {
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr) auto;
                    gap: 1rem;
                    align-items: center;
                    padding: 1.1rem 1.2rem;
                    border-radius: 24px;
                    border: 1px solid rgba(255,255,255,0.08);
                    background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015));
                    text-decoration: none;
                    color: inherit;
                }

                .home-quick-link__icon {
                    width: 46px;
                    height: 46px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(212,175,55,0.1);
                    color: var(--primary);
                }

                .home-quick-link__body strong {
                    display: block;
                    margin-bottom: 0.3rem;
                    font-size: 1.05rem;
                }

                .home-quick-link__body span {
                    color: rgba(255,255,255,0.58);
                    font-size: 0.9rem;
                    line-height: 1.55;
                }

                .home-block--feature {
                    grid-column: 1 / -1;
                    background:
                        radial-gradient(circle at right center, rgba(212,175,55,0.12), transparent 28%),
                        linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015)),
                        rgba(8,8,10,0.95);
                }

                .home-feature-list {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 0.9rem;
                    margin-top: 1.1rem;
                }

                .home-feature-line {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.7rem;
                    padding: 1rem;
                    border-radius: 18px;
                    background: rgba(255,255,255,0.03);
                }

                .home-feature-line svg {
                    color: var(--primary);
                    flex-shrink: 0;
                    margin-top: 0.1rem;
                }

                .home-feature-line span {
                    color: rgba(255,255,255,0.68);
                    line-height: 1.6;
                }

                .home-news-section {
                    padding: 0 0 4.5rem;
                }

                .home-section-head {
                    display: flex;
                    justify-content: space-between;
                    align-items: end;
                    gap: 1rem;
                    margin-bottom: 1.35rem;
                }

                .home-section-head h2 {
                    font-size: clamp(2rem, 3.2vw, 3rem);
                    line-height: 1;
                    margin-top: 0.5rem;
                }

                .home-news-grid {
                    display: grid;
                    grid-template-columns: 1.18fr 0.82fr 0.82fr;
                    gap: 1rem;
                }

                .home-news-card {
                    text-decoration: none;
                    color: inherit;
                    border-radius: 28px;
                    overflow: hidden;
                    border: 1px solid rgba(255,255,255,0.08);
                    background:
                        linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015)),
                        rgba(8,8,10,0.95);
                    min-height: 100%;
                }

                .home-news-card--lead {
                    display: grid;
                    grid-template-rows: 260px auto;
                }

                .home-news-card__image {
                    height: 220px;
                    background: rgba(255,255,255,0.04);
                }

                .home-news-card--lead .home-news-card__image {
                    height: 260px;
                }

                .home-news-card__image img,
                .home-news-card__fallback {
                    width: 100%;
                    height: 100%;
                }

                .home-news-card__image img {
                    object-fit: cover;
                }

                .home-news-card__fallback {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: rgba(255,255,255,0.18);
                }

                .home-news-card__body {
                    padding: 1.25rem;
                }

                .home-news-card h3 {
                    font-size: 1.2rem;
                    line-height: 1.2;
                    margin: 0.6rem 0 0.8rem;
                }

                .home-news-card--lead h3 {
                    font-size: 1.55rem;
                }

                .home-news-empty {
                    grid-column: 1 / -1;
                    padding: 2rem;
                    border-radius: 28px;
                    border: 1px solid rgba(255,255,255,0.08);
                    background: rgba(255,255,255,0.03);
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    color: rgba(255,255,255,0.62);
                }

                @media (max-width: 1100px) {
                    .home-hero__shell,
                    .home-grid,
                    .home-news-grid {
                        grid-template-columns: 1fr;
                    }

                    .home-feature-list {
                        grid-template-columns: 1fr;
                    }

                    .home-block--feature {
                        grid-column: auto;
                    }
                }

                @media (max-width: 720px) {
                    .home-hero {
                        padding-top: 1.2rem;
                    }

                    .home-hero__copy,
                    .home-hero__stage,
                    .home-block,
                    .home-news-card {
                        border-radius: 24px;
                    }

                    .home-hero__copy,
                    .home-hero__stage,
                    .home-block {
                        padding: 1.2rem;
                    }

                    .home-hero__copy h1 {
                        font-size: 2.7rem;
                    }

                    .home-hero__ticker,
                    .home-ribbon__track,
                    .home-stage__season-meta {
                        grid-template-columns: 1fr;
                    }

                    .home-section-head {
                        align-items: flex-start;
                    }

                    .home-quick-link {
                        grid-template-columns: auto minmax(0, 1fr);
                    }

                    .home-quick-link svg:last-child {
                        display: none;
                    }

                    .home-news-card__image,
                    .home-news-card--lead .home-news-card__image {
                        height: 190px;
                    }

                    .home-hero__secondary,
                    .home-inline-link {
                        font-size: 0.95rem;
                    }
                }
            `}</style>
        </div>
    );
};

const RibbonItem = ({ title, text }) => (
    <div className="home-ribbon__item">
        <strong>{title}</strong>
        <span>{text}</span>
    </div>
);

const QuickLink = ({ to, icon, title, text }) => (
    <Link to={to} className="home-quick-link">
        <div className="home-quick-link__icon">{icon}</div>
        <div className="home-quick-link__body">
            <strong>{title}</strong>
            <span>{text}</span>
        </div>
        <ArrowRight size={18} color="var(--primary)" />
    </Link>
);

const FeatureLine = ({ icon, text }) => (
    <div className="home-feature-line">
        {icon}
        <span>{text}</span>
    </div>
);

const stripHtml = (value = '') => String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const truncate = (value = '', length = 120) => {
    if (value.length <= length) return value;
    return `${value.slice(0, length).trim()}...`;
};

export default Home;
