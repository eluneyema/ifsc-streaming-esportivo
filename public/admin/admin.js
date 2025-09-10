document.addEventListener('DOMContentLoaded', () => {
    const auth = firebase.auth();
    const db = firebase.firestore();
    const userTableBody = document.getElementById('user-table-body');

    // 1. VERIFICAÇÃO DE SEGURANÇA (O PASSO MAIS IMPORTANTE)
    auth.onAuthStateChanged(user => {
        if (user) {
            // Usuário está logado, agora verifica se é admin
            db.collection('usuarios').doc(user.uid).get().then(doc => {
                const userData = doc.data();
                if (userData && userData.cargo === 'admin') {
                    // Se for admin, carrega a lista de usuários
                    loadUsers();
                } else {
                    // Se não for admin, expulsa da página
                    alert("Acesso negado. Você não tem permissão para ver esta página.");
                    window.location.href = '/home.html';
                }
            });
        } else {
            // Se não estiver logado, expulsa da página
            alert("Você precisa estar logado como administrador para acessar esta página.");
            window.location.href = '/index.html';
        }
    });

    // 2. FUNÇÃO PARA CARREGAR E EXIBIR OS USUÁRIOS
    function loadUsers() {
        db.collection('usuarios').get().then(snapshot => {
            let html = '';
            snapshot.forEach(doc => {
                const user = doc.data();
                const roles = ['aluno', 'tecnico', 'admin'];
                
                // Cria as opções do select, com o cargo atual do usuário pré-selecionado
                const options = roles.map(role => 
                    `<option value="${role}" ${user.cargo === role ? 'selected' : ''}>${role}</option>`
                ).join('');

                html += `
                    <tr>
                        <td>${user.nome}</td>
                        <td>${user.email}</td>
                        <td>${user.cargo}</td>
                        <td>
                            <select class="role-select" data-uid="${user.uid}">
                                ${options}
                            </select>
                        </td>
                        <td>
                            <button class="save-role-btn" data-uid="${user.uid}">Salvar</button>
                        </td>
                    </tr>
                `;
            });
            userTableBody.innerHTML = html;
        });
    }

    // 3. LÓGICA PARA ATUALIZAR O CARGO
    userTableBody.addEventListener('click', (event) => {
        // Verifica se o clique foi em um botão de salvar
        if (event.target.classList.contains('save-role-btn')) {
            const userUid = event.target.dataset.uid;
            // Encontra o <select> correspondente ao botão clicado
            const newRole = document.querySelector(`.role-select[data-uid="${userUid}"]`).value;
            
            updateUserRole(userUid, newRole);
        }
    });

    function updateUserRole(uid, newRole) {
        db.collection('usuarios').doc(uid).update({
            cargo: newRole
        })
        .then(() => {
            alert('Cargo do usuário atualizado com sucesso!');
            loadUsers(); // Recarrega a tabela para mostrar a alteração
        })
        .catch(error => {
            console.error("Erro ao atualizar o cargo:", error);
            alert('Ocorreu um erro ao atualizar o cargo.');
        });
    }
});