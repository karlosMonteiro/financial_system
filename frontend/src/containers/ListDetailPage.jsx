import React, { useEffect, useMemo, useRef, useState } from 'react';
import { apiGet, apiPost, apiPut } from '../services/api.js';

/**
 * Página de detalhes de uma lista de compras:
 * - Carrega a lista pelo ID.
 * - Permite agendar no calendário (dateScheduled) e alterar status.
 * - Pesquisa/cria produtos no catálogo GLOBAL e adiciona item com qty + unitPrice.
 * - Mostra itens com total e permite remover.
 */
export default function ListDetailsPage({ listId, onBack }) {
    const [list, setList] = useState(null);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState('');

    const [status, setStatus] = useState('draft');
    const [dateScheduled, setDateScheduled] = useState('');

    // Busca de produtos (catálogo global)
    const [search, setSearch] = useState('');
    const [results, setResults] = useState([]);
    const [searchErr, setSearchErr] = useState('');
    const [searchLoading, setSearchLoading] = useState(false);

    // Modal "Adicionar Item"
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [qty, setQty] = useState('1');
    const [unitPrice, setUnitPrice] = useState('0');
    const modalRef = useRef(null);
    const modalInstance = useRef(null);

    const total = useMemo(() => {
        if (!list?.items) return 0;
        return list.items.reduce((sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
    }, [list]);

    useEffect(() => {
        if (!listId) return;
        const load = async () => {
            setErr('');
            setLoading(true);
            try {
                const data = await apiGet(`/lists/${listId}`);
                setList(data);
                setStatus(data.status || 'draft');
                setDateScheduled(data.dateScheduled ? String(data.dateScheduled).slice(0, 10) : '');
            } catch (e) {
                setErr(e.message);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [listId]);

    useEffect(() => {
        // Prepara instancia do modal Bootstrap quando elemento estiver no DOM
        if (modalRef.current && !modalInstance.current && window.bootstrap?.Modal) {
            modalInstance.current = new window.bootstrap.Modal(modalRef.current, { backdrop: 'static' });
        }
    }, [modalRef.current]);

    const refresh = async () => {
        try {
            const data = await apiGet(`/lists/${listId}`);
            setList(data);
        } catch (e) {
            setErr(e.message);
        }
    };

    const saveSet = async (payloadSet) => {
        try {
            await apiPut(`/lists/${listId}`, { set: payloadSet });
            await refresh();
        } catch (e) {
            setErr(e.message);
        }
    };

    const onChangeStatus = async (e) => {
        const newStatus = e.target.value;
        setStatus(newStatus);
        await saveSet({ status: newStatus });
    };

    const onChangeDate = async (e) => {
        const d = e.target.value;
        setDateScheduled(d);
        await saveSet({ dateScheduled: d || null });
    };

    const doSearch = async (e) => {
        e?.preventDefault?.();
        setSearchErr('');
        setResults([]);
        if (!search.trim()) return;
        setSearchLoading(true);
        try {
            const items = await apiGet(`/products?search=${encodeURIComponent(search.trim())}`);
            setResults(Array.isArray(items) ? items : []);
        } catch (e) {
            setSearchErr(e.message);
        } finally {
            setSearchLoading(false);
        }
    };

    const createProduct = async () => {
        if (!search.trim()) {
            setSearchErr('Digite um nome de produto.');
            return;
        }
        setSearchErr('');
        try {
            const created = await apiPost('/products', { nome: search.trim() });
            setResults([created, ...results]);
        } catch (e) {
            setSearchErr(e.message);
        }
    };

    const openAddItem = (product) => {
        setSelectedProduct(product);
        setQty('1');
        setUnitPrice('0');
        if (modalInstance.current) {
            modalInstance.current.show();
        }
    };

    const confirmAddItem = async () => {
        if (!selectedProduct?._id) return;
        const q = Number(qty);
        const p = Number(unitPrice);
        if (!(q > 0)) {
            alert('Quantidade deve ser maior que zero.');
            return;
        }
        if (!(p >= 0)) {
            alert('Preço por unidade inválido.');
            return;
        }
        try {
            await apiPut(`/lists/${listId}`, {
                upsertItem: {
                    productId: selectedProduct._id,
                    qty: q,
                    unitPrice: p,
                    nomeProdutoSnapshot: selectedProduct.nome,
                },
            });
            if (modalInstance.current) modalInstance.current.hide();
            await refresh();
        } catch (e) {
            alert(e.message);
        }
    };

    const removeItem = async (productId) => {
        if (!confirm('Remover este item da lista?')) return;
        try {
            await apiPut(`/lists/${listId}`, { removeItem: { productId } });
            await refresh();
        } catch (e) {
            alert(e.message);
        }
    };

    if (loading) {
        return (
            <div className="container py-4">
                <button className="btn btn-link px-0 mb-3" onClick={onBack}>← Voltar</button>
                <div>Carregando...</div>
            </div>
        );
    }

    if (err) {
        return (
            <div className="container py-4">
                <button className="btn btn-link px-0 mb-3" onClick={onBack}>← Voltar</button>
                <div className="alert alert-danger">{err}</div>
            </div>
        );
    }

    if (!list) return null;

    return (
        <div className="container py-4">
            <button className="btn btn-link px-0 mb-3" onClick={onBack}>← Voltar</button>
            <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
                <h3 className="mb-2">{list.titulo}</h3>
                <div className="d-flex gap-2">
                    <div>
                        <label className="form-label mb-1">Status</label>
                        <select className="form-select" value={status} onChange={onChangeStatus}>
                            <option value="draft">draft</option>
                            <option value="planned">planned</option>
                            <option value="purchased">purchased</option>
                            <option value="archived">archived</option>
                        </select>
                    </div>
                    <div>
                        <label className="form-label mb-1">Data</label>
                        <input
                            type="date"
                            className="form-control"
                            value={dateScheduled}
                            onChange={onChangeDate}
                        />
                    </div>
                </div>
            </div>

            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="card-title">Adicionar itens</h5>
                    <form className="row g-2" onSubmit={doSearch}>
                        <div className="col-md-6">
                            <input
                                className="form-control"
                                placeholder="Buscar produto (ex.: Arroz 5kg)"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="col-md-6 d-flex gap-2">
                            <button className="btn btn-outline-secondary" type="submit" disabled={searchLoading}>
                                {searchLoading ? 'Buscando...' : 'Buscar'}
                            </button>
                            <button type="button" className="btn btn-primary" onClick={createProduct}>
                                Criar produto com este nome
                            </button>
                        </div>
                    </form>
                    {searchErr && <div className="alert alert-danger mt-3 mb-0">{searchErr}</div>}

                    {results.length > 0 && (
                        <div className="table-responsive mt-3">
                            <table className="table table-sm align-middle">
                                <thead>
                                    <tr>
                                        <th>Produto</th>
                                        <th style={{ width: 1 }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map((p) => (
                                        <tr key={p._id}>
                                            <td>{p.nome}</td>
                                            <td>
                                                <button className="btn btn-sm btn-outline-primary" onClick={() => openAddItem(p)}>
                                                    Adicionar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <div className="d-flex align-items-center justify-content-between mb-2">
                <h5 className="mb-0">Itens da lista</h5>
                <div className="fs-5">
                    Total: <strong>R$ {total.toFixed(2)}</strong>
                </div>
            </div>

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>Produto</th>
                            <th className="text-end">Qtd</th>
                            <th className="text-end">Preço unit. (R$)</th>
                            <th className="text-end">Subtotal (R$)</th>
                            <th style={{ width: 1 }}></th>
                        </tr>
                    </thead>
                    <tbody>
                        {(list.items || []).map((it) => {
                            const pid = it.productId?._id || it.productId;
                            const name = it.nomeProdutoSnapshot || '-';
                            const subtotal = Number(it.qty || 0) * Number(it.unitPrice || 0);
                            return (
                                <tr key={String(pid)}>
                                    <td>{name}</td>
                                    <td className="text-end">{Number(it.qty).toLocaleString('pt-BR')}</td>
                                    <td className="text-end">{Number(it.unitPrice).toFixed(2)}</td>
                                    <td className="text-end">{subtotal.toFixed(2)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => removeItem(pid)}>
                                            Remover
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {(!list.items || list.items.length === 0) && (
                            <tr>
                                <td colSpan="5" className="text-center text-muted py-4">Sem itens ainda.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal: Adicionar Item */}
            <div className="modal" tabIndex="-1" ref={modalRef}>
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">
                                Adicionar item: {selectedProduct?.nome || ''}
                            </h5>
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => modalInstance.current?.hide()}
                                aria-label="Close"
                            ></button>
                        </div>
                        <div className="modal-body">
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">Quantidade</label>
                                    <input
                                        type="number"
                                        step="0.0001"
                                        min="0.0001"
                                        className="form-control"
                                        value={qty}
                                        onChange={(e) => setQty(e.target.value)}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label">Preço por unidade (R$)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        className="form-control"
                                        value={unitPrice}
                                        onChange={(e) => setUnitPrice(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-secondary" onClick={() => modalInstance.current?.hide()}>
                                Cancelar
                            </button>
                            <button type="button" className="btn btn-primary" onClick={confirmAddItem}>
                                Adicionar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
