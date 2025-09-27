import React from 'react';
import { createRoot } from 'react-dom/client';

// Bootstrap (CSS + JS para componentes como Modal/Offcanvas)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import App from './App.jsx';

// Opcional: conferir no console a URL da API vinda do docker-compose (VITE_API_URL)
console.log('API:', import.meta.env.VITE_API_URL);

createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)
