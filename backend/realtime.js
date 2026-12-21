// Módulo compartido para enviar eventos en tiempo real desde cualquier ruta
// (sin acoplar todas las rutas a server.js).
// Cada usuario tiene una sala propia, así que le llegan en todas sus pestañas.
let io = null;

const setIo = (instancia) => { io = instancia; };
const salaDe = (usuarioId) => `usuario:${usuarioId}`;

// Emitir evento a un usuario concreto (si no está conectado, no pasa nada)
const emitirAUsuario = (usuarioId, evento, payload) => {
  if (io) io.to(salaDe(usuarioId)).emit(evento, payload);
};

module.exports = { setIo, salaDe, emitirAUsuario };
