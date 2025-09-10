document.addEventListener('DOMContentLoaded', () => {
    const auth = firebase.auth();
    const db = firebase.firestore();
    const videoTableBody = document.getElementById('video-table-body');
    const sportFilter = document.getElementById('sport-filter');
    const sortOrder = document.getElementById('sort-order');

    // 1. VERIFICAÇÃO DE SEGURANÇA
    auth.onAuthStateChanged(user => {
        if (user) {
            db.collection('usuarios').doc(user.uid).get().then(doc => {
                const userData = doc.data();
                if (userData && (userData.cargo === 'admin' || userData.cargo === 'tecnico')) {
                    // Se for admin ou tecnico, carrega os vídeos
                    loadVideos();
                } else {
                    alert("Acesso negado. Apenas Técnicos e Administradores podem ver esta página.");
                    window.location.href = '/home.html';
                }
            });
        } else {
            alert("Você precisa estar logado para acessar esta página.");
            window.location.href = '/index.html';
        }
    });

    // 2. FUNÇÃO PARA CARREGAR E EXIBIR OS VÍDEOS
    function loadVideos() {
        const selectedSport = sportFilter.value;
        const selectedOrder = sortOrder.value;

        // Cria a consulta base
        let query = db.collection('videos');

        // Adiciona o filtro de esporte, se um for selecionado
        if (selectedSport !== 'todos') {
            query = query.where('sport', '==', selectedSport);
        }

        // Adiciona a ordenação por data
        query = query.orderBy('createdAt', selectedOrder);

        query.get().then(snapshot => {
            if (snapshot.empty) {
                videoTableBody.innerHTML = '<tr><td colspan="5">Nenhum vídeo encontrado.</td></tr>';
                return;
            }

            let html = '';
            snapshot.forEach(doc => {
                const video = doc.data();
                // Formata a data para o padrão brasileiro
                const date = video.createdAt.toDate().toLocaleDateString('pt-BR');

                html += `
                    <tr>
                        <td>${video.title}</td>
                        <td>${video.sport}</td>
                        <td>${video.uploaderEmail}</td>
                        <td>${date}</td>
                        <td>
                            <a href="${video.videoUrl}" target="_blank" class="video-link-btn">Assistir</a>
                        </td>
                    </tr>
                `;
            });
            videoTableBody.innerHTML = html;
        }).catch(handleFirestoreError); // Lida com erros, incluindo o de índice
    }

    // 3. EVENTOS PARA OS CONTROLES DE FILTRO
    sportFilter.addEventListener('change', loadVideos);
    sortOrder.addEventListener('change', loadVideos);

    // 4. FUNÇÃO PARA LIDAR COM ERROS DO FIRESTORE (INCLUINDO O ERRO DE ÍNDICE)
    function handleFirestoreError(error) {
        console.error("Erro ao buscar vídeos:", error);
        // Verifica se o erro é de índice faltando
        if (error.code === 'failed-precondition') {
            videoTableBody.innerHTML = `<tr><td colspan="5">Erro: Um índice do banco de dados é necessário para esta consulta. Por favor, verifique o console para o link de criação.</td></tr>`;
            alert("Atenção: Para esta consulta funcionar, é preciso criar um índice no Firestore. O link para criação está no console do navegador (F12).");
        } else {
            videoTableBody.innerHTML = `<tr><td colspan="5">Ocorreu um erro ao carregar os vídeos.</td></tr>`;
        }
    }
});