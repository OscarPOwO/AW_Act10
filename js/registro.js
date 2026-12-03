function registrarUsuario(e) {
    e.preventDefault();

    var correo = document.getElementById("regCorreo").value.trim();
    var nombre = document.getElementById("regNombre").value.trim();
    var pass = document.getElementById("regPass").value;
    var dia = Number(document.getElementById("regDia").value);
    var mes = Number(document.getElementById("regMes").value);
    var anio = document.getElementById("regAnio").value;


    var registrados = obtenerRegistrados();
    var existe = BaseUsuarios.some(function(u) { return u.user === nombre; }) ||
                 registrados.some(function(u) { return u.user === nombre; });
    if (existe) {
        alert("Ese nombre de usuario ya existe.");
        return;
    }

    registrados.push({user: nombre, pass: pass, correo: correo, rol: "Lector"});
    localStorage.setItem("usuariosRegistrados", JSON.stringify(registrados));

    alert("Registro exitoso. Ahora inicia sesión.");
    window.location.href = "index.html";
}

document.getElementById("formRegistro").addEventListener("submit", registrarUsuario);
