document.addEventListener('DOMContentLoaded', () => {
    // Acessa os serviços de autenticação do Firebase que foram inicializados no HTML
    const auth = firebase.auth();

    // --- Lógica para a PÁGINA DE CADASTRO (VERSÃO ATUALIZADA) ---
    const cadastroForm = document.getElementById('cadastro-form');
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const fullname = document.getElementById('fullname').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            if (!email.endsWith('@aluno.ifsc.edu.br')) {
                alert('Erro: Por favor, use um e-mail institucional válido (@aluno.ifsc.edu.br).');
                return;
            }

            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    const user = userCredential.user;
                    const db = firebase.firestore();

                    // Salva os dados diretamente, sem enviar e-mail
                    return db.collection("usuarios").doc(user.uid).set({
                        nome: fullname,
                        email: email,
                        uid: user.uid,
                        cargo: 'aluno',
                        dataCadastro: firebase.firestore.FieldValue.serverTimestamp()
                    });
                })
                .then(() => {
                    // Mensagem de sucesso direto
                    alert(`Bem-vindo, ${fullname}! Conta criada com sucesso.`);
                    
                    // Redirecionamento de volta para a home
                    window.location.href = '/home.html';
                })
                .catch((error) => {
                    console.error('Erro no cadastro:', error);
                    alert('Ocorreu um erro ao criar a conta: ' + error.message);
                });
        });
    }

    // --- Lógica para a PÁGINA DE LOGIN ---
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault(); // Impede o recarregamento da página

            // Pega os valores dos campos de login
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            // --- CHAMADA PARA O FIREBASE ---
            // Tenta fazer o login do usuário com o e-mail e senha
            auth.signInWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // Se o login for bem-sucedido...
                    console.log('Login realizado com sucesso!', userCredential.user);
                    alert('Login bem-sucedido! Redirecionando...');

                    // Redireciona o usuário para a página principal
                    window.location.href = '/home.html';
                })
                .catch((error) => {
                    // Se ocorrer um erro durante o login...
                    console.error('Erro no login:', error);
                    // Mostra uma mensagem de erro genérica e segura
                    alert('E-mail ou senha incorretos. Por favor, tente novamente.');
                });
        });
    }
});