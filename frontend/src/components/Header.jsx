import { UserContext } from '../userContext';
import { NavLink } from 'react-router-dom';

function Header(props) {
    return (
        <header>
            <h1>{props.title}</h1>
            <nav>
                <ul>
                    {/* navigacija zavisi od prijave */}
                    <li><NavLink to="/">Slike</NavLink></li>
                    <li><NavLink to="/popular">Popularno</NavLink></li>
                    <UserContext.Consumer>
                        {context => (
                            context.user ?
                                <>
                                    <li><NavLink to="/publish">Objavi</NavLink></li>
                                    <li><NavLink to="/profile">Profil</NavLink></li>
                                    <li><NavLink to="/logout">Odjava</NavLink></li>
                                </>
                            :
                                <>
                                    <li><NavLink to="/login">Prijava</NavLink></li>
                                    <li><NavLink to="/register">Registracija</NavLink></li>
                                </>
                        )}
                    </UserContext.Consumer>
                </ul>
            </nav>
        </header>
    );
}

export default Header;
