import React, { useState } from 'react';

import Navbar from './components/Navbar.jsx';

import Home from './containers/Home.jsx';
import RegisterPage from './containers/RegisterPage.jsx';
import LoginPage from './containers/LoginPage.jsx';
import ListsPage from './containers/ListsPage.jsx';
import ListDetailsPage from './containers/ListDetailsPage.jsx';

export default function App() {
    const [route, setRoute] = useState('home');
    const [user, setUser] = useState(null);
    const [currentListId, setCurrentListId] = useState(null);

    const go = (r) => (e) => {
        e?.preventDefault?.();
        setRoute(r);
    };

    const handleAuthSuccess = (u) => {
        setUser(u);
        setRoute('lists'); // após login/registro, vai direto para as listas
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setCurrentListId(null);
        setRoute('home');
    };

    const openList = (id) => {
        setCurrentListId(id);
        setRoute('listDetails');
    };

    const backToLists = () => {
        setCurrentListId(null);
        setRoute('lists');
    };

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

            {route === 'lists' && user && (
                <ListsPage onOpenList={openList} />
            )}

            {route === 'listDetails' && user && currentListId && (
                <ListDetailsPage listId={currentListId} onBack={backToLists} />
            )}
        </>
    );
}
