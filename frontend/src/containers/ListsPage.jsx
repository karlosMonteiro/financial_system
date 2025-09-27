import React, { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPost } from '../services/api.js';

/**
 * Página de Listas:
 * - Cria nova lista (título + data opcional para o calendário).
 * - Lista suas listas existentes (com total calculado a partir dos itens).
 * - Dispara onOpenList(id) para abrir a lista específica (detalhes no próximo passo).
 */
export default function ListsPage({ onOpenList }) {
    const [form, setForm] = useState({ titulo: '', dateScheduled: '' });
    const [loadingCreate, setLoadingCreate] = useState(false);
    const [errorCreate, setErrorCreate] = useState('');
    const [lists, setLists] = useState([]);
    const [loadingList, setLoadingList] = useState(false);
    const [errorList, setErrorList] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const fetchLists = async () => {
        setErrorList('');
        setLoadingList(true);
        try {
            const data = await apiGet('/lists');
            setLists(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorList(err.message);
        } finally {
            setLoadingList(false);
        }
    };

    useEffect(() => {
        fetchLists();
    }, []);

    const createList = async (e) => {
        e.preventDefault();
        setErrorCreate('');
        if (!form.titulo.trim()) {
            setErrorCreate('Informe um título para a lista.');
            return;
        }
        setLoadingCreate(true);
        try {
            const payload = {
                titulo: form.titulo.trim(),
                status: 'draft',
                ...(form.dateScheduled ? { dateScheduled: form.dateScheduled } : {}),
            };
            const created = await apiPost('/lists', payload);
            setForm({ titulo: '', dateScheduled: '' });
            setLists((prev) => [created, ...prev]);
        } catch (err) {
            setErrorCreate(err.message);
        } finally {
            setLoadingCreate(false);
        }
    };

    const rows = useMemo(() => {
        return (lists || []).map((l) => {
            const total = (l.items || []).reduce((sum, it) => {
                const q = Number(it.qty || 0);
                const p = Number(it.unitPrice || 0);
                return sum + q * p;
            }, 0);
            return {
                _id: l._id,
                titulo: l.titulo,
                status: l.status,
                dateScheduled: l.dateScheduled ? String(l.dateScheduled).slice(0, 10) : '',
                total,
                createdAt: l.createdAt ? String(l.createdAt).slice(0, 10) : '',
            };
        });
    }, [lists]);

    return (
        <div className="container py-4">
            <h2 className="mb-3">Listas de Compras</h2>

            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="card-title">Criar nova lista</h5>
                    <form className="row g-3" onSubmit={createList} noValidate>
                        <div className="col-md-6">
                            <label className="form-label">Título</label>
                            <input
                                name="titulo"
                                className="form-control"
                                value={form.titulo}
                                onChange={handleChange}
                                placeholder="Ex.: Compras do mês"
                                required
                            />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Data (opcional)</label>
                            <input
                                type="date"
                                name="dateScheduled"
                                className="form-control"
                                value={form.dateScheduled}
                                onChange={handleChange}
                            />
                            <div className="form-text">Dia em que pretende/realizou a compra.</div>
                        </div>
                        <div className="col-md-2 d-flex align-items-end">
                            <button className="btn btn-primary w-100" disabled={loadingCreate}>
                                {loadingCreate ? 'Criando...' : 'Criar'}
                            </button>
                        </div>
                        {errorCreate && (
                            <div className="col-12">
                                <div className="alert alert-danger mb-0">{errorCreate}</div>
                            </div>
                        )}
                    </form>
                </div>
            </div>

            <div className="d-flex align-items-center gap-2 mb-2">
                <h5 className="mb-0">Minhas listas</h5>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchLists} disabled={loadingList}>
                    {loadingList ? 'Atualizando...' : 'Atualizar'}
                </button>
            </div>

            {errorList && <div className="alert alert-danger">{errorList}</div>}

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>Título</th>
                            <th>Status</th>
                            <th>Data</th>
                            <th className="text-end">Total (R$)</th>
                            <th>Criada em</th>
                            <th style={{ width: 1 }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r._id}>
                                <td>{r.titulo}</td>
                                <td>
                                    <span className="badge text-bg-light">{r.status}</span>
                                </td>
                                <td>{r.dateScheduled || '-'}</td>
                                <td className="text-end">{r.total.toFixed(2)}</td>
                                <td>{r.createdAt}</td>
                                <td>
                                    <button
                                        className="btn btn-sm btn-outline-primary"
                                        onClick={() => onOpenList?.(r._id)}
                                    >
                                        Abrir
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {rows.length === 0 && !loadingList && (
                            <tr>
                                <td colSpan="6" className="text-center text-muted py-4">
                                    Nenhuma lista encontrada.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
