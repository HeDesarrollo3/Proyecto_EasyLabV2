import { useEffect, useState, useCallback } from 'react';
import { Send, Bell, History, Loader2, CheckCircle } from 'lucide-react';
import Shell from '../components/Shell';
import api from '../api';

interface Log { id: number; title: string; body: string; sentAt: string; target: string; }

export default function NotificationsPage() {
  const [history, setHistory] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', target: 'ALL' });
  const [success, setSuccess] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<any>('/notifications/history');
      const data = response.data.data || response.data;
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm('¿Estás seguro de enviar esta notificación a TODOS los usuarios?')) return;
    
    setSending(true);
    try {
      await api.post('/notifications/send', form);
      setForm({ title: '', body: '', target: 'ALL' });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
      load();
    } finally {
      setSending(false);
    }
  };

  return (
    <Shell title="Mensajería Masiva" subtitle="Envía anuncios y notificaciones push a los donantes">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
        {/* Composer */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontWeight: 700 }}><Send size={16} inline /> Redactar Mensaje</div>
          </div>
          <form onSubmit={handleSend} className="card-body">
            {success && (
              <div className="alert alert-success" style={{ marginBottom: 16 }}>
                <CheckCircle size={16} /> Notificación enviada con éxito.
              </div>
            )}
            <div className="form-group">
              <label>Título del Anuncio</label>
              <input 
                type="text" 
                placeholder="Ej: ¡Hoy gran jornada de donación!" 
                value={form.title} 
                onChange={e => setForm({...form, title: e.target.value})} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Contenido del Mensaje</label>
              <textarea 
                rows={4} 
                placeholder="Describe la noticia o el aviso importante..." 
                value={form.body} 
                onChange={e => setForm({...form, body: e.target.value})} 
                required
                style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface-1)', color: 'var(--text-1)' }}
              />
            </div>
            <div className="form-group">
              <label>Destinatarios</label>
              <select value={form.target} onChange={e => setForm({...form, target: e.target.value})}>
                <option value="ALL">Todos los usuarios registrados</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 12 }} disabled={sending}>
              {sending ? <Loader2 className="spinner" size={18} /> : <Bell size={18} />} Enviar Notificación
            </button>
            <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 16, textAlign: 'center' }}>
              Nota: El envío masivo puede tardar unos segundos en procesarse por completo.
            </p>
          </form>
        </div>

        {/* History */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontWeight: 700 }}><History size={16} inline /> Historial de Envíos</div>
          </div>
          <div style={{ maxHeight: 500, overflowY: 'auto' }}>
            {loading ? <div className="page-loading"><div className="spinner" /></div> : (
              history.map(log => (
                <div key={log.id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{log.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{new Date(log.sentAt).toLocaleString()}</div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>{log.body}</div>
                  <div style={{ marginTop: 8 }}>
                    <span className="badge badge-blue" style={{ fontSize: 9 }}>Para: {log.target}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
