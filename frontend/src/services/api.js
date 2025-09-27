const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:7052/api';

/** Lê o token salvo (login/registro) do localStorage. */
export function getToken() {
    return localStorage.getItem('token') || '';
};

/** Cabeçalhos padrão (JSON) com Bearer Token quando existir. */
export function authHeaders() {
    const token = getToken();
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
};

/** Helpers de requisição. Lançam erro quando !res.ok, já com mensagem do backend. */
export async function apiGet(path) {
    const res = await fetch(`${API_URL}${path}`, { headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Falha na requisição GET');
    return data;
};

export async function apiPost(path, body) {
    const res = await fetch(`${API_URL}${path}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Falha na requisição POST');
    return data;
};

export async function apiPut(path, body) {
    const res = await fetch(`${API_URL}${path}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Falha na requisição PUT');
    return data;
};
