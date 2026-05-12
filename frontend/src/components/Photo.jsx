import { Link } from 'react-router-dom';
import { imageUrl } from '../api';
import { getVoteCounts } from '../voteCounts';

// format datuma za prikaz
function formatDate(value) {
    return new Date(value).toLocaleString('sl-SI');
}

function Photo(props) {
    // kartica jedne slike na listi
    const photo = props.photo;
    const author = photo.postedBy ? photo.postedBy.username : 'Neznan avtor';
    const voteCounts = getVoteCounts(photo);

    return (
        <article className="photo-card">
            <Link to={`/photos/${photo._id}`}>
                <img src={imageUrl(photo.path)} alt={photo.title} />
            </Link>
            <div className="photo-card-body">
                <h3><Link to={`/photos/${photo._id}`}>{photo.title}</Link></h3>
                <div className="stats">
                    <span>Like {voteCounts.likes}</span>
                    <span>Dislike {voteCounts.dislikes}</span>
                </div>
                <div className="meta">
                    <span>Avtor: {author}</span>
                    <span>{formatDate(photo.createdAt)}</span>
                </div>
            </div>
        </article>
    );
}

export default Photo;
