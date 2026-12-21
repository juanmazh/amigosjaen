//Comprobar si el token JWT es válido y extraer la información del usuario
const autenticar = require('./autenticar');

async function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(403).json({ mensaje: 'Token no proporcionado' });
  }

  try {
    const usuario = await autenticar(token);
    if (!usuario) {
      return res.status(403).json({ mensaje: 'Token inválido' });
    }
    req.usuario = usuario;
    next();
  } catch (error) {
    console.error('Error al comprobar la sesión:', error);
    res.status(500).json({ mensaje: 'Error al comprobar la sesión' });
  }
}

module.exports = verificarToken;
