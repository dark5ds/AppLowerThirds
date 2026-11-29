/* =========================================================
   1. REFERÊNCIAS AOS ELEMENTOS DO HTML
   ========================================================= */
const canvas = document.getElementById('ltCanvas');
const ctx = canvas.getContext('2d', { alpha: true });

const hostNameInput = document.getElementById('hostName');
const socialHandleInput = document.getElementById('socialHandle');
const socialNetworkInput = document.getElementById('socialNetwork');
const resolutionInput = document.getElementById('resolution');
const avatarInput = document.getElementById('avatarInput');
const imgScaleInput = document.getElementById('imgScale');
const scaleValText = document.getElementById('scaleVal');
const resBadge = document.getElementById('resBadge');
const downloadBtn = document.getElementById('downloadBtn');
const statusMsg = document.getElementById('statusMsg');

/* =========================================================
   2. VARIÁVEIS DE ESTADO E CORES
   ========================================================= */
let cachedAvatarCanvas = null; // Guarda a foto já redimensionada para ser instantânea
let renderPending = false;     // Evita redesenhos duplicados no mesmo frame

const COLOR_BLUE = '#094069';   // Azul GeekStorm
const COLOR_YELLOW = '#faba09'; // Amarelo GeekStorm
const COLOR_WHITE = '#ffffff';  // Branco para o nome

/* =========================================================
   3. CARREGAMENTO E OTIMIZAÇÃO DA IMAGEM DO UTILIZADOR
   ========================================================= */
avatarInput.addEventListener('change', function(e) {
    // O [0] é obrigatório para ir buscar a primeira foto selecionada!
    const file = e.target.files[0]; 
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = function() {
        const maxHeight = 600;
        const aspect = img.width / img.height;
        const targetHeight = Math.min(img.height, maxHeight);
        const targetWidth = Math.round(targetHeight * aspect);

        const offscreen = document.createElement('canvas');
        offscreen.width = targetWidth;
        offscreen.height = targetHeight;
        const offCtx = offscreen.getContext('2d');
        offCtx.drawImage(img, 0, 0, targetWidth, targetHeight);

        cachedAvatarCanvas = offscreen;
        URL.revokeObjectURL(objectUrl);
        scheduleDraw();
    };

    img.src = objectUrl;
});


/* =========================================================
   4. AGENDADOR DE DESENHO E EVENTOS EM TEMPO REAL
   ========================================================= */
function scheduleDraw() {
    if (renderPending) return;
    renderPending = true;
    requestAnimationFrame(function() {
        drawLowerThird();
        renderPending = false;
    });
}

resolutionInput.addEventListener('change', function() {
    if (resolutionInput.value === '1080') {
        canvas.width = 1920;
        canvas.height = 1080;
        resBadge.textContent = '1920x1080 (Full HD)';
    } else {
        canvas.width = 1280;
        canvas.height = 720;
        resBadge.textContent = '1280x720 (HD)';
    }
    scheduleDraw();
});

const liveInputs = [hostNameInput, socialHandleInput, socialNetworkInput, imgScaleInput];
liveInputs.forEach(function(element) {
    element.addEventListener('input', function() {
        scaleValText.textContent = imgScaleInput.value + '%';
        scheduleDraw();
    });
});

/* =========================================================
   5. FUNÇÕES AUXILIARES DE DESENHO (Formas e Ícones)
   ========================================================= */
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function drawSocialIcon(ctx, type, x, y, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = size * 0.12;

    if (type === 'instagram') {
        roundRect(ctx, x, y, size, size, size * 0.28);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size * 0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + size * 0.76, y + size * 0.24, size * 0.06, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 'youtube') {
        roundRect(ctx, x, y + size * 0.15, size, size * 0.7, size * 0.18);
        ctx.fill();
        ctx.fillStyle = COLOR_BLUE;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.4, y + size * 0.32);
        ctx.lineTo(x + size * 0.68, y + size * 0.5);
        ctx.lineTo(x + size * 0.4, y + size * 0.68);
        ctx.closePath();
        ctx.fill();
    } else if (type === 'twitter') {
        ctx.font = '900 ' + (size * 0.9) + 'px sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText('𝕏', x + size * 0.1, y);
    } else if (type === 'tiktok') {
        ctx.font = '900 ' + (size * 0.9) + 'px sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText('♪', x + size * 0.15, y);
    } else if (type === 'twitch') {
        roundRect(ctx, x + size * 0.1, y, size * 0.8, size * 0.8, size * 0.15);
        ctx.stroke();
        ctx.fillRect(x + size * 0.35, y + size * 0.25, size * 0.1, size * 0.28);
        ctx.fillRect(x + size * 0.58, y + size * 0.25, size * 0.1, size * 0.28);
    }
    ctx.restore();
}

function drawPlaceholderAvatar(ctx, x, y, width, height, scale) {
    ctx.save();
    ctx.fillStyle = '#e2e8f0';

    const centerX = x + width / 2;
    const headRadius = width * 0.26;
    const headY = y + height * 0.32;

    // Cabeça
    ctx.beginPath();
    ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();

    // Tronco / Ombros
    ctx.beginPath();
    ctx.arc(centerX, y + height * 0.98, width * 0.44, Math.PI, 0, false);
    ctx.fill();

    // Texto guia
    ctx.fillStyle = COLOR_BLUE;
    ctx.font = 'bold ' + (18 * scale) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TUA FOTO', centerX, y + height * 0.82);
    ctx.restore();
}

/* =========================================================
   6. FUNÇÃO PRINCIPAL DE DESENHO (OTIMIZADA)
   ========================================================= */
function drawLowerThird() {
    const W = canvas.width;
    const H = canvas.height;
    const scale = W / 1920;

    // Limpa o ecrã deixando o fundo transparente
    ctx.clearRect(0, 0, W, H);

    const name = hostNameInput.value.trim() || 'Nome do Convidado';
    const handle = socialHandleInput.value.trim();
    const network = socialNetworkInput.value;
    const imgMultiplier = parseInt(imgScaleInput.value, 10) / 100;

    const marginX = 65 * scale;
    const marginY = 65 * scale;
    const barHeight = 140 * scale;
    const barY = H - marginY - barHeight;

    // Tamanho da imagem sem fundo
    const baseImgHeight = 260 * scale * imgMultiplier;
    let imgDrawWidth = 210 * scale * imgMultiplier;
    let imgDrawHeight = baseImgHeight;

    if (cachedAvatarCanvas) {
        const aspect = cachedAvatarCanvas.width / cachedAvatarCanvas.height;
        imgDrawWidth = imgDrawHeight * aspect;
    }

    const overlap = 25 * scale;
    const boxX = marginX + imgDrawWidth - overlap;

    const nameFontSize = 48 * scale;
    const handleFontSize = 28 * scale;

    ctx.font = '800 ' + nameFontSize + 'px "Segoe UI", Roboto, sans-serif';
    const nameWidth = ctx.measureText(name).width;

    ctx.font = '600 ' + handleFontSize + 'px "Segoe UI", Roboto, sans-serif';
    const iconSpace = (network !== 'none' && handle) ? (38 * scale) : 0;
    const handleWidth = handle ? (ctx.measureText(handle).width + iconSpace) : 0;

    const contentWidth = Math.max(nameWidth, handleWidth);
    const paddingLeft = 42 * scale;
    const paddingRight = 50 * scale;
    const accentStripeWidth = 14 * scale;
    const boxWidth = Math.max(320 * scale, contentWidth + paddingLeft + paddingRight);

    // PASSO A: Sombra leve simulada
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    roundRect(ctx, boxX + (6 * scale), barY + (8 * scale), boxWidth, barHeight, 16 * scale);
    ctx.fill();

    // PASSO B: Caixa principal Azul GeekStorm (#094069)
    ctx.fillStyle = COLOR_BLUE;
    roundRect(ctx, boxX, barY, boxWidth, barHeight, 16 * scale);
    ctx.fill();

    // PASSO C: Faixa vertical Amarela GeekStorm (#faba09) à direita
    ctx.fillStyle = COLOR_YELLOW;
    roundRect(ctx, boxX + boxWidth - accentStripeWidth, barY, accentStripeWidth, barHeight, 6 * scale);
    ctx.fill();

    // PASSO D: Linha divisória amarela subtil
    const textStartX = boxX + paddingLeft;
    const dividerY = barY + (barHeight * 0.56);
    if (handle) {
        ctx.fillStyle = 'rgba(250, 186, 9, 0.35)';
        ctx.fillRect(textStartX, dividerY, boxWidth - paddingLeft - paddingRight, 2 * scale);
    }

    // PASSO E: Nome a branco
    ctx.fillStyle = COLOR_WHITE;
    ctx.font = '800 ' + nameFontSize + 'px "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    const nameY = handle ? (barY + barHeight * 0.33) : (barY + barHeight * 0.5);
    ctx.fillText(name, textStartX, nameY);

    // PASSO F: Ícone e @ a amarelo
    if (handle) {
        const handleY = barY + barHeight * 0.77;
        let currentX = textStartX;

        if (network !== 'none') {
            const iconSize = 26 * scale;
            drawSocialIcon(ctx, network, currentX, handleY - iconSize / 2, iconSize, COLOR_YELLOW);
            currentX += iconSize + (10 * scale);
        }

        ctx.fillStyle = COLOR_YELLOW;
        ctx.font = '600 ' + handleFontSize + 'px "Segoe UI", Roboto, sans-serif';
        ctx.fillText(handle, currentX, handleY);
    }

    // PASSO G: Desenhar a foto já otimizada
    const imgX = marginX;
    const imgY = (H - marginY) - imgDrawHeight + (8 * scale);

    if (cachedAvatarCanvas) {
        ctx.drawImage(cachedAvatarCanvas, imgX, imgY, imgDrawWidth, imgDrawHeight);
    } else {
        drawPlaceholderAvatar(ctx, imgX, imgY, imgDrawWidth, imgDrawHeight, scale);
    }
}

/* =========================================================
   7. EXPORTAÇÃO RÁPIDA PARA PNG (USANDO BLOB)
   ========================================================= */
downloadBtn.addEventListener('click', function() {
    downloadBtn.textContent = 'A gerar PNG...';
    downloadBtn.disabled = true;

    const safeName = (hostNameInput.value.trim() || 'lower_third')
        .toLowerCase()
        .replace(/[^a-z0-9]/gi, '_');
    const res = resolutionInput.value;

    canvas.toBlob(function(blob) {
        if (!blob) {
            statusMsg.style.display = 'block';
            statusMsg.textContent = 'Erro ao exportar: abre o index.html no Google Chrome.';
            downloadBtn.textContent = 'Descarregar PNG Transparente';
            downloadBtn.disabled = false;
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'GS_' + safeName + '_' + res + 'p.png';
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);

        statusMsg.style.display = 'block';
        statusMsg.textContent = 'Imagem PNG descarregada com sucesso!';
        downloadBtn.textContent = 'Descarregar PNG Transparente';
        downloadBtn.disabled = false;
    }, 'image/png');
});

/* =========================================================
   8. ARRANQUE INICIAL
   ========================================================= */
scheduleDraw();






