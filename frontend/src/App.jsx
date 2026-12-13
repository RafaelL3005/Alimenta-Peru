
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/auth/Login';
import ProtectedRoute from './routes/ProtectedRoute';
import LogoutButton from './components/LogoutButton';

function PanelTemporal({ titulo }) {
    return (
        <div>
            <h1>Alimenta Perú</h1>
            <h2>{titulo}</h2>
            <p>Sesión iniciada correctamente.</p>

            <LogoutButton />
        </div>
    );
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute rolesPermitidos={['administrador']} />}>
                <Route
                    path="/admin"
                    element={<PanelTemporal titulo="Panel de administrador" />}
                />
            </Route>

            <Route element={<ProtectedRoute rolesPermitidos={['donante']} />}>
                <Route
                    path="/donante"
                    element={<PanelTemporal titulo="Panel de donante" />}
                />
            </Route>

            <Route element={<ProtectedRoute rolesPermitidos={['organizacion']} />}>
                <Route
                    path="/organizacion"
                    element={<PanelTemporal titulo="Panel de organización" />}
                />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
