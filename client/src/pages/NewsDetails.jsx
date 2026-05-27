import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Calendar, ArrowLeft, Share2 } from 'lucide-react';
import newsService from '../services/newsService';

const NewsDetails = () => {
    const { t, i18n } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        newsService.getDetails(id)
            .then((data) => {
                setItem(data);
                setLoading(false);

                if (data?.path && data.path !== `/news/${id}`) {
                    navigate(data.path, { replace: true });
                }
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [id, navigate]);

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(i18n.language === 'es' ? 'es-ES' : 'en-US', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    if (loading) {
        return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>{t('news.loading_detail', 'Cargando detalle de la noticia...')}</div>;
    }

    if (!item) {
        return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>{t('news.not_found', 'Noticia no encontrada')}</div>;
    }

    const canonicalUrl = `https://www.badajozchampionsleague.com${item.path || `/news/${id}`}`;
    const plainText = (item.contenido || '').replace(/<[^>]*>?/gm, '').trim();
    const description = plainText.substring(0, 160);

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem', maxWidth: '900px' }}>
            <Helmet>
                <title>{item.titulo} | Noticias Liga BCL</title>
                <meta name="description" content={description} />
                <link rel="canonical" href={canonicalUrl} />
                <meta property="og:type" content="article" />
                <meta property="og:title" content={`${item.titulo} | Liga BCL`} />
                <meta property="og:description" content={description} />
                {item.imagen_url && <meta property="og:image" content={item.imagen_url} />}
                <meta property="og:site_name" content="Liga Profesional BCL" />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={item.titulo} />
                <meta name="twitter:description" content={plainText.substring(0, 120)} />
                {item.imagen_url && <meta name="twitter:image" content={item.imagen_url} />}
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'NewsArticle',
                        headline: item.titulo,
                        datePublished: item.created_at,
                        image: item.imagen_url || undefined,
                        mainEntityOfPage: canonicalUrl,
                        author: { '@type': 'Organization', name: 'Liga Profesional BCL' },
                        publisher: {
                            '@type': 'Organization',
                            name: 'Liga Profesional BCL',
                            logo: { '@type': 'ImageObject', url: 'https://www.badajozchampionsleague.com/logo.png' }
                        },
                        description
                    })}
                </script>
            </Helmet>

            <Link to="/news" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', textDecoration: 'none', marginBottom: '2rem' }}>
                <ArrowLeft size={18} /> {t('news.back_to_wall', 'Volver al muro')}
            </Link>

            <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', height: '400px', marginBottom: '3rem', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
                <img
                    src={item.imagen_url || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=1200'}
                    alt={item.titulo}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '3rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.9))' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', marginBottom: '1rem', fontWeight: 'bold' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Calendar size={16} />
                            {formatDate(item.created_at)}
                        </span>
                    </div>
                    <h1 style={{ fontSize: '3rem', margin: 0, lineHeight: '1.1' }}>{item.titulo}</h1>
                </div>
            </div>

            <div className="card" style={{ padding: '3rem', fontSize: '1.15rem', lineHeight: '1.8', color: '#e2e8f0' }}>
                <div dangerouslySetInnerHTML={{ __html: (item.contenido || '').replace(/\n/g, '<br/>') }} />

                <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {t('news.author_label', 'Publicado por Administracion')}
                    </div>
                    <button
                        className="btn"
                        style={{ background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        onClick={() => {
                            if (navigator.share) {
                                navigator.share({ title: item.titulo, url: window.location.href });
                            } else {
                                navigator.clipboard.writeText(window.location.href);
                                alert(t('news.copied', 'Enlace copiado al portapapeles'));
                            }
                        }}
                    >
                        <Share2 size={18} /> {t('news.share', 'Compartir')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NewsDetails;
