document.addEventListener('DOMContentLoaded', () => {
    const auth = firebase.auth();
    const db = firebase.firestore();

    const greetingElement = document.getElementById('user-greeting');
    const logoutButton = document.getElementById('logout-button');

    // onAuthStateChanged é o "vigia" do Firebase.
    // Ele verifica AUTOMATICAMENTE se o usuário está logado ou não,
    // toda vez que a página carrega.
    // No início do seu home.js (e outros scripts de páginas protegidas)

    auth.onAuthStateChanged((user) => {
        if (user) {
            // SIMPLESMENTE VERIFICA SE O USUÁRIO EXISTE.
            // Se chegou aqui, o login foi bem-sucedido.
            console.log("Usuário logado:", user.uid);
            fetchUserData(user.uid); // Continua o fluxo normal da página

        } else {
            // Usuário não está logado. Redireciona para o login.
            console.log("Nenhum usuário logado.");
            window.location.href = '/index.html';
        }
    });

    /**
     * Busca os dados do usuário no Firestore usando o UID.
     * @param {string} uid O ID único do usuário.
     */
    function fetchUserData(uid) {
        const userDocRef = db.collection('usuarios').doc(uid);

        userDocRef.get().then((doc) => {
            if (doc.exists) {
                const userData = doc.data();
                const userName = userData.nome;
                const userCargo = userData.cargo; // <-- PEGAMOS O CARGO AQUI

                if (greetingElement) {
                greetingElement.textContent = `Olá, ${userName}!`;
                }

                // --- LÓGICA DE EXIBIÇÃO POR CARGO ---
                const uploadBtn = document.getElementById('upload-btn');
                const analiseBtn = document.getElementById('analise-btn');
                const adminBtn = document.getElementById('admin-btn');
                
                if (uploadBtn) {
                    uploadBtn.style.display = 'inline-flex';
                }
                // Mostra o botão de Upload se for técnico ou admin
                if (userCargo === 'tecnico' || userCargo === 'admin') {
                    if (uploadBtn) uploadBtn.style.display = 'inline-flex';
                    if (analiseBtn) analiseBtn.style.display = 'inline-flex';
                }
                
                // Mostra o botão de Admin APENAS se for admin
                if (userCargo === 'admin') {
                    if (adminBtn) adminBtn.style.display = 'inline-flex';
                }

            } else {
                console.error("Erro: Documento do usuário não encontrado no Firestore!");
            }
        }).catch((error) => {
            console.error("Erro ao buscar dados do usuário:", error);
        });
    }
    // --- LÓGICA PARA O BOTÃO DE VOLTAR PARA A HOME ---
    const backToHomeBtn = document.getElementById('back-to-home-btn');
    if (backToHomeBtn) {
        backToHomeBtn.addEventListener('click', () => {
            // Ao clicar, redireciona para a página home.html
            window.location.href = '/home.html';
        });
    }

    // --- O RESTO DO SEU CÓDIGO DO PLAYER CONTINUA AQUI ---
    // Ex: const videoPlayer = document.getElementById('main-video');
    // if (videoPlayer) { ... }
 
    // --- LÓGICA DO BOTÃO DE LOGOUT ---
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            auth.signOut()
                .then(() => {
                    // Logout bem-sucedido
                    console.log("Usuário deslogado com sucesso.");
                    alert("Você saiu da sua conta.");
                    window.location.href = '/index.html'; // Redireciona para o login
                })
                .catch((error) => {
                    // Ocorreu um erro
                    console.error("Erro ao fazer logout:", error);
                    alert("Ocorreu um erro ao tentar sair.");
                });
        });
    }
});