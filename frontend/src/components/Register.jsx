import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../api';

function Register() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [registered, setRegistered] = useState(false);
    const [error, setError] = useState('');

    // slanje podataka za registraciju
    async function onSubmit(e) {
        e.preventDefault();

        try {
            await apiFetch('/users', {
                method: 'POST',
                body: JSON.stringify({
                    email: email,
                    username: username,
                    password: password
                })
            });
            setRegistered(true);
        } catch (err) {
            setPassword('');
            setError(err.message);
        }
    }

    // poslije registracije ide prijava
    if (registered) {
        return <Navigate replace to="/login" />;
    }

    return (
        <main className="page form-page">
            <form className="form" onSubmit={onSubmit}>
                <h2>Registracija</h2>
                <label>
                    Email
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </label>
                <label>
                    Uporabniško ime
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </label>
                <label>
                    Geslo
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength="8"
                        required
                    />
                </label>
                {error ? <p className="error">{error}</p> : ''}
                <button type="submit">Registracija</button>
            </form>
        </main>
    );
}

export default Register;
