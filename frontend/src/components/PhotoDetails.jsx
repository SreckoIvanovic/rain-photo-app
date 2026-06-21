import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UserContext } from '../userContext';
import { apiFetch, imageUrl } from '../api';
import { getVoteCounts } from '../voteCounts';

// format datuma za prikaz
function formatDate(value) {
    return new Date(value).toLocaleString('sl-SI');
}

function PhotoDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const userContext = useContext(UserContext);
    const [photo, setPhoto] = useState(null);
    const [comment, setComment] = useState('');
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    // ucitavanje detalja slike
    useEffect(function () {
        async function getPhoto() {
            try {
                const data = await apiFetch(`/photos/${id}`);
                setPhoto(data);
            } catch (err) {
                setError(err.message);
            }
        }

        getPhoto();
    }, [id]);

    // slanje like ili dislike glasa
    async function vote(value) {
        try {
            const data = await apiFetch(`/photos/${id}/vote`, {
                method: 'POST',
                body: JSON.stringify({ value })
            });
            setPhoto(data);
            setNotice('');
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }

    // dodavanje komentara
    async function addComment(e) {
        e.preventDefault();

        if (!comment.trim()) {
            setError('Vnesite komentar.');
            return;
        }

        try {
            const data = await apiFetch(`/photos/${id}/comments`, {
                method: 'POST',
                body: JSON.stringify({ text: comment })
            });
            setPhoto(data);
            setComment('');
            setNotice('');
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }

    // prijava slike
    async function reportPhoto() {
        try {
            const data = await apiFetch(`/photos/${id}/report`, {
                method: 'POST',
                body: JSON.stringify({})
            });

            if (data.hidden) {
                navigate('/');
                return;
            }

            setNotice(`Slika je prijavljena (${data.reportCount}/3).`);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }

    if (error && !photo) {
        return <main className="page"><p className="error">{error}</p></main>;
    }

    if (!photo) {
        return <main className="page"><p>Nalaganje...</p></main>;
    }

    const author = photo.postedBy ? photo.postedBy.username : 'Neznan avtor';
    const voteCounts = getVoteCounts(photo);

    return (
        <main className="page detail-page">
            <section className="detail-layout">
                <img className="detail-image" src={imageUrl(photo.path)} alt={photo.title} />
                <div className="detail-content">
                    <h2>{photo.title}</h2>
                    <p className="message">{photo.message}</p>
                    <div className="stats">
                        <span>Like {voteCounts.likes}</span>
                        <span>Dislike {voteCounts.dislikes}</span>
                    </div>
                    <div className="meta">
                        <span>Avtor: {author}</span>
                        <span>{formatDate(photo.createdAt)}</span>
                    </div>
                    {userContext.user ? (
                        <div className="stacked-actions">
                            <div className="actions">
                                <button type="button" onClick={() => vote(1)}>Like</button>
                                <button type="button" onClick={() => vote(-1)}>Dislike</button>
                            </div>
                            <button className="danger-button" type="button" onClick={reportPhoto}>
                                Prijavi neprimerno vsebino
                            </button>
                        </div>
                    ) : (
                        <p className="notice">Za glasovanje in komentiranje se prijavite.</p>
                    )}
                    {notice ? <p className="notice">{notice}</p> : ''}
                    {error ? <p className="error">{error}</p> : ''}
                </div>
            </section>

            <section className="comments">
                <h3>Komentarji</h3>
                {userContext.user ? (
                    <form onSubmit={addComment} className="comment-form">
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Vpišite komentar"
                            maxLength="1000"
                            rows="3"
                        ></textarea>
                        <button type="submit">Dodaj komentar</button>
                    </form>
                ) : ''}
                {photo.comments.length === 0 ? <p>Ni komentarjev.</p> : ''}
                <ul className="comment-list">
                    {photo.comments.map(item => (
                        <li key={item._id}>
                            <p>{item.text}</p>
                            <span>
                                {(item.postedBy && item.postedBy.username) || 'Uporabnik'} - {formatDate(item.createdAt)}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}

export default PhotoDetails;
