
// CARGAR LOS COMENTARIOS DE UNA RECOMENDACIÓN
async function cargarComentarios(recomendacionId, tarjeta) {

    const seccion = document.createElement('section');
    seccion.classList.add('seccion-comentarios');

    const titulo = document.createElement('h4');
    titulo.textContent = 'Comentarios';
    seccion.appendChild(titulo);

    const lista = document.createElement('div');
    lista.classList.add('lista-comentarios');
    seccion.appendChild(lista);

    try {
        const { data, error } = await supabase
            .from('comentarios')
            .select('*')
            .eq('recomendacion_id', recomendacionId)
            .order('created_at', { ascending: true });

        if (error) throw error;

        if (data.length === 0) {
            lista.textContent = 'Todavía no hay comentarios.';
        } else {
            data.forEach(function(item) {
                const comentario = document.createElement('p');
                comentario.textContent =
                    item.user_email + ': ' + item.comentario;

                lista.appendChild(comentario);
            });
        }

    } catch (error) {
        console.error('Error al cargar comentarios:', error);
        lista.textContent = 'No se pudieron cargar los comentarios.';
    }

    // FORMULARIO PARA COMENTAR
    const usuario = await obtenerUsuarioActual();

    if (usuario) {

        const formularioComentario = document.createElement('form');

        const campoComentario = document.createElement('textarea');
        campoComentario.placeholder = 'Escribí tu comentario...';
        campoComentario.required = true;

        const boton = document.createElement('button');
        boton.type = 'submit';
        boton.textContent = 'Publicar comentario';

        formularioComentario.appendChild(campoComentario);
        formularioComentario.appendChild(boton);

        formularioComentario.addEventListener('submit', async function(event) {
            event.preventDefault();

            const texto = campoComentario.value.trim();

            if (!texto) return;

            const { error } = await supabase
                .from('comentarios')
                .insert([{
                    recomendacion_id: recomendacionId,
                    user_email: usuario.email,
                    comentario: texto
                }]);

            if (error) {
                console.error('Error al publicar comentario:', error);
                alert('No se pudo publicar el comentario.');
                return;
            }

            alert('¡Comentario publicado correctamente!');

            tarjeta.querySelector('.seccion-comentarios')?.remove();

            await cargarComentarios(recomendacionId, tarjeta);
        });

        seccion.appendChild(formularioComentario);
    }

    tarjeta.appendChild(seccion);
}
