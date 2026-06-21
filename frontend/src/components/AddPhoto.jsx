import { useContext, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { UserContext } from '../userContext';
import { apiFetch } from '../api';

function AddPhoto() {
    const userContext = useContext(UserContext);
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');

    // slanje slike kao formdata
    async function onSubmit(e) {
        e.preventDefault();

        if (!title.trim() || !file) {
            setError('Vnesite naslov in izberite sliko.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Slika ne sme biti vecja od 5 MB.');
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('message', message);
        formData.append('image', file);

        try {
            const data = await apiFetch('/photos', {
                method: 'POST',
                body: formData
            });
            navigate(`/photos/${data._id}`);
        } catch (err) {
            setError(err.message);
        }
    }

    // neprijavljeni korisnik ne moze objaviti sliku
    if (!userContext.user) {
        return <Navigate replace to="/login" />;
    }

    return (
        <main className="page form-page">
            <form className="form" onSubmit={onSubmit}>
                <h2>Objava slike</h2>
                <label>
                    Naslov
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength="120"
                        required
                    />
                </label>
                <label>
                    Sporočilo
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength="2000"
                        rows="4"
                    ></textarea>
                </label>
                <label>
                    Slika
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files[0])}
                        required
                    />
                </label>
                {error ? <p className="error">{error}</p> : ''}
                <button type="submit">Objavi</button>
            </form>
        </main>
    );
}

export default AddPhoto;
