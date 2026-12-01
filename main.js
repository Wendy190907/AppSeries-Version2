
// CAMPOS DEL FORMULARIO
const imagenInput = document.getElementById('imagen-file');
const portadaInput = document.getElementById('portada');
const formulario = document.getElementById('form-recomendacion');
const catalogo = document.getElementById('grid-series');
const busquedaInput = document.getElementById('busqueda-series');


const tituloForm = document.getElementById('titulo-form');
const btnSubmit = formulario.querySelector('button[type="submit"]');

// SUBIR IMAGEN A SUPABASE STORAGE
imagenInput.addEventListener('change', async function () {

    const archivo = imagenInput.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
        alert('Por favor, seleccioná una imagen.');
        return;
    }

    const nombreArchivo = Date.now() + '-' +
        archivo.name.replace(/[^a-zA-Z0-9._-]/g, '_');

    try {
        const { data, error } = await supabase.storage
            .from('portadas')
            .upload(nombreArchivo, archivo);

        if (error) throw error;

        const { data: urlData } = supabase.storage
            .from('portadas')
            .getPublicUrl(nombreArchivo);

        portadaInput.value = urlData.publicUrl;

        alert('¡Imagen subida correctamente!');

    } catch (error) {
        console.error('Error al subir la imagen:', error);
        alert('No se pudo subir la imagen.');
    }
});

// LISTA DE SERIES Y PELÍCULAS
let todasLasSeries = [];

// MOSTRAR LAS SERIES Y PELÍCULAS (SELECT)
async function cargarSeries() {

    try {

        const usuarioActual = await obtenerUsuarioActual();

        const { data, error } = await supabase
            .from('recomendaciones')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        todasLasSeries = data;

        catalogo.innerHTML = '';

        const textoBusqueda = busquedaInput.value.toLowerCase().trim();

        const seriesFiltradas = todasLasSeries.filter(serie =>
        (serie.titulo || '').toLowerCase().includes(textoBusqueda) ||
        (serie.genero || '').toLowerCase().includes(textoBusqueda)
        );

        for (const serie of seriesFiltradas) {

            const tarjeta = document.createElement('article');
            tarjeta.classList.add('card-serie');

            // IMAGEN
            if (serie.portada) {
                const imagen = document.createElement('img');
                imagen.src = serie.portada;
                imagen.alt = 'Portada de ' + serie.titulo;
                tarjeta.appendChild(imagen);
            }

            // TÍTULO
            const titulo = document.createElement('h3');
            titulo.textContent = serie.titulo;
            tarjeta.appendChild(titulo);

            // GÉNERO
            const genero = document.createElement('p');
            genero.textContent = 'Género: ' + serie.genero;
            tarjeta.appendChild(genero);

            // PUNTUACIÓN
            const puntuacion = document.createElement('p');
            puntuacion.textContent = 'Puntuación: ' + serie.puntuacion + '/10';
            tarjeta.appendChild(puntuacion);

            // RESEÑA
            const resena = document.createElement('p');
            resena.textContent = serie.resena;
            tarjeta.appendChild(resena);

            // CARGAR COMENTARIOS
            cargarComentarios(serie.id, tarjeta);

          // BOTONES EDITAR Y ELIMINAR
    if (usuarioActual && usuarioActual.email === serie.user_email) {

        // BOTÓN EDITAR
        const botonEditar = document.createElement('button');
        botonEditar.textContent = 'Editar';
        botonEditar.classList.add('btn-editar');
        botonEditar.addEventListener('click', function () {
        editarSerie(serie);
        });

        tarjeta.appendChild(botonEditar);

            // BOTÓN ELIMINAR
            const botonEliminar = document.createElement('button');
            botonEliminar.textContent = 'Eliminar';
            botonEliminar.classList.add('btn-eliminar');
            botonEliminar.addEventListener('click', function () {
            eliminarSerie(serie.id);
        });
            tarjeta.appendChild(botonEliminar);

}
        
             catalogo.appendChild(tarjeta);
        }

    } catch (error) {
        console.error('Error al cargar las recomendaciones:', error);
        catalogo.textContent = 'No se pudieron cargar las recomendaciones.';
    }
}


// GUARDAR RECOMENDACIÓN (INSERT)
formulario.addEventListener('submit', async function (event) {

    event.preventDefault();

    const usuarioActual = await obtenerUsuarioActual();

    if (!usuarioActual) {
        alert('Tenés que iniciar sesión para publicar una recomendación.');
        return;
    }
    const recomendacion = {
        titulo: document.getElementById('titulo').value.trim(),
        genero: document.getElementById('genero').value,
        plataforma: document.getElementById('plataforma').value,
        puntuacion: Number(document.getElementById('puntuacion').value),
        fecha: document.getElementById('fecha').value || null,
        portada: portadaInput.value.trim() || null,
        resena: document.getElementById('resena').value.trim(),
        recomendado: document.getElementById('recomendado').checked,
        user_email: usuarioActual.email
    };

        try {

        const id = document.getElementById('id-recomendacion').value;

        let resultado;

        if (id) {

            resultado = await supabase
                .from('recomendaciones')
                .update(recomendacion)
                .eq('id', id);

            alert('¡Recomendación actualizada correctamente!');

        } else {

            resultado = await supabase
                .from('recomendaciones')
                .insert([recomendacion]);

            alert('¡Recomendación guardada correctamente!');

        }

        if (resultado.error) throw resultado.error;

        cancelarEdicion();

        // ACTUALIZAR EL CATÁLOGO AUTOMÁTICAMENTE
         await cargarSeries();

    } catch (error) {

        console.error('Error al guardar:', error);

        alert('No se pudo guardar la recomendación. Revisá los datos y la conexión con Supabase.');
    }
});

// EDITAR RECOMENDACIÓN
function editarSerie(serie) {

    document.getElementById('id-recomendacion').value = serie.id;
    document.getElementById('titulo').value = serie.titulo;
    document.getElementById('genero').value = serie.genero;
    document.getElementById('plataforma').value = serie.plataforma;
    document.getElementById('puntuacion').value = serie.puntuacion;
    document.getElementById('fecha').value = serie.fecha || '';
    document.getElementById('portada').value = serie.portada || '';
    document.getElementById('resena').value = serie.resena || '';
    document.getElementById('recomendado').checked = serie.recomendado;

    tituloForm.textContent = 'Editar Recomendación';
    btnSubmit.textContent = 'Guardar Cambios';

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ELIMINAR RECOMENDACIÓN (DELETE)
async function eliminarSerie(id) {

    const confirmar = confirm('¿Estás segura de que querés eliminar esta recomendación?');

    if (!confirmar) return;

    try {

        const { error } = await supabase
            .from('recomendaciones')
            .delete()
            .eq('id', id);

        if (error) throw error;

        if (document.getElementById('id-recomendacion').value == id) {
            cancelarEdicion();
        }

        alert('¡Recomendación eliminada correctamente!');

        await cargarSeries();

    } catch (error) {

        console.error('Error al eliminar:', error);
        alert('No se pudo eliminar la recomendación.');

    }
}

// RESTAURAR EL FORMULARIO
function cancelarEdicion() {

    formulario.reset();

    document.getElementById('id-recomendacion').value = '';

    tituloForm.textContent = 'Recomendar una película o serie';
    btnSubmit.textContent = 'Publicar Recomendación';

}
// CARGAR EL CATÁLOGO AL ABRIR LA APLICACIÓN
cargarSeries();

// BUSCAR SERIES Y PELÍCULAS
busquedaInput.addEventListener('input', function () {
    cargarSeries();
});

// CARGAR COMENTARIOS DE UNA RECOMENDACIÓN
async function cargarComentarios(id, listaComentarios) {

    const { data, error } = await supabase
        .from('comentarios')
        .select('*')
        .eq('recomendacion_id', id)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error al cargar comentarios:', error);
        return;
    }

    listaComentarios.innerHTML = '';

    data.forEach(function(comentario) {

        const elemento = document.createElement('p');
        elemento.textContent = comentario.user_email + ': ' + comentario.comentario;

        listaComentarios.appendChild(elemento);

    });
}