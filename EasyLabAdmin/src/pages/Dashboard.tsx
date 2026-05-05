import { useEffect, useState } from 'react';
import { Droplets, ListChecks, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Shell from '../components/Shell';
import api from '../api';

interface Requirement {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  isActive: boolean;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any>('/requirements/admin')
      .then(r => {
        const data = r.data.data || r.data;
        setRequirements(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const active = requirements.filter(r => r.isActive);
  const inactive = requirements.filter(r => !r.isActive);
  const recent = [...requirements].reverse().slice(0, 5);

  return (
    <Shell title="Dashboard" subtitle="Resumen del panel de administración">
      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--brand)' }}>
          <div className="stat-label">Total Requisitos</div>
          <div className="stat-value">{loading ? '—' : requirements.length}</div>
          <div className="stat-sub">Base de datos</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="stat-label">Activos</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{loading ? '—' : active.length}</div>
          <div className="stat-sub">Visibles en la app</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--text-3)' }}>
          <div className="stat-label">Inactivos</div>
          <div className="stat-value" style={{ color: 'var(--text-3)' }}>{loading ? '—' : inactive.length}</div>
          <div className="stat-sub">Ocultos en la app</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--info)' }}>
          <div className="stat-label">Categorías</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            {loading ? '—' : new Set(requirements.map(r => r.category)).size}
          </div>
          <div className="stat-sub">Tipos distintos</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Quick actions */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontWeight: 700, fontSize: 15 }}>Acciones Rápidas</div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              id="dash-go-requirements"
              className="btn btn-primary"
              onClick={() => navigate('/requirements')}
              style={{ justifyContent: 'space-between' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ListChecks size={16} /> Gestionar Requisitos
              </span>
              <ArrowRight size={16} />
            </button>
            <div style={{ padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>
              <Droplets size={14} style={{ display: 'inline', marginRight: 6, color: 'var(--brand)' }} />
              Los cambios en requisitos se reflejan <strong>en tiempo real</strong> en la app móvil EasyLab-V2.
            </div>
          </div>
        </div>

        {/* Recent items */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontWeight: 700, fontSize: 15 }}>Últimos Requisitos</div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/requirements')}>Ver todos</button>
          </div>
          <div style={{ padding: '8px 0' }}>
            {loading ? (
              <div className="page-loading" style={{ padding: '24px 0' }}>
                <div className="spinner" />
              </div>
            ) : recent.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <p>Sin datos aún</p>
              </div>
            ) : recent.map(r => (
              <div key={r.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 24px', borderBottom: '1px solid var(--border)'
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{r.category}</div>
                </div>
                {r.isActive
                  ? <CheckCircle size={16} color="var(--success)" />
                  : <XCircle size={16} color="var(--text-3)" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
