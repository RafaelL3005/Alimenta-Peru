
import { NavLink, Outlet } from 'react-router-dom';
import LogoutButton from '../components/LogoutButton';
import './AdminLayout.css';

function AdminLayout() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

    const opciones = [
        { nombre: 'Dashboard', ruta: '/admin' },
        { nombre: 'Usuarios', ruta: '/admin/usuarios' },
        { nombre: 'Donantes', ruta: '/admin/donantes' },
        { nombre: 'Organizaciones', ruta: '/admin/organizaciones' },
        { nombre: 'Alimentos', ruta: '/admin/alimentos' },
        { nombre: 'Solicitudes', ruta: '/admin/solicitudes' },
        { nombre: 'Entregas', ruta: '/admin/entregas' },
        { nombre: 'Reportes', ruta: '/admin/reportes' }
    ];

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <h2>Alimenta Perú</h2>
                    <span>Panel administrativo</span>
                </div>

                <nav className="admin-navigation">
                    {opciones.map((opcion) => (
                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            end={opcion.ruta === '/admin'}
                            className={({ isActive }) =>
                                isActive ? 'admin-link active' : 'admin-link'
                            }
                        >
                            {opcion.nombre}
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <LogoutButton />
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h3>Panel de administración</h3>
                        <p>Gestión de donaciones y distribución de alimentos</p>
                    </div>

                    <div className="admin-user">
                        <strong>{usuario.nombre || 'Administrador'}</strong>
                        <span>Administrador</span>
                    </div>
                </header>

                <section className="admin-content">
                    <Outlet />
                </section>
            </main>
        </div>
    );
}

export default AdminLayout;
