
import { Routes, Route, Navigate, Outlet, Link } from 'react-router-dom';

// AUTENTICACIÓN
import Login from './pages/auth/Login';
import ProtectedRoute from './routes/ProtectedRoute';

// DISEÑOS
import AdminLayout from './layouts/AdminLayout';
import DonanteLayout from './layouts/DonanteLayout';

// PÁGINAS DEL ADMINISTRADOR
import Dashboard from './pages/admin/Dashboard';
import Usuarios from './pages/admin/Usuarios';
import Donantes from './pages/admin/Donantes';
import Organizaciones from './pages/admin/Organizaciones';
import Alimentos from './pages/admin/Alimentos';
import Solicitudes from './pages/admin/Solicitudes';
import Entregas from './pages/admin/Entregas';
import Reportes from './pages/admin/Reportes';

// PÁGINAS DEL DONANTE
import DashboardDonante from './pages/donante/DashboardDonante';
import MisDonaciones from './pages/donante/MisDonaciones';
import RegistrarDonacion from './pages/donante/RegistrarDonacion';
import PerfilDonante from './pages/donante/PerfilDonante';
import HistorialDonante from './pages/donante/HistorialDonante';

// PÁGINAS DE LA ORGANIZACIÓN
import AlimentosDisponibles from './pages/organizacion/AlimentosDisponibles';
import MisSolicitudes from './pages/organizacion/MisSolicitudes';

// DISEÑO DEL PORTAL DE ORGANIZACIÓN
function OrganizacionLayout() {
    const cerrarSesion = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        window.location.href = '/login';
    };

    return (
        <div className="min-vh-100 bg-light">

            {/* BARRA SUPERIOR */}
            <nav className="navbar navbar-dark bg-success px-4">
                <Link
                    to="/organizacion"
                    className="navbar-brand fw-bold"
                >
                    Alimenta Perú
                </Link>

                <button
                    className="btn btn-outline-light btn-sm"
                    onClick={cerrarSesion}
                >
                    <i className="bi bi-box-arrow-right me-1"></i>
                    Cerrar sesión
                </button>
            </nav>

            <div className="container-fluid">
                <div className="row">

                    {/* MENÚ LATERAL */}
                    <aside className="col-md-3 col-lg-2 bg-white border-end min-vh-100 p-3">

                        <h6 className="text-muted mb-3">
                            MENÚ PRINCIPAL
                        </h6>

                        <nav className="nav flex-column gap-2">

                            <Link
                                to="/organizacion/alimentos"
                                className="nav-link text-dark"
                            >
                                <i className="bi bi-basket me-2"></i>
                                Alimentos disponibles
                            </Link>

                            <Link
                                to="/organizacion/solicitudes"
                                className="nav-link text-dark"
                            >
                                <i className="bi bi-clipboard-check me-2"></i>
                                Mis solicitudes
                            </Link>

                        </nav>
                    </aside>

                    {/* CONTENIDO PRINCIPAL */}
                    <main className="col-md-9 col-lg-10 p-3 p-md-4">
                        <Outlet />
                    </main>

                </div>
            </div>
        </div>
    );
}

// APLICACIÓN PRINCIPAL
function App() {
    return (
        <Routes>

            {/* PÁGINA PRINCIPAL */}
            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            {/* INICIO DE SESIÓN */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* ================================= */}
            {/* PANEL DEL ADMINISTRADOR */}
            {/* ================================= */}

            <Route
                path="/admin"
                element={
                    <ProtectedRoute roles={['administrador']}>
                        <AdminLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<Dashboard />} />
                <Route path="usuarios" element={<Usuarios />} />
                <Route path="donantes" element={<Donantes />} />
                <Route path="organizaciones" element={<Organizaciones />} />
                <Route path="alimentos" element={<Alimentos />} />
                <Route path="solicitudes" element={<Solicitudes />} />
                <Route path="entregas" element={<Entregas />} />
                <Route path="reportes" element={<Reportes />} />
            </Route>

            {/* ================================= */}
            {/* PORTAL DEL DONANTE */}
            {/* ================================= */}

            <Route
                path="/donante"
                element={
                    <ProtectedRoute roles={['donante']}>
                        <DonanteLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<DashboardDonante />} />

                <Route
                    path="donaciones"
                    element={<MisDonaciones />}
                />

                <Route
                    path="registrar"
                    element={<RegistrarDonacion />}
                />

                <Route
                    path="perfil"
                    element={<PerfilDonante />}
                />

                <Route
                    path="historial"
                    element={<HistorialDonante />}
                />
            </Route>

            {/* ================================= */}
            {/* PORTAL DE LA ORGANIZACIÓN */}
            {/* ================================= */}

            <Route
                path="/organizacion"
                element={
                    <ProtectedRoute roles={['organizacion']}>
                        <OrganizacionLayout />
                    </ProtectedRoute>
                }
            >

                {/* PÁGINA INICIAL */}
                <Route
                    index
                    element={
                        <Navigate
                            to="/organizacion/alimentos"
                            replace
                        />
                    }
                />

                {/* ALIMENTOS DISPONIBLES */}
                <Route
                    path="alimentos"
                    element={<AlimentosDisponibles />}
                />

                {/* HISTORIAL DE SOLICITUDES */}
                <Route
                    path="solicitudes"
                    element={<MisSolicitudes />}
                />

            </Route>

            {/* RUTA NO ENCONTRADA */}
            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />

        </Routes>
    );
}

export default App;
