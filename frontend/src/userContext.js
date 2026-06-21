import { createContext } from 'react';

// globalni podaci o prijavljenom korisniku
 export const UserContext = createContext({
     user: null,
     setUserContext: () => {}
 });
