import React, { useState, useRef } from 'react';
import { Upload, X, Check, Loader2 } from 'lucide-react';

const ImageUpload = ({ folderType, currentUrl, onUploadSuccess }) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Basic validation
        if (!file.type.startsWith('image/')) {
            setError('Por favor, selecciona una imagen.');
            return;
        }

        if (file.size > 2 * 1024 * 1024) { // 2MB
            setError('La imagen no puede pesar más de 2MB.');
            return;
        }

        setUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('image', file);
        formData.append('type', folderType);

        try {
            const res = await fetch('/api/upload.php', {
                method: 'POST',
                body: formData
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Error al subir la imagen');
            }

            if (data.success) {
                onUploadSuccess(data.url);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', background: 'rgba(0,0,0,0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {/* Preview preview */}
                <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '8px',
                    background: 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    border: '1px solid var(--border)'
                }}>
                    {currentUrl ? (
                        <img src={currentUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>No img</div>
                    )}
                </div>

                <div style={{ flex: 1 }}>
                    <input
                        type="file"
                        accept="image/png, image/jpeg, image/gif, image/webp"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        style={{
                            background: uploading ? 'var(--border)' : 'var(--primary)',
                            color: uploading ? 'var(--text-muted)' : '#000',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            cursor: uploading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.9rem',
                            fontWeight: 'bold'
                        }}
                    >
                        {uploading ? <Loader2 size={16} className="spin" /> : <Upload size={16} />}
                        {uploading ? 'Subiendo...' : 'Subir Archivo'}
                    </button>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        JPG, PNG, GIF, WEBP hasta 2MB.
                    </div>
                </div>
            </div>

            {error && <div style={{ color: 'var(--accent)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}><X size={14} /> {error}</div>}
            {currentUrl && !error && !uploading && <div style={{ color: '#34d399', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Check size={14} /> Archivo listo ({currentUrl.split('/').pop()})</div>}

            <style>{`
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default ImageUpload;
