// racuna glasove i kad backend ne posalje virtualna polja
export function getVoteCounts(photo) {
    const votes = Array.isArray(photo.votes) ? photo.votes : [];

    return {
        likes: photo.likeCount ?? votes.filter(vote => vote.value === 1).length,
        dislikes: photo.dislikeCount ?? votes.filter(vote => vote.value === -1).length
    };
}
