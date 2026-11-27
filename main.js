
// CAMPOS DEL FORMULARIO
const imagenInput = document.getElementById('imagen-file');
const portadaInput = document.getElementById('portada');
const formulario = document.getElementById('form-recomendacion');
const catalogo = document.getElementById('grid-series');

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


// MOSTRAR LAS SERIES Y PELÍCULAS (SELECT)
async function cargarSeries() {

    try {
        const { data, error } = await supabase
            .from('recomendaciones')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        catalogo.innerHTML = '';

        data.forEach(function (serie) {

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

            catalogo.appendChild(tarjeta);
        });

    } catch (error) {
        console.error('Error al cargar las recomendaciones:', error);
        catalogo.textContent = 'No se pudieron cargar las recomendaciones.';
    }
}


// GUARDAR RECOMENDACIÓN (INSERT)
formulario.addEventListener('submit', async function (event) {

    event.preventDefault();

    const recomendacion = {
        titulo: document.getElementById('titulo').value.trim(),
        genero: document.getElementById('genero').value,
        plataforma: document.getElementById('plataforma').value,
        puntuacion: Number(document.getElementById('puntuacion').value),
        fecha: document.getElementById('fecha').value || null,
        portada: portadaInput.value.trim() || null,
        resena: document.getElementById('resena').value.trim(),
        recomendado: document.getElementById('recomendado').checked
    };

    try {

        const { error } = await supabase
            .from('recomendaciones')
            .insert([recomendacion]);

        if (error) throw error;

        alert('¡Recomendación guardada correctamente!');

        formulario.reset();

        // ACTUALIZAR EL CATÁLOGO AUTOMÁTICAMENTE
        await cargarSeries();

    } catch (error) {

        console.error('Error al guardar:', error);

        alert('No se pudo guardar la recomendación. Revisá los datos y la conexión con Supabase.');
    }
});


// CARGAR EL CATÁLOGO AL ABRIR LA APLICACIÓN
cargarSeries();
