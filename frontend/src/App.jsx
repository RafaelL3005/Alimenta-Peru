
import { Routes, Route, Navigate } from 'react-router-dom';

// Autenticación
import Login from './pages/auth/Login';
import ProtectedRoute from './routes/ProtectedRoute';

// Diseños
import AdminLayout from './layouts/AdminLayout';
import DonanteLayout from './layouts/DonanteLayout';

// Páginas administrativas
import Dashboard from './pages/admin/Dashboard';
import Usuarios from './pages/admin/Usuarios';
import Donantes from './pages/admin/Donantes';
import Organizaciones from './pages/admin/Organizaciones';
import Alimentos from './pages/admin/Alimentos';
import Solicitudes from './pages/admin/Solicitudes';
import Entregas from './pages/admin/Entregas';
import Reportes from './pages/admin/Reportes';

// Páginas del donante
import DashboardDonante from './pages/donante/DashboardDonante';
import MisDonaciones from './pages/donante/MisDonaciones';
import RegistrarDonacion from './pages/donante/RegistrarDonacion';
import PerfilDonante from './pages/donante/PerfilDonante';
import HistorialDonante from './pages/donante/HistorialDonante';

// Página temporal
function PanelTemporal({ titulo }) {
    return (
        <div style={{ padding: '25px' }}>
            <h2>{titulo}</h2>
            <p>Este módulo se encuentra en desarrollo.</p>
        </div>
    );
}

function App() {
    return (
        <Routes>
            {/* Página principal */}
            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            {/* Inicio de sesión */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* PANEL ADMINISTRATIVO */}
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

            {/* PORTAL DEL DONANTE */}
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

            {/* PORTAL DE LA ORGANIZACIÓN */}
            <Route
                path="/organizacion"
                element={
                    <ProtectedRoute roles={['organizacion']}>
                        <PanelTemporal titulo="Panel de la Organización" />
                    </ProtectedRoute>
                }
            />

            {/* RUTA NO ENCONTRADA */}
            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />
        </Routes>
    );
}

export default App;
