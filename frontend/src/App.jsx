import { useCallback, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserContext } from './userContext';
import Header from './components/Header';
import Photos from './components/Photos';
import PhotoDetails from './components/PhotoDetails';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import Logout from './components/Logout';
import AddPhoto from './components/AddPhoto';

function App() {
  // korisnik se pamti i nakon refresh-a
  const [user, setUser] = useState(loadStoredUser);

  // zajednicko azuriranje context-a i localstorage-a
  const updateUserData = useCallback(function (userInfo) {
    if (userInfo) {
      localStorage.setItem('user', JSON.stringify(userInfo));
    } else {
      localStorage.removeItem('user');
    }

    setUser(userInfo);
  }, []);

  return (
    <BrowserRouter>
      <UserContext.Provider value={{ user, setUserContext: updateUserData }}>
        <div className="App">
          <Header title="Rain Photo App"></Header>
          <Routes>
            {/* glavne stranice aplikacije */}
            <Route
              path="/"
              element={
                <Photos
                  endpoint="/photos"
                  title="Javne slike"
                  description="Objave so urejene po datumu, najnovejše so na vrhu."
                />
              }
            ></Route>
            <Route
              path="/popular"
              element={
                <Photos
                  endpoint="/photos/ranked"
                  title="Popularno"
                  description="Slike so urejene po glasovih, starejše objave pa s časom izgubljajo vrednost."
                />
              }
            ></Route>
            <Route path="/photos/:id" element={<PhotoDetails />}></Route>
            <Route path="/login" element={<Login />}></Route>
            <Route path="/register" element={<Register />}></Route>
            <Route path="/publish" element={<AddPhoto />}></Route>
            <Route path="/profile" element={<Profile />}></Route>
            <Route path="/logout" element={<Logout />}></Route>
          </Routes>
        </div>
      </UserContext.Provider>
    </BrowserRouter>
  );
}

function loadStoredUser() {
  try {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    localStorage.removeItem('user');
    return null;
  }
}

export default App;
