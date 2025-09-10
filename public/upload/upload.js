document.addEventListener('DOMContentLoaded', () => {
    // --- Substitua com suas informações da Cloudinary ---
    const CLOUD_NAME = "dzauitvgj";
    const UPLOAD_PRESET = "ifsc_videos";
    // ---------------------------------------------------

    const auth = firebase.auth();
    const db = firebase.firestore();

    // Referências aos novos elementos do HTML
    const dropZone = document.getElementById('drop-zone');
    const videoFileInput = document.getElementById('video-file');
    const fileNameDisplay = document.getElementById('file-name');
    const uploadForm = document.getElementById('upload-form');
    const progressContainer = document.querySelector('.progress-container');
    const progressBarFill = document.getElementById('progress-bar-fill');
    const uploadStatus = document.getElementById('upload-status');
    const submitBtn = document.getElementById('submit-btn');

    let currentUser = null;
    let selectedFile = null;

    auth.onAuthStateChanged((user) => {
        if (!user) {
            alert("Você precisa estar logado para enviar vídeos.");
            window.location.href = '/index.html';
        } else {
            currentUser = user;
        }
    });

    // --- LÓGICA DO DRAG-AND-DROP ---
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    // Permite clicar na área para abrir o seletor de arquivos
    dropZone.addEventListener('click', () => {
        videoFileInput.click();
    });

    // Atualiza a interface quando um arquivo é selecionado pelo seletor
    videoFileInput.addEventListener('change', () => {
        if (videoFileInput.files.length > 0) {
            handleFile(videoFileInput.files[0]);
        }
    });

    function handleFile(file) {
        if (file && file.type.startsWith('video/')) {
            selectedFile = file;
            fileNameDisplay.textContent = `Arquivo selecionado: ${file.name}`;
        } else {
            selectedFile = null;
            fileNameDisplay.textContent = 'Por favor, selecione um arquivo de vídeo válido.';
        }
    }
    
    // --- LÓGICA DO ENVIO DO FORMULÁRIO (UPLOAD) ---
    uploadForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const title = document.getElementById('video-title').value;
        const sport = document.getElementById('video-sport').value;

        if (!selectedFile || !title || !sport) {
            alert("Por favor, preencha todos os campos e selecione um vídeo.");
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
        progressContainer.style.display = 'block';

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('upload_preset', UPLOAD_PRESET);

        const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`;

        const xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        
        // Atualiza a barra de progresso
        xhr.upload.onprogress = function(e) {
            if (e.lengthComputable) {
                const progress = (e.loaded / e.total) * 100;
                progressBarFill.style.width = progress + '%';
                uploadStatus.textContent = `Enviando: ${Math.round(progress)}%`;
            }
        };

        xhr.onload = function() {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                uploadStatus.textContent = 'Upload completo! Salvando informações...';
                
                db.collection("videos").add({
                    title: title, sport: sport, videoUrl: data.secure_url,
                    uploaderUid: currentUser.uid, uploaderEmail: currentUser.email,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                }).then(() => {
                    alert("Vídeo enviado e informações salvas com sucesso!");
                    window.location.href = '/home.html';
                }).catch(error => console.error("Erro ao salvar no Firestore:", error));

            } else {
                alert('Ocorreu um erro durante o upload.');
                console.error('Erro no upload:', xhr.responseText);
                submitBtn.disabled = false;
                submitBtn.textContent = 'Enviar';
            }
        };
        
        xhr.send(formData);
    });
});

