// auth.js — proteger las páginas y gestionar logout
document.addEventListener('DOMContentLoaded', () => {
  const usuario = JSON.parse(localStorage.getItem('usuario'));
  const token = localStorage.getItem('token');

  // Si no hay sesión, redirige al login
  if (!usuario || !token) {
    window.location.href = 'login.html';
    return;
  }

  // Mostrar nombre o rol si quieres
  console.log('Usuario activo:', usuario.nombre, 'Rol:', usuario.rol);

  // Si existe un botón de logout, activarlo
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await fetch('/api/auth/logout');
      } catch (err) {
        console.error('Error cerrando sesión', err);
      }
      localStorage.removeItem('usuario');
      localStorage.removeItem('token');
      window.location.href = 'login.html';
    });
  }
});
