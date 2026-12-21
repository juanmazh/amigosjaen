// Valida un token y devuelve el usuario tal y como está AHORA en la base de datos.
// El rol no se toma del token: así, quitar el rol de admin o borrar una cuenta
// tiene efecto inmediato y no a los 7 días, cuando caduca el token.
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

async function autenticar(token) {
  if (!token) return null;
  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
  const usuario = await Usuario.findByPk(datos.id, { attributes: ['id', 'rol'] });
  return usuario && { id: usuario.id, rol: usuario.rol };
}

module.exports = autenticar;
