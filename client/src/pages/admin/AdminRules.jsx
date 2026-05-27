import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import adminService from '../../services/adminService';

const AdminRules = () => {
    const { t } = useTranslation();
    const [form, setForm] = useState({ titulo: 'Normas del campeonato', contenido: '' });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        adminService.getRules()
            .then((data) => setForm({
                titulo: data?.titulo || 'Normas del campeonato',
                contenido: data?.contenido || ''
            }))
            .catch((error) => console.error(error));
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setMessage('');

        try {
            const response = await adminService.saveRules(form);
            setMessage(response.message || t('admin.rules.save_success'));
        } catch (error) {
            setMessage(error.message || t('admin.rules.save_error'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="container animate-fade-in" style={{ padding: '2rem' }}>
            <Link to="/admin/dashboard" style={{ marginBottom: '2rem', display: 'block', color: 'var(--text-muted)' }}>&larr; {t('admin.rules.back')}</Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen color="var(--primary)" />
                </div>
                <div>
                    <h1 className="title-gradient" style={{ margin: 0 }}>{t('admin.rules.title')}</h1>
                    <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0' }}>{t('admin.rules.subtitle')}</p>
                </div>
            </div>

            <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                <input
                    className="input-dark"
                    value={form.titulo}
                    onChange={(e) => setForm((current) => ({ ...current, titulo: e.target.value }))}
                    placeholder={t('admin.rules.title_placeholder')}
                />
                <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {t('admin.rules.markdown_help')}
                </div>
                <textarea
                    className="input-dark"
                    value={form.contenido}
                    onChange={(e) => setForm((current) => ({ ...current, contenido: e.target.value }))}
                    placeholder={t('admin.rules.content_placeholder')}
                    rows={18}
                    style={{ resize: 'vertical', width: '100%' }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <span style={{ color: message.includes('No se') ? 'var(--accent)' : 'var(--text-muted)' }}>{message}</span>
                    <button className="btn btn-primary" type="submit" disabled={saving}>
                        <Save size={18} /> {saving ? t('admin.rules.saving') : t('admin.rules.save')}
                    </button>
                </div>
            </form>

            <style>{`
                .input-dark {
                    padding: 0.85rem 1rem;
                    border-radius: 10px;
                    border: 1px solid var(--border);
                    background: rgba(0,0,0,0.28);
                    color: white;
                    outline: none;
                }
                .input-dark:focus {
                    border-color: var(--primary);
                }
            `}</style>
        </div>
    );
};

export default AdminRules;
