import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../userContext';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../api';

function Profile(){
    const { user, setUserContext } = useContext(UserContext);
    const [profile, setProfile] = useState({});

    // provjera sesije i podataka profila
    useEffect(function(){
        const getProfile = async function(){
            try {
                const data = await apiFetch('/users/profile');
                setProfile(data);
            } catch (err) {
                setUserContext(null);
            }
        }
        getProfile();
    }, [setUserContext]);

    return (
        <main className="page">
            {!user ? <Navigate replace to="/login" /> : ""}
            <h1>Profil</h1>
            <p>Uporabniško ime: {profile.username}</p>
            <p>Email: {profile.email}</p>
        </main>
    );
}

export default Profile;
