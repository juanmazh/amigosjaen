# AmigosJaén

Red social para hacer planes en Jaén: eventos con mapa, foro y chat en tiempo real. Fue mi proyecto final del CFGS de Desarrollo de Aplicaciones Web en el IES Virgen del Carmen (2025), y lo he seguido mejorando después.

- **Pruébala:** [amigosjaen.netlify.app](https://amigosjaen.netlify.app). La API está en el plan gratuito de Render y se duerme sin visitas, así que la primera carga puede tardar casi un minuto.
- **Cómo está hecha y por qué:** [juanmazh.dev/amigosjaen](https://juanmazh.dev/amigosjaen/).

## Qué hace

- **Eventos:** crear, editar e inscribirse, con los asistentes y la ubicación en un mapa.
- **Foro:** publicaciones con etiquetas y comentarios.
- **Mensajes directos y avisos en tiempo real** por WebSocket.
- **Valoraciones** de eventos ya celebrados y reputación de quien los organiza.
- **Seguidores** para estar al día de lo que hace otra gente.
- **Panel de administración** de usuarios, publicaciones y eventos.

## Tecnologías

| Parte | Qué usa |
| --- | --- |
| Interfaz | React 19 con Vite, React Router, Tailwind, Axios y Leaflet con OpenStreetMap |
| API | Node.js con Express, rutas por recurso |
| Tiempo real | Socket.io; solo acepta conexiones con una sesión válida |
| Datos | PostgreSQL con Sequelize; los borrados en cascada van dentro de una transacción |
| Acceso | Contraseñas con bcrypt y sesiones con JWT |
| Despliegue | Netlify para la web (`netlify.toml`) y Render para la API (`render.yaml`) |

La primera versión, la del TFG, usaba MySQL. En 2026 la pasé a PostgreSQL para poder desplegarla gratis, y le añadí notificaciones en tiempo real, fotos de perfil y una revisión de seguridad que cerró los accesos sin permiso a la API, al chat y al panel.

## Estructura

- `frontend/`: la app de React.
- `backend/`: la API REST y el servidor de Socket.io.
- `migrations/` y `config/config.json`: migraciones de Sequelize.

## Arrancar en local

Necesitas Node.js y un PostgreSQL local con una base de datos vacía llamada `amigosjaen`.

```bash
# API, en http://localhost:5000
cd backend
cp .env.example .env    # ajusta DB_USER, DB_PASS y JWT_SECRET
npm install
npm start

# Web, en http://localhost:5173
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

Al arrancar, la API crea las tablas que falten a partir de los modelos. Con `SYNC_ALTER=true` también aplica los cambios de los modelos a las tablas que ya existen. Úsalo solo cuando lo necesites.

## Desplegar

- **Web:** Netlify compila `frontend/` con `npm run build`. Necesita `VITE_API_URL` y `VITE_SOCKET_URL` apuntando a la API de Render.
- **API:** Render arranca `backend/` con `node server.js`. Necesita `DATABASE_URL`, `JWT_SECRET` y `FRONTEND_URL`.

## Contacto

Juan Manuel Zafra Hernández · [juanmazh.dev](https://juanmazh.dev) · juanmazh.dev@gmail.com
