
// OBTENER EL USUARIO ACTUAL
async function obtenerUsuarioActual() {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
        console.error("Error al obtener la sesión:", error);
        return null;
    }

    return session ? session.user : null;
}

// REGISTRAR USUARIO
async function registrarUsuario(email, password) {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password
    });

    if (error) {
        alert("Error al registrarse: " + error.message);
        return;
    }

    if (!data.session) {
        alert("Registro realizado. Revisá tu correo si Supabase solicita confirmar la cuenta.");
    } else {
        alert("¡Registro realizado correctamente!");
    }
}

// INICIAR SESIÓN
async function iniciarSesion(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert("Error al iniciar sesión: " + error.message);
        return;
    }

    alert("¡Sesión iniciada correctamente!");
}

// CERRAR SESIÓN
async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert("Error al cerrar sesión: " + error.message);
        return;
    }

    alert("Sesión cerrada correctamente.");
}

// ACTUALIZAR LA INTERFAZ SEGÚN EL USUARIO
function actualizarInterfazAuth(usuario) {

    const formularioRecomendacion = document.getElementById("form-recomendacion");
    const formularioRegistro = document.getElementById("form-registro");
    const formularioLogin = document.getElementById("form-login");
    const usuarioConectado = document.getElementById("usuario-conectado");
    const emailActual = document.getElementById("email-actual");

    formularioRecomendacion.style.display = usuario ? "" : "none";
    formularioRegistro.style.display = usuario ? "none" : "";
    formularioLogin.style.display = usuario ? "none" : "";
    usuarioConectado.style.display = usuario ? "" : "none";

    emailActual.textContent = usuario ? usuario.email : "";
}

// FORMULARIO DE REGISTRO
document.getElementById("form-registro").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email-registro").value.trim();
    const password = document.getElementById("password-registro").value;

    await registrarUsuario(email, password);

    this.reset();
});

// FORMULARIO DE INICIO DE SESIÓN
document.getElementById("form-login").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email-login").value.trim();
    const password = document.getElementById("password-login").value;

    await iniciarSesion(email, password);

    this.reset();
});

// BOTÓN CERRAR SESIÓN
document.getElementById("btn-cerrar-sesion").addEventListener("click", cerrarSesion);

// DETECTAR CAMBIOS EN LA SESIÓN
supabase.auth.onAuthStateChange(function(event, session) {
    actualizarInterfazAuth(session ? session.user : null);
});

// COMPROBAR SI YA HAY UNA SESIÓN ACTIVA
obtenerUsuarioActual().then(function(usuario) {
    actualizarInterfazAuth(usuario);
});
