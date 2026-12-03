const BaseUsuarios=[
    {user:'admin' , pass:'123', rol:'Administrador', url:'inicio.html'},
    {user:'editor' , pass:'123', rol:'Editor', url:'inicio.html'},
    {user:'lector' , pass:'123', rol:'Lector', url:'inicio.html'}
];

function obtenerSesion() {
    try {
        return JSON.parse(sessionStorage.getItem('sesionActiva'));
    } catch (e) {
        return null;
    }
}

function obtenerRegistrados() {
    try {
        return JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
    } catch (e) {
        return [];
    }
}

function iniciarSesion(e){
    e.preventDefault();

    const InputUser = document.getElementById('inputUser').value.trim();
    const InputPass = document.getElementById('inputPass').value;

    let UsuarioAutenticado = BaseUsuarios.find(
        u=>u.user ===InputUser && u.pass===InputPass
    );
    if(!UsuarioAutenticado){
        UsuarioAutenticado = obtenerRegistrados().find(
            u=>u.user ===InputUser && u.pass===InputPass
        );
    }

    if(UsuarioAutenticado){
        const Sesion = {user:UsuarioAutenticado.user, rol:UsuarioAutenticado.rol};
        sessionStorage.setItem('sesionActiva', JSON.stringify(Sesion));
        window.location.href='inicio.html';
    } else{
        alert("Usuario o contraseña incorrectos.");
    }
}

//cerrar sesión
function cerrarSesion() {
    if (confirm("¿Estás seguro de que deseas cerrar sesión?")) {
        sessionStorage.removeItem('sesionActiva');
        window.location.href = 'index.html';
    }
}

//saltar login si ya autenticado
function saltarLoginSiAutenticado() {
    const Sesion = obtenerSesion();
    if (Sesion) {
        alert(`Ya tienes una sesión iniciada como ${Sesion.user} (${Sesion.rol})`);
        window.location.href = 'inicio.html';
    }
}

// Verificar acceso
function verificarAcceso(rolRequerido) {
    const Sesion = obtenerSesion();

    if (!Sesion) {
        alert("Debes iniciar sesión primero.");
        window.location.href = "index.html";
    } else if (rolRequerido && Sesion.rol !== rolRequerido) {
        alert(`Acceso denegado. Tu rol de ${Sesion.rol} no tiene permiso para ver esta página.`);
        window.location.href = 'inicio.html';
    } else {
        const InfoUsuario = document.getElementById('infoUsuario');
        if (InfoUsuario) {
            InfoUsuario.textContent = `👤 ${Sesion.user} (${Sesion.rol})`;
        }
    }
}
