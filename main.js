
// CAMPOS DEL FORMULARIO
const imagenInput = document.getElementById('imagen-file');
const portadaInput = document.getElementById('portada');
const formulario = document.getElementById('form-recomendacion');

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


// GUARDAR RECOMENDACIÓN EN SUPABASE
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

    } catch (error) {

        console.error('Error al guardar:', error);

        alert('No se pudo guardar la recomendación. Revisá los datos y la conexión con Supabase.');
    }
});
