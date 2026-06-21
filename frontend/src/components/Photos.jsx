import { useState, useEffect } from 'react';
import Photo from './Photo';
import { apiFetch } from '../api';

function Photos({ endpoint, title, description }) {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // ucitavanje liste slika
    useEffect(function () {
        async function getPhotos() {
            try {
                const data = await apiFetch(endpoint);
                setPhotos(data);
                setError('');
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        getPhotos();
    }, [endpoint]);

    return (
        <main className="page">
            <div className="page-heading">
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
            {loading ? <p>Nalaganje...</p> : ''}
            {error ? <p className="error">{error}</p> : ''}
            {!loading && photos.length === 0 ? <p>Ni objavljenih slik.</p> : ''}
            <div className="photo-grid">
                {photos.map(photo => <Photo photo={photo} key={photo._id}></Photo>)}
            </div>
        </main>
    );
}

export default Photos;
