import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:7052/api'

export default function RegisterPage({ onSuccess }) {
    const [form, setForm] = useState({
        nome: '',
        cpf: '',
        dataNascimento: '',
        senha: '',
        confirmarSenha: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm((f) => ({ ...f, [name]: value }))
    }

    const submit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data?.error || 'Falha no registro')
            localStorage.setItem('token', data.token)
            onSuccess?.(data.user)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container py-4" style={{ maxWidth: 520 }}>
            <h2 className="mb-3">Criar conta</h2>
            <form onSubmit={submit} noValidate>
                <div className="mb-3">
                    <label className="form-label">Nome completo</label>
                    <input
                        name="nome"
                        className="form-control"
                        value={form.nome}
                        onChange={handleChange}
                        required
                    />
                </div>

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
                    <div className="form-text">Informe 11 dígitos.</div>
                </div>

                <div className="mb-3">
                    <label className="form-label">Data de nascimento</label>
                    <input
                        type="date"
                        name="dataNascimento"
                        className="form-control"
                        value={form.dataNascimento}
                        onChange={handleChange}
                        required
                    />
                    <div className="form-text">Formato: YYYY-MM-DD</div>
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

                <div className="mb-3">
                    <label className="form-label">Repetir senha</label>
                    <input
                        type="password"
                        name="confirmarSenha"
                        className="form-control"
                        value={form.confirmarSenha}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <button className="btn btn-primary w-100" disabled={loading}>
                    {loading ? 'Criando...' : 'Criar conta'}
                </button>
            </form>
        </div>
    )
}
