import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { BookOpen, Clock3 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rulesService from '../services/rulesService';

const Rules = () => {
    const [rule, setRule] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        rulesService.getPublicRules()
            .then((data) => {
                setRule(data);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setLoading(false);
            });
    }, []);

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <Helmet>
                <title>Normas del campeonato | Liga BCL</title>
                <meta name="description" content="Consulta las normas oficiales del campeonato de la Liga BCL." />
                <link rel="canonical" href="https://www.badajozchampionsleague.com/rules" />
            </Helmet>

            <div className="glass" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.15), rgba(255,255,255,0.04))' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen color="var(--primary)" />
                    </div>
                    <div>
                        <h1 className="title-gradient" style={{ margin: 0, fontSize: '2.4rem' }}>{rule?.titulo || 'Normas del campeonato'}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                            <Clock3 size={16} />
                            <span>{rule?.updated_at ? `Actualizado: ${new Date(rule.updated_at).toLocaleString()}` : 'Sin fecha de actualizacion'}</span>
                        </div>
                    </div>
                </div>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>Consulta aqui el reglamento oficial y las condiciones de participacion del campeonato.</p>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
                {loading && <p>Cargando normas...</p>}
                {!loading && !rule && <p>No se pudieron cargar las normas.</p>}
                {!loading && rule && (
                    <div className="rules-markdown">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                h1: ({ children }) => <h1 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '2rem' }}>{children}</h1>,
                                h2: ({ children }) => <h2 style={{ marginTop: '2rem', marginBottom: '0.75rem', fontSize: '1.5rem' }}>{children}</h2>,
                                h3: ({ children }) => <h3 style={{ marginTop: '1.5rem', marginBottom: '0.5rem', fontSize: '1.2rem' }}>{children}</h3>,
                                p: ({ children }) => <p style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)', lineHeight: 1.75 }}>{children}</p>,
                                ul: ({ children }) => <ul style={{ margin: '0 0 1rem 1.25rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>{children}</ul>,
                                ol: ({ children }) => <ol style={{ margin: '0 0 1rem 1.25rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>{children}</ol>,
                                li: ({ children }) => <li style={{ marginBottom: '0.35rem' }}>{children}</li>,
                                strong: ({ children }) => <strong style={{ color: 'white' }}>{children}</strong>,
                                a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>{children}</a>,
                                blockquote: ({ children }) => (
                                    <blockquote style={{ margin: '1rem 0', padding: '0.75rem 1rem', borderLeft: '4px solid var(--primary)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }}>
                                        {children}
                                    </blockquote>
                                ),
                                code: ({ inline, children }) => inline
                                    ? <code style={{ background: 'rgba(255,255,255,0.08)', padding: '0.15rem 0.35rem', borderRadius: '6px' }}>{children}</code>
                                    : <code style={{ display: 'block', background: 'rgba(0,0,0,0.35)', padding: '1rem', borderRadius: '12px', overflowX: 'auto' }}>{children}</code>,
                                table: ({ children }) => <div style={{ overflowX: 'auto', marginBottom: '1rem' }}><table style={{ width: '100%', borderCollapse: 'collapse' }}>{children}</table></div>,
                                th: ({ children }) => <th style={{ textAlign: 'left', padding: '0.75rem', borderBottom: '1px solid var(--border)', color: 'white' }}>{children}</th>,
                                td: ({ children }) => <td style={{ padding: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>{children}</td>
                            }}
                        >
                            {rule.contenido || ''}
                        </ReactMarkdown>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Rules;
