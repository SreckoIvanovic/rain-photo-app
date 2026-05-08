import { useContext, useState } from 'react';
import { UserContext } from '../userContext';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../api';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const userContext = useContext(UserContext);

    // slanje podataka za prijavu
    async function onSubmit(e) {
        e.preventDefault();

        try {
            const data = await apiFetch('/users/login', {
                method: 'POST',
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });
            userContext.setUserContext(data);
        } catch (err) {
            setPassword('');
            setError(err.message);
        }
    }

    // prijavljen korisnik se vraca na pocetnu
    if (userContext.user) {
        return <Navigate replace to="/" />;
    }

    return (
        <main className="page form-page">
            <form className="form" onSubmit={onSubmit}>
                <h2>Prijava</h2>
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
                <button type="submit">Prijava</button>
            </form>
        </main>
    );
}

export default Login;
