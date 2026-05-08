import { useEffect, useContext } from 'react';
import { UserContext } from '../userContext';
import { Navigate } from 'react-router-dom';
import { apiFetch } from '../api';

function Logout(){
    const { setUserContext } = useContext(UserContext);

    // brise lokalnog korisnika i server sesiju
    useEffect(function(){
        const logout = async function(){
            setUserContext(null);
            await apiFetch('/users/logout', { method: 'POST' }).catch(function () {});
        }
        logout();
    }, [setUserContext]);

    return (
        <Navigate replace to="/" />
    );
}

export default Logout;
