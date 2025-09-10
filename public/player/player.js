document.addEventListener('DOMContentLoaded', () => {
    const auth = firebase.auth();
    const db = firebase.firestore();

    const mainVideo = document.getElementById('main-video');
    const videoTitle = document.getElementById('video-title');
    const videoSport = document.getElementById('video-sport');
    const videoDate = document.getElementById('video-date');
    const videoUploader = document.getElementById('video-uploader');
    const videoPlaylist = document.getElementById('video-playlist');
    const commentForm = document.getElementById('comment-form');
    const commentInput = document.getElementById('comment-input');
    const commentsList = document.getElementById('comments-list');

    let currentUser = null;
    let currentVideoId = null;
    let allVideos = [];
    let unsubscribeComments = null; // Para parar de ouvir os comentários antigos

    auth.onAuthStateChanged(user => {
        currentUser = user;
        // Se o vídeo já carregou, recarrega os comentários para mostrar o botão de apagar
        if (currentVideoId) {
            loadComments(currentVideoId);
        }
    });

    const urlParams = new URLSearchParams(window.location.search);
    const sportParam = urlParams.get('esporte');

    db.collection('videos').where('sport', '==', sportParam).orderBy('createdAt', 'desc').get()
        .then(snapshot => {
            if (snapshot.empty) {
                videoTitle.textContent = "Nenhum vídeo encontrado para este esporte.";
                return;
            }
            snapshot.forEach(doc => {
                allVideos.push({ id: doc.id, ...doc.data() });
            });
            renderPlaylist();
            if (allVideos.length > 0) {
                loadVideo(allVideos[0]);
            }
        });

    function loadVideo(videoData) {
        currentVideoId = videoData.id;
        mainVideo.src = videoData.videoUrl;
        videoTitle.textContent = videoData.title;
        videoSport.textContent = videoData.sport.charAt(0).toUpperCase() + videoData.sport.slice(1);
        videoDate.textContent = `Enviado em: ${videoData.createdAt.toDate().toLocaleDateString('pt-BR')}`;
        videoUploader.textContent = `Por: ${videoData.uploaderEmail}`;
        
        updatePlaylistActiveState(currentVideoId);
        loadComments(currentVideoId);
    }

    function renderPlaylist() { /* ... (esta função continua igual à anterior) ... */ }
    function updatePlaylistActiveState(videoId) { /* ... (esta função continua igual à anterior) ... */ }

    // --- FUNÇÃO DE COMENTÁRIOS ATUALIZADA PARA TEMPO REAL ---
    function loadComments(videoId) {
        commentsList.innerHTML = 'Carregando comentários...';
        
        // Se já estávamos "ouvindo" os comentários de outro vídeo, paramos
        if (unsubscribeComments) {
            unsubscribeComments();
        }

        // Começa a "ouvir" em tempo real a subcoleção de comentários
        unsubscribeComments = db.collection('videos').doc(videoId).collection('comments').orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                if (snapshot.empty) {
                    commentsList.innerHTML = '<p>Nenhum comentário ainda. Seja o primeiro!</p>';
                    return;
                }
                commentsList.innerHTML = '';
                snapshot.forEach(doc => {
                    const comment = doc.data();
                    const commentId = doc.id;
                    const commentEl = document.createElement('div');
                    commentEl.classList.add('comment-item');

                    const dateString = comment.createdAt ? comment.createdAt.toDate().toLocaleString('pt-BR') : 'agora';

                    // Lógica para adicionar o botão de apagar
                    let deleteButtonHTML = '';
                    if (currentUser && currentUser.uid === comment.authorUid) {
                        deleteButtonHTML = `<button class="delete-comment-btn" data-commentid="${commentId}" title="Apagar comentário">&times;</button>`;
                    }

                    commentEl.innerHTML = `
                        <p>
                            <span class="comment-author">${comment.authorName}</span>
                            <span class="comment-date">${dateString}</span>
                        </p>
                        <p class="comment-text">${comment.text}</p>
                        ${deleteButtonHTML}
                    `;
                    commentsList.appendChild(commentEl);
                });
            });
    }

    // --- LÓGICA DE ENVIO DE COMENTÁRIO APRIMORADA ---
    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const commentText = commentInput.value;
        const submitButton = e.target.querySelector('button');

        if (!currentUser) { alert("Você precisa estar logado para comentar."); return; }
        if (!currentVideoId) { alert("Selecione um vídeo para comentar."); return; }
        if (commentText.trim() === '') return;

        // Feedback visual para o usuário
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';

        db.collection('usuarios').doc(currentUser.uid).get().then(doc => {
            const authorName = doc.data().nome || currentUser.email;

            db.collection('videos').doc(currentVideoId).collection('comments').add({
                text: commentText,
                authorUid: currentUser.uid,
                authorName: authorName,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                commentInput.value = ''; // Limpa o campo
            }).catch(error => {
                console.error("Erro ao enviar comentário: ", error);
                alert("Não foi possível enviar seu comentário.");
            }).finally(() => {
                // Reativa o botão, seja em caso de sucesso ou erro
                submitButton.disabled = false;
                submitButton.textContent = 'Enviar Comentário';
            });
        });
    });

    // --- LÓGICA PARA APAGAR COMENTÁRIOS (EVENT DELEGATION) ---
    commentsList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-comment-btn')) {
            const commentId = e.target.dataset.commentid;
            
            if (confirm("Tem certeza que deseja apagar este comentário?")) {
                db.collection('videos').doc(currentVideoId).collection('comments').doc(commentId).delete()
                .then(() => console.log("Comentário apagado com sucesso."))
                .catch(error => console.error("Erro ao apagar comentário: ", error));
            }
        }
    });

    // ... (copie as funções renderPlaylist e updatePlaylistActiveState da versão anterior)
    function renderPlaylist() {
        videoPlaylist.innerHTML = '';
        allVideos.forEach(video => {
            const videoItem = document.createElement('div');
            videoItem.classList.add('video-playlist-item');
            videoItem.dataset.videoid = video.id;
            videoItem.innerHTML = `
                <div class="playlist-info">
                    <p class="playlist-title">${video.title}</p>
                    <p class="playlist-uploader">${video.uploaderEmail}</p>
                </div>
            `;
            videoItem.addEventListener('click', () => loadVideo(video));
            videoPlaylist.appendChild(videoItem);
        });
    }
    
    function updatePlaylistActiveState(videoId) {
        document.querySelectorAll('.video-playlist-item').forEach(item => {
            item.classList.remove('active-video');
            if (item.dataset.videoid === videoId) {
                item.classList.add('active-video');
            }
        });
    }
});