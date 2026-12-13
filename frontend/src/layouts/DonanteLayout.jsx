
import { NavLink, Outlet } from 'react-router-dom';
import LogoutButton from '../components/LogoutButton';
import './DonanteLayout.css';

function DonanteLayout() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

    const opciones = [
        { nombre: 'Inicio', ruta: '/donante' },
        { nombre: 'Mis donaciones', ruta: '/donante/donaciones' },
        { nombre: 'Registrar donación', ruta: '/donante/registrar' },
        { nombre: 'Mi perfil', ruta: '/donante/perfil' }
    ];

    return (
        <div className="donante-layout">
            <aside className="donante-sidebar">
                <div className="donante-brand">
                    <h2>Alimenta Perú</h2>
                    <span>Panel del donante</span>
                </div>

                <nav className="donante-navigation">
                    {opciones.map((opcion) => (
                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            end={opcion.ruta === '/donante'}
                            className={({ isActive }) =>
                                isActive ? 'donante-link active' : 'donante-link'
                            }
                        >
                            {opcion.nombre}
                        </NavLink>
                    ))}
                </nav>

                <div className="donante-sidebar-footer">
                    <LogoutButton />
                </div>
            </aside>

            <main className="donante-main">
                <header className="donante-header">
                    <div>
                        <h3>Portal del donante</h3>
                        <p>Gestiona tus donaciones y contribuye a ayudar a más personas.</p>
                    </div>

                    <div className="donante-user">
                        <strong>{usuario.nombre || 'Donante'}</strong>
                        <span>Donante</span>
                    </div>
                </header>

                <section className="donante-content">
                    <Outlet />
                </section>
            </main>
        </div>
    );
}

export default DonanteLayout;
