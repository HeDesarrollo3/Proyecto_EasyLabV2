import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon, ExternalLink, Save, X, Loader2 } from 'lucide-react';
import Shell from '../components/Shell';
import api, { API_BASE_URL } from '../api';

interface Banner {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
  order: number;
}

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState({ title: '', linkUrl: '', order: 0, isActive: true });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<any>('/banners/admin');
      const data = response.data.data || response.data;
      setBanners(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading banners:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openModal = (b: Banner | null = null) => {
    setEditing(b);
    setForm(b ? { title: b.title, linkUrl: b.linkUrl || '', order: b.order, isActive: b.isActive } : { title: '', linkUrl: '', order: 0, isActive: true });
    setFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('linkUrl', form.linkUrl);
      formData.append('order', form.order.toString());
      formData.append('isActive', form.isActive.toString());
      if (file) formData.append('image', file);

      if (editing) {
        await api.patch(`/banners/${editing.id}`, form); // Note: patch doesn't handle files here unless I change logic, but title/order update is fine
      } else {
        await api.post('/banners', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      load();
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este banner?')) return;
    await api.delete(`/banners/${id}`);
    load();
  };

  return (
    <Shell title="Publicidad y Banners" subtitle="Administra las imágenes que aparecen en la app móvil">
      <div className="card">
        <div className="card-header">
          <div style={{ fontWeight: 700 }}>Listado de Banners</div>
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}>
            <Plus size={16} /> Agregar Banner
          </button>
        </div>
        
        <div className="table-wrap">
          {loading ? (
            <div className="page-loading"><div className="spinner" /></div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Imagen</th>
                  <th>Título</th>
                  <th>Orden</th>
                  <th>Estado</th>
                  <th style={{ width: 100 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {banners.map(b => (
                  <tr key={b.id}>
                    <td>
                      <img 
                        src={`${API_BASE_URL}${b.imageUrl}`} 
                        alt={b.title} 
                        style={{ width: 120, height: 60, objectFit: 'cover', borderRadius: 8, background: 'var(--surface-2)' }} 
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.title}</div>
                      {b.linkUrl && <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{b.linkUrl}</div>}
                    </td>
                    <td>{b.order}</td>
                    <td>
                      <span className={`badge ${b.isActive ? 'badge-green' : 'badge-slate'}`}>
                        {b.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-icon" onClick={() => openModal(b)}><Pencil size={14} /></button>
                        <button className="btn btn-danger btn-icon" onClick={() => handleDelete(b.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>{editing ? 'Editar Banner' : 'Nuevo Banner'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Título del Banner</label>
                  <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                {!editing && (
                  <div className="form-group">
                    <label>Imagen del Banner (Recomendado: 1024x512 - 2:1)</label>
                    <div className="file-upload-zone" style={{ border: '2px dashed var(--border)', borderRadius: 12, padding: 16, textAlign: 'center', cursor: 'pointer' }} onClick={() => document.getElementById('banner-input')?.click()}>
                      {file ? (
                        <div style={{ position: 'relative' }}>
                          <img src={URL.createObjectURL(file)} style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />
                          <div style={{ fontSize: 11, marginTop: 8, color: 'var(--text-2)' }}>{file.name} ({(file.size / 1024).toFixed(1)} KB)</div>
                        </div>
                      ) : (
                        <div style={{ padding: 20 }}>
                          <ImageIcon size={32} style={{ color: 'var(--text-3)', marginBottom: 8 }} />
                          <div style={{ fontSize: 13, color: 'var(--text-2)' }}>Haz clic para seleccionar imagen</div>
                        </div>
                      )}
                    </div>
                    <input id="banner-input" type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} required style={{ display: 'none' }} />
                  </div>
                )}
                <div className="form-group">
                  <label>Enlace (URL opcional)</label>
                  <input type="text" value={form.linkUrl} onChange={e => setForm({...form, linkUrl: e.target.value})} placeholder="https://..." />
                </div>
                <div className="form-group">
                  <label>Orden de visualización</label>
                  <input type="number" value={form.order} onChange={e => setForm({...form, order: parseInt(e.target.value) || 0})} />
                </div>
                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label style={{ marginBottom: 0 }}>Activo</label>
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <Loader2 className="spinner" size={16} /> : <Save size={16} />} Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}
