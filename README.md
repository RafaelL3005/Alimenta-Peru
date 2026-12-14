# Alimenta Perú 🍃

### Plataforma web de donación y distribución de alimentos

## Descripción

Alimenta Perú es una aplicación web que busca conectar a personas y empresas donantes de alimentos con organizaciones sociales, como comedores populares y albergues, facilitando la gestión de donaciones y solicitudes de alimentos.

## Objetivo

Contribuir a reducir el desperdicio de alimentos y facilitar su distribución hacia organizaciones que los necesitan.

## Tecnologías utilizadas

**Frontend**
- React
- Vite
- React Router
- Axios
- Bootstrap

**Backend**
- Node.js
- Express
- JWT
- bcryptjs

**Base de datos**
- MySQL

## Funcionalidades principales

- Inicio de sesión y control de acceso por roles.
- Gestión de usuarios.
- Gestión de donantes y organizaciones.
- Registro y administración de alimentos.
- Consulta de alimentos disponibles.
- Registro y seguimiento de solicitudes.
- Aprobación y rechazo de solicitudes.
- Registro de entregas parciales y totales.
- Historial de donaciones.
- Panel administrativo y reportes.

## Roles del sistema

- **Administrador:** administra usuarios, donaciones, solicitudes, entregas y reportes.
- **Donante:** registra y gestiona sus donaciones.
- **Organización:** consulta alimentos disponibles y registra solicitudes.

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/RafaelL3005/Alimenta-Peru.git
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

Configurar las variables de entorno en el archivo `.env`.

### 3. Ejecutar el backend

```bash
npm run dev
```

### 4. Instalar dependencias del frontend

En otra terminal:

```bash
cd frontend
npm install
```

### 5. Configurar el frontend

Crear el archivo `.env` con la URL de la API:

```env
VITE_API_URL=http://localhost:3000/api
```

### 6. Ejecutar el frontend

```bash
npm run dev
```

## Seguridad

- Autenticación mediante JWT.
- Contraseñas protegidas con bcrypt.
- Control de acceso según roles.
- Variables de entorno para credenciales.
- Validación de operaciones en el backend.

## Autoría

Proyecto académico desarrollado para la asignatura de Programación Web.