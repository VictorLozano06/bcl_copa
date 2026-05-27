import React, { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { Download, X, AlertCircle, Loader2 } from 'lucide-react';

const InstagramShareCard = ({ match, onClose }) => {
    const cardRef = useRef();
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState(null);

    // Debug log
    useEffect(() => {
        console.log("InstagramShareCard data:", match);
    }, [match]);

    if (!match) return null;

    // Ajustamos las keys según lo que devuelve match_mgmt.php
    const local_nombre = match.local_nombre || 'Local';
    const visit_nombre = match.visit_nombre || 'Visitante';
    const local_escudo = match.local_escudo;
    const visit_escudo = match.visit_escudo;
    const goles_local = match.goles_local ?? 0;
    const goles_visitante = match.goles_visitante ?? 0;
    const eventos = match.eventos || [];
    const temporada = match.temporada_nombre || 'BCL CHAMPIONS';
    const jornada = match.jornada || '';
    const ronda = match.ronda || '';

    const downloadImage = async () => {
        if (!cardRef.current || generating) return;

        setGenerating(true);
        setError(null);

        try {
            // Esperar un poco para asegurar renderizado
            await new Promise(r => setTimeout(r, 600));

            const canvas = await html2canvas(cardRef.current, {
                scale: 2,
                logging: true,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#0f172a',
                imageTimeout: 5000,
            });

            const link = document.createElement('a');
            link.download = `BCL_${local_nombre}_vs_${visit_nombre}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            setGenerating(false);
        } catch (err) {
            console.error("Error html2canvas:", err);
            setError("No se pudo generar la imagen. Esto suele pasar por bloqueos de seguridad del navegador con las imágenes externas.");
            setGenerating(false);
        }
    };

    const localScorers = eventos.filter(e => e.id_equipo_temporada == match.id_equipo_local && (e.tipo_evento === 'gol' || e.tipo_evento === 'autogol'));
    const visitScorers = eventos.filter(e => e.id_equipo_temporada == match.id_equipo_visitante && (e.tipo_evento === 'gol' || e.tipo_evento === 'autogol'));

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.95)',
            zIndex: 9999, // Aseguramos que esté por encima de TODO
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            overflowY: 'auto'
        }}>
            <div style={{ maxWidth: '400px', width: '100%', margin: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ color: 'white', margin: 0 }}>Social Share</h3>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Formato Historia (9:16)</p>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', cursor: 'pointer', padding: '0.6rem', borderRadius: '50%' }}><X size={24} /></button>
                </div>

                {/* AREA DE CAPTURA */}
                <div style={{ padding: '4px', background: 'white', borderRadius: '4px', marginBottom: '1.5rem', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                    <div ref={cardRef} style={{
                        width: '320px',
                        height: '568px', // Mantenemos ratio 9:16 pero escalable
                        margin: '0 auto',
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                        position: 'relative',
                        padding: '2rem 1.5rem',
                        color: 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        fontFamily: "'Segoe UI', Roboto, sans-serif",
                        overflow: 'hidden'
                    }}>
                        {/* Marca de Agua / Header */}
                        <div style={{
                            background: '#3b82f6',
                            padding: '0.4rem 1.2rem',
                            borderRadius: '0 0 12px 12px',
                            position: 'absolute',
                            top: 0,
                            fontWeight: '900',
                            fontSize: '0.75rem',
                            letterSpacing: '2px',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                        }}>
                            BADAJOZ CHAMPIONS
                        </div>

                        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.7rem', opacity: 0.5, marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '2px' }}>{temporada}</div>
                            <div style={{ fontWeight: '900', color: '#3b82f6', fontSize: '1.1rem' }}>{jornada ? `JORNADA ${jornada}` : ronda.toUpperCase()}</div>
                        </div>

                        {/* Equipos y Marcador */}
                        <div style={{ width: '100%', marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {/* Local */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                    <div style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                        <img src={local_escudo} alt="" style={{ maxWidth: '80%', maxHeight: '80%', objectFit: 'contain' }} crossOrigin="anonymous" />
                                    </div>
                                    <div style={{ fontSize: '1rem', fontWeight: '900', color: '#fff' }}>{local_nombre.toUpperCase()}</div>
                                </div>
                                <div style={{ fontSize: '3rem', fontWeight: '900', fontStyle: 'italic', color: '#3b82f6' }}>{goles_local}</div>
                            </div>

                            {/* Visitante */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                    <div style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                                        <img src={visit_escudo} alt="" style={{ maxWidth: '80%', maxHeight: '80%', objectFit: 'contain' }} crossOrigin="anonymous" />
                                    </div>
                                    <div style={{ fontSize: '1rem', fontWeight: '900', color: '#fff' }}>{visit_nombre.toUpperCase()}</div>
                                </div>
                                <div style={{ fontSize: '3rem', fontWeight: '900', fontStyle: 'italic', color: '#3b82f6' }}>{goles_visitante}</div>
                            </div>
                        </div>

                        {/* Goleadores */}
                        <div style={{ width: '100%', borderTop: '1px solid rgba(59, 130, 246, 0.2)', marginTop: '2.5rem', paddingTop: '1.5rem', flex: 1 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div style={{ textAlign: 'left' }}>
                                    {localScorers.map((s, i) => (
                                        <div key={i} style={{ marginBottom: '0.3rem', fontSize: '0.7rem', fontWeight: '600', color: 'rgba(255,255,255,0.8)' }}>
                                            ⚽ {s.nombre} {s.apellido.charAt(0)}.
                                        </div>
                                    ))}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    {visitScorers.map((s, i) => (
                                        <div key={i} style={{ marginBottom: '0.3rem', fontSize: '0.7rem', fontWeight: '600', color: 'rgba(255,255,255,0.8)' }}>
                                            {s.nombre} {s.apellido.charAt(0)}. ⚽
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{ fontSize: '0.6rem', fontWeight: 'bold', opacity: 0.2, marginTop: '1rem', letterSpacing: '3px' }}>
                            WWW.BADAJOZCHAMPIONSLEAGUE.COM
                        </div>
                    </div>
                </div>

                {/* BOTONES */}
                <div style={{ display: 'grid', gap: '1rem' }}>
                    <button
                        className="btn"
                        onClick={downloadImage}
                        disabled={generating}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            background: '#3b82f6',
                            color: 'white',
                            fontWeight: 'bold',
                            padding: '1rem',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: generating ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {generating ? <><Loader2 className="animate-spin" size={20} /> Generando...</> : <><Download size={20} /> Descargar HQ PNG</>}
                    </button>

                    {error && (
                        <div style={{ display: 'flex', gap: '0.5rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: '#fca5a5', fontSize: '0.85rem', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                            <AlertCircle size={32} style={{ flexShrink: 0 }} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        onClick={onClose}
                        style={{ background: 'none', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '0.75rem', borderRadius: '8px', cursor: 'pointer' }}
                    >
                        Cerrar vista previa
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InstagramShareCard;
