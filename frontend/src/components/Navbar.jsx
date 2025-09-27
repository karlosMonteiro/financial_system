import React, { useState } from 'react'

// Componentes “presentational”
import Navbar from './components/Navbar.jsx'

// Páginas (containers)
import Home from './containers/Home.jsx'
import RegisterPage from './containers/RegisterPage.jsx'
import LoginPage from './containers/LoginPage.jsx'

export default function App() {
    const [route, setRoute] = useState('home')
    const [user, setUser] = useState(null)

    const go = (r) => (e) => {
        e?.preventDefault?.()
        setRoute(r)
    }

    const handleAuthSuccess = (u) => {
        setUser(u)
        setRoute('home')
    }

    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
        setRoute('home')
    }

    return (
        <>
            <Navbar user={user} onGo={go} onLogout={logout} />

            {route === 'home' && <Home />}

            {route === 'register' && (
                <RegisterPage onSuccess={handleAuthSuccess} />
            )}

            {route === 'login' && (
                <LoginPage onSuccess={handleAuthSuccess} />
            )}
        </>
    )
}