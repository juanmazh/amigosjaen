const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// SweetAlert2 inserta la opción `html` tal cual. Todo texto escrito por usuarios
// tiene que pasar por aquí antes, o podría ejecutar código en la sesión de quien lo ve.
const escaparHtml = (texto) => String(texto ?? '').replace(/[&<>"']/g, (c) => ENTIDADES[c]);

export default escaparHtml;
