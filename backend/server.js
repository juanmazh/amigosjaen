require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize, MensajeDirecto } = require('./models');
const http = require('http');
const socketIo = require('socket.io');

const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const publicacionesRoutes = require('./routes/publicaciones');
const etiquetasRoutes = require('./routes/etiquetas');
const eventosRoutes = require('./routes/eventos');
const comentariosRouter = require('./routes/comentarios');
const mensajesDirectosRoutes = require('./routes/mensajesDirectos');
const valoracionesRoutes = require('./routes/valoraciones');
const notificacionesRoutes = require('./routes/notificaciones');
const realtime = require('./realtime');
const autenticar = require('./middleware/autenticar');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Orígenes permitidos: desarrollo local, la web publicada y sus vistas previas de
// Netlify (deploy-preview-12--amigosjaen.netlify.app). Se comparan enteros: mirar solo
// cómo empiezan o acaban dejaría pasar webs de otros, como localhost.otraweb.com.
const ORIGENES_PERMITIDOS = [
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
  /^https:\/\/([a-z0-9-]+--)?amigosjaen\.netlify\.app$/,
];
const FRONTEND_URL = (process.env.FRONTEND_URL || '').replace(/\/$/, '').toLowerCase();

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const o = origin.toLowerCase();
  return o === FRONTEND_URL || ORIGENES_PERMITIDOS.some((patron) => patron.test(o));
};

const corsOptions = {
  origin: (origin, callback) => callback(null, isOriginAllowed(origin)),
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.get('/', (req, res) => res.json({ status: 'ok', app: 'AmigosJaén API' }));

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/publicaciones', publicacionesRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/etiquetas', etiquetasRoutes);
app.use('/api/eventos', eventosRoutes);
app.use('/api/comentarios', comentariosRouter);
app.use('/api/mensajes', mensajesDirectosRoutes);
app.use('/api/valoraciones', valoracionesRoutes);
app.use('/api/notificaciones', notificacionesRoutes);

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: (origin, callback) => callback(null, isOriginAllowed(origin)),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  }
});

realtime.setIo(io);

// Solo se conecta quien trae una sesión válida. A partir de aquí la identidad sale
// siempre de socket.data.usuarioId, nunca de lo que mande el cliente.
io.use(async (socket, next) => {
  try {
    const usuario = await autenticar(socket.handshake.auth?.token);
    if (!usuario) return next(new Error('Sesión no válida'));
    socket.data.usuarioId = usuario.id;
    next();
  } catch (error) {
    console.error('Error al autenticar el socket:', error);
    next(new Error('Error al comprobar la sesión'));
  }
});

io.on('connection', (socket) => {
  const remitenteId = socket.data.usuarioId;
  socket.join(realtime.salaDe(remitenteId));

  // El try cubre toda la función: un error sin capturar aquí tumba el servidor.
  socket.on('mensajeDirecto', async (data) => {
    try {
      const destinatarioId = Number(data?.destinatarioId);
      const contenido = data?.contenido;
      if (!Number.isInteger(destinatarioId) || typeof contenido !== 'string' || !contenido.trim()) return;

      const mensaje = await MensajeDirecto.create({ remitenteId, destinatarioId, contenido, leido: false });
      realtime.emitirAUsuario(destinatarioId, 'nuevoMensaje', mensaje);
      realtime.emitirAUsuario(destinatarioId, 'notificacion', { tipo: 'mensaje', remitenteId });
      socket.emit('mensajeEnviado', mensaje);
    } catch (error) {
      console.error('Error al enviar un mensaje directo:', error.message);
    }
  });
});

sequelize.authenticate()
  .then(() => {
    console.log('Conexión a la base de datos establecida');
    // SYNC_ALTER=true en Render solo cuando quieras propagar cambios de modelo a la DB.
    // En condiciones normales, deja la variable sin definir o en "false".
    const alterar = process.env.SYNC_ALTER === 'true';
    if (alterar) console.warn('⚠️  Ejecutando sync({ alter: true }) — modificará el esquema de la DB');
    return sequelize.sync({ force: false, alter: alterar });
  })
  .then(() => {
    server.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Error al conectar con la base de datos:', err.message);
    process.exit(1);
  });
