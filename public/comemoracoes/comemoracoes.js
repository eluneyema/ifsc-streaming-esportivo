document.addEventListener('DOMContentLoaded', () => {

    const grid = document.getElementById('celebration-grid');

    // Verifica se o objeto de dados e a grade existem na página.
    if (!videosPorEsporte || !grid) {
        console.error("Dados dos vídeos (de data.js) ou a grade de comemorações não foram encontrados!");
        return;
    }

    // Itera sobre cada esporte (futebol, surf, etc.) dentro do objeto videosPorEsporte.
    for (const esporte in videosPorEsporte) {
        
        const videos = videosPorEsporte[esporte];

        // Itera sobre cada vídeo dentro da lista do esporte atual.
        videos.forEach((video, index) => {
            
            // Verifica se o vídeo está marcado com a propriedade 'isCelebration'.
            if (video.isCelebration) {
                
                // 1. Cria o elemento do card, que é um link (<a>).
                const card = document.createElement('a');
                card.classList.add('sport-card');

                // 2. Define o link de destino, passando o esporte e o índice do vídeo.
                card.href = `projeto_videos/player.html?esporte=${esporte}&videoIndex=${index}`;
                
                // 3. Cria o elemento da imagem.
                const img = document.createElement('img');
                img.src = `projeto_videos/imagens/capa_${esporte}.jpg`; // Reutiliza a imagem de capa da categoria.
                img.alt = video.title;

                // 4. Cria o elemento do título.
                const titleDiv = document.createElement('div');
                titleDiv.classList.add('card-title');
                titleDiv.textContent = video.title;

                // 5. Monta o card, adicionando a imagem e o título dentro do link.
                card.appendChild(img);
                card.appendChild(titleDiv);

                // 6. Adiciona o card recém-criado à grade na página.
                grid.appendChild(card);
            }
        });
    }
});