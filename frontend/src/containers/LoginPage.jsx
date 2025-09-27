import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:7052/api';

export default function LoginPage({ onSuccess }) {
    const [form, setForm] = useState({ cpf: '', senha: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const submit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || 'Falha no login');
            localStorage.setItem('token', data.token);
            onSuccess?.(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-4" style={{ maxWidth: 420 }}>
            <h2 className="mb-3">Entrar</h2>
            <form onSubmit={submit} noValidate>
                <div className="mb-3">
                    <label className="form-label">CPF</label>
                    <input
                        name="cpf"
                        className="form-control"
                        inputMode="numeric"
                        placeholder="somente números"
                        value={form.cpf}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Senha</label>
                    <input
                        type="password"
                        name="senha"
                        className="form-control"
                        value={form.senha}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <button className="btn btn-primary w-100" disabled={loading}>
                    {loading ? 'Entrando...' : 'Entrar'}
                </button>
            </form>
        </div>
    );
}
