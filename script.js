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
const logoInput = document.getElementById('logoInput');
const imgScaleInput = document.getElementById('imgScale');
const scaleValText = document.getElementById('scaleVal');
const resBadge = document.getElementById('resBadge');

const playAnimBtn = document.getElementById('playAnimBtn');
const recordVideoBtn = document.getElementById('recordVideoBtn');
const downloadPngBtn = document.getElementById('downloadPngBtn');
const statusMsg = document.getElementById('statusMsg');

/* =========================================================
   2. VARIÁVEIS DE ESTADO, CORES E ANIMAÇÃO
   ========================================================= */
let cachedAvatarCanvas = null; // Foto otimizada do convidado/host
let cachedLogoCanvas = null;   // Logo otimizado da GeekStorm
let renderPending = false;
let isAnimating = false;
let animFrameId = null;
/*
const COLOR_BLUE = '#094069';
const COLOR_BLUE_DARK = '#052640';
const COLOR_YELLOW = '#faba09';
const COLOR_WHITE = '#ffffff';
*/
let COLOR_BLUE = '#094069';         // Cor Primária (Fundo/Barra)
let COLOR_BLUE_DARK = '#052640';    // Cor Secundária (Gradiente/Sombra)
let COLOR_YELLOW = '#faba09';       // Cor de Destaque (Accent)
let COLOR_WHITE = '#ffffff';        // Cor de Texto/Contraste
let LOGO_PATH = 'logo/logo.png';    // Caminho do Logo

const THEMES = {
    default: {
        blue: '#094069', dark: '#052640', yellow: '#faba09', white: '#ffffff', logo: 'logo/logo.png'
    },
    gs_podcast: {
        blue: '#094069', dark: '#052640', yellow: '#faba09', white: '#ffffff', logo: 'logo/logo.png'
    },
    fora_consola: {
        blue: '#000000', dark: '#094069', yellow: '#f3b509', white: '#faba09', logo: 'logo/logo.png'
    },
    ficha_tecnica: {
        blue: '#ffffff', dark: '#eeeeee', yellow: '#faba09', white: '#faba09', logo: 'logo/logo.png'
    },
    ntsc: {
        blue: '#00010b', dark: '#024101', yellow: '#aa9405', white: '#024101', logo: 'logo/logo.png'
    },
    discussao_dorayakis: {
        blue: '#f6e7d5', dark: '#dbae97', yellow: '#432a19', white: '#432a19', logo: 'logo/logo.png'
    }
};

const ANIM_DURATION_MS = 7000; // Duração total exata: 5 segundos

/* =========================================================
   3. OTIMIZAÇÃO DE IMAGENS (FOTO E LOGO)
   ========================================================= */
function optimizeImageToCanvas(img, maxHeight) {
    const aspect = img.width / img.height;
    const targetHeight = Math.min(img.height, maxHeight);
    const targetWidth = Math.round(targetHeight * aspect);

    const offscreen = document.createElement('canvas');
    offscreen.width = targetWidth;
    offscreen.height = targetHeight;
    const offCtx = offscreen.getContext('2d');
    offCtx.drawImage(img, 0, 0, targetWidth, targetHeight);
    return offscreen;
}

// Carregamento automático da pasta logo/logo.png
function loadDefaultLogo() {
    const img = new Image();
    img.onload = function() {
        cachedLogoCanvas = optimizeImageToCanvas(img, 180);
        scheduleDraw();
    };
    img.onerror = function() {
        cachedLogoCanvas = null;
    };
    img.src = LOGO_PATH;
}

// Upload manual da foto do host/convidado
avatarInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function() {
        cachedAvatarCanvas = optimizeImageToCanvas(img, 650);
        URL.revokeObjectURL(objectUrl);
        scheduleDraw();
    };
    img.src = objectUrl;
});

// Upload manual do logo
logoInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function() {
        cachedLogoCanvas = optimizeImageToCanvas(img, 180);
        URL.revokeObjectURL(objectUrl);
        scheduleDraw();
    };
    img.src = objectUrl;
});

/* =========================================================
   4. CURVAS DE ANIMAÇÃO (EASING) E FORMAS
   ========================================================= */
function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(t) {
    return t * t * t;
}

// Calcula o progresso da Moldura (0 a 1) e da Barra (0 a 1) nos 5 segundos
function getAnimationProgress(elapsedMs) {
    let frameProgress = 1;
    let barProgress = 1;

    // --- ANIMAÇÃO DO FRAME (A MOLDURA) ---
    if (elapsedMs < 1000) {
        // Entrada: Sobe suavemente durante o primeiro 1 segundo
        frameProgress = easeOutCubic(Math.max(0, elapsedMs / 1000));
    } else if (elapsedMs > 5500) {
        // Saída: Desce durante os últimos 1.5 segundos (do 5.5s ao 7s)
        frameProgress = 1 - easeInCubic(Math.min(1, (elapsedMs - 5500) / 1500));
    }

    // --- ANIMAÇÃO DA BARRA (O TEXTO) ---
    if (elapsedMs < 600) {
        barProgress = 0;
    } else if (elapsedMs < 1600) {
        // Entrada da barra: entre 0.6s e 1.6s
        barProgress = easeOutCubic((elapsedMs - 600) / 1000);
    } else if (elapsedMs > 5000 && elapsedMs <= 6000) {
        // Saída da barra: entre 5s e 6s
        barProgress = 1 - easeInCubic((elapsedMs - 5000) / 1000);
    } else if (elapsedMs > 6000) {
        barProgress = 0;
    }

    return { frameProgress, barProgress };
}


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

/* =========================================================
   5. ÍCONES SOCIAIS E AVATAR DE EXEMPLO
   ========================================================= */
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
    ctx.fillStyle = '#cbd5e1';
    const centerX = x + width / 2;
    const headRadius = width * 0.24;
    const headY = y + height * 0.30;

    ctx.beginPath();
    ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, y + height * 0.95, width * 0.42, Math.PI, 0, false);
    ctx.fill();

    ctx.fillStyle = COLOR_YELLOW;
    ctx.font = 'bold ' + (16 * scale) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TUA FOTO', centerX, y + height * 0.78);
    ctx.restore();
}

/* =========================================================
   6. DESENHO PRINCIPAL DO FRAME (PARTE A: MEDIDAS E BARRA)
   ========================================================= */
function drawLowerThird(frameProgress = 1, barProgress = 1) {
    const W = canvas.width;
    const H = canvas.height;
    const scale = W / 1920;

    ctx.clearRect(0, 0, W, H);

    const name = hostNameInput.value.trim() || 'Nome do Convidado';
    const handle = socialHandleInput.value.trim();
    const network = socialNetworkInput.value;
    const imgMultiplier = parseInt(imgScaleInput.value, 10) / 100;

    const marginX = 65 * scale;
    const marginY = 60 * scale;

    // Dimensões da Moldura Retangular Vertical (~4:5)
    const frameW = 215 * scale;
    const frameH = 265 * scale;
    const frameRadius = 18 * scale;

    // Deslocamento vertical da animação (sobe de baixo para cima)
    const maxOffsetY = frameH + marginY + (150 * scale);
    const currentOffsetY = (1 - frameProgress) * maxOffsetY;

    const frameX = marginX;
    const frameY = (H - marginY - frameH) + currentOffsetY;

    // Dimensões da Barra de Texto
    const barHeight = 136 * scale;
    const barY = frameY + frameH - barHeight - (10 * scale);
    const barStartX = frameX + frameW - (8 * scale);

    const nameFontSize = 46 * scale;
    const handleFontSize = 27 * scale;

    ctx.font = '800 ' + nameFontSize + 'px "Segoe UI", Roboto, sans-serif';
    const nameWidth = ctx.measureText(name).width;

    ctx.font = '600 ' + handleFontSize + 'px "Segoe UI", Roboto, sans-serif';
    const iconSpace = (network !== 'none' && handle) ? (36 * scale) : 0;
    const handleWidth = handle ? (ctx.measureText(handle).width + iconSpace) : 0;

    const contentWidth = Math.max(nameWidth, handleWidth);
    const paddingLeft = 44 * scale;  // Espaço extra para não encostar à moldura
    const paddingRight = 48 * scale;
    const accentStripeWidth = 14 * scale;
    const boxWidth = Math.max(320 * scale, contentWidth + paddingLeft + paddingRight);

    // CAMADA 1: BARRA DE TEXTO (SAI DA ESQUERDA PARA A DIREITA)
    if (barProgress > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(barStartX, barY - (20 * scale), boxWidth + (40 * scale), barHeight + (40 * scale));
        ctx.clip();

        const slideOffset = (1 - barProgress) * boxWidth;
        const animatedBoxX = barStartX - slideOffset;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        roundRect(ctx, animatedBoxX + (6 * scale), barY + (8 * scale), boxWidth, barHeight, 14 * scale);
        ctx.fill();

        ctx.fillStyle = COLOR_BLUE;
        roundRect(ctx, animatedBoxX, barY, boxWidth, barHeight, 14 * scale);
        ctx.fill();

        ctx.fillStyle = COLOR_YELLOW;
        roundRect(ctx, animatedBoxX + boxWidth - accentStripeWidth, barY, accentStripeWidth, barHeight, 6 * scale);
        ctx.fill();

        const textStartX = animatedBoxX + paddingLeft;
        const dividerY = barY + (barHeight * 0.56);
        if (handle) {
            ctx.fillStyle = 'rgba(250, 186, 9, 0.35)';
            ctx.fillRect(textStartX, dividerY, boxWidth - paddingLeft - paddingRight, 2 * scale);
        }

        ctx.fillStyle = COLOR_WHITE;
        ctx.font = '800 ' + nameFontSize + 'px "Segoe UI", Roboto, sans-serif';
        ctx.textBaseline = 'middle';
        const nameY = handle ? (barY + barHeight * 0.33) : (barY + barHeight * 0.5);
        ctx.fillText(name, textStartX, nameY);

        if (handle) {
            const handleY = barY + barHeight * 0.77;
            let currentX = textStartX;

            if (network !== 'none') {
                const iconSize = 25 * scale;
                drawSocialIcon(ctx, network, currentX, handleY - iconSize / 2, iconSize, COLOR_YELLOW);
                currentX += iconSize + (10 * scale);
            }

            ctx.fillStyle = COLOR_YELLOW;
            ctx.font = '600 ' + handleFontSize + 'px "Segoe UI", Roboto, sans-serif';
            ctx.fillText(handle, currentX, handleY);
        }
        ctx.restore();
    }


    /* =========================================================
       DESENHO PRINCIPAL DO FRAME (PARTE B: MOLDURA, FOTO E LOGO)
       ========================================================= */
    if (frameProgress > 0.01) {
        ctx.save();

        // Sombra da moldura
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        roundRect(ctx, frameX + (6 * scale), frameY + (8 * scale), frameW, frameH, frameRadius);
        ctx.fill();

        // Fundo interior da moldura
        const grad = ctx.createLinearGradient(frameX, frameY, frameX, frameY + frameH);
        grad.addColorStop(0, COLOR_BLUE);
        grad.addColorStop(1, COLOR_BLUE_DARK);
        ctx.fillStyle = grad;
        roundRect(ctx, frameX, frameY, frameW, frameH, frameRadius);
        ctx.fill();

        // MÁSCARA RÍGIDA: Força a foto a ficar 100% dentro dos 4 lados da moldura
        ctx.save();
        roundRect(ctx, frameX, frameY, frameW, frameH, frameRadius);
        ctx.clip();

        if (cachedAvatarCanvas) {
            // Ajusta a foto para preencher a largura/altura da moldura proporcionalmente
            const imgAspect = cachedAvatarCanvas.width / cachedAvatarCanvas.height;
            const frameAspect = frameW / frameH;
            let baseW, baseH;

            if (imgAspect > frameAspect) {
                baseH = frameH;
                baseW = frameH * imgAspect;
            } else {
                baseW = frameW;
                baseH = frameW / imgAspect;
            }

            const finalW = baseW * imgMultiplier;
            const finalH = baseH * imgMultiplier;
            const photoX = frameX + (frameW - finalW) / 2;
            const photoY = (frameY + frameH) - finalH; // Alinhada pela base da moldura

            ctx.drawImage(cachedAvatarCanvas, photoX, photoY, finalW, finalH);
        } else {
            drawPlaceholderAvatar(ctx, frameX, frameY + (10 * scale), frameW, frameH - (10 * scale), scale);
        }
        ctx.restore();

        // Borda Amarela da Moldura por cima da foto
        ctx.strokeStyle = COLOR_YELLOW;
        ctx.lineWidth = 5 * scale;
        roundRect(ctx, frameX, frameY, frameW, frameH, frameRadius);
        ctx.stroke();

        // Selo do Logo no canto superior esquerdo da moldura
        if (cachedLogoCanvas) {
            const badgeSize = 58 * scale;
            const badgeX = frameX - (10 * scale);
            const badgeY = frameY - (10 * scale);

            ctx.fillStyle = COLOR_BLUE_DARK;
            roundRect(ctx, badgeX, badgeY, badgeSize, badgeSize, 12 * scale);
            ctx.fill();

            ctx.strokeStyle = COLOR_YELLOW;
            ctx.lineWidth = 3 * scale;
            roundRect(ctx, badgeX, badgeY, badgeSize, badgeSize, 12 * scale);
            ctx.stroke();

            const pad = 7 * scale;
            const maxLogoDim = badgeSize - (pad * 2);
            const logoAspect = cachedLogoCanvas.width / cachedLogoCanvas.height;
            let lW = maxLogoDim;
            let lH = maxLogoDim;
            if (logoAspect > 1) {
                lH = maxLogoDim / logoAspect;
            } else {
                lW = maxLogoDim * logoAspect;
            }
            const lX = badgeX + (badgeSize - lW) / 2;
            const lY = badgeY + (badgeSize - lH) / 2;
            ctx.drawImage(cachedLogoCanvas, lX, lY, lW, lH);
        }

        ctx.restore();
    }
} // <-- Fecha a função drawLowerThird


/* =========================================================
   7. CONTROLOS, PRÉ-VISUALIZAÇÃO DE 5s E EXPORTAÇÃO
   ========================================================= */
function scheduleDraw() {
    if (isAnimating || renderPending) return;
    renderPending = true;
    requestAnimationFrame(function() {
        drawLowerThird(1, 1);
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

[hostNameInput, socialHandleInput, socialNetworkInput, imgScaleInput].forEach(function(el) {
    el.addEventListener('input', function() {
        scaleValText.textContent = imgScaleInput.value + '%';
        scheduleDraw();
    });
});

// Botão 1: Pré-visualizar a animação de 5 segundos
playAnimBtn.addEventListener('click', function() {
    if (isAnimating) return;
    isAnimating = true;
    playAnimBtn.disabled = true;
    recordVideoBtn.disabled = true;

    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        if (elapsed <= ANIM_DURATION_MS) {
            const prog = getAnimationProgress(elapsed);
            drawLowerThird(prog.frameProgress, prog.barProgress);
            animFrameId = requestAnimationFrame(step);
        } else {
            isAnimating = false;
            playAnimBtn.disabled = false;
            recordVideoBtn.disabled = false;
            drawLowerThird(1, 1);
        }
    }

    animFrameId = requestAnimationFrame(step);
});

// Botão 2: Gravar Vídeo Transparente (.webm) de 5 segundos
recordVideoBtn.addEventListener('click', function() {
    if (isAnimating) return;

    if (!window.MediaRecorder) {
        statusMsg.style.display = 'block';
        statusMsg.textContent = 'O teu navegador não suporta gravação de vídeo. Usa o Google Chrome.';
        return;
    }

    isAnimating = true;
    playAnimBtn.disabled = true;
    recordVideoBtn.disabled = true;
    downloadPngBtn.disabled = true;
    recordVideoBtn.textContent = '🔴 A gravar (5s)...';

    const stream = canvas.captureStream(30);
    const chunks = [];
    let options = { mimeType: 'video/webm;codecs=vp9' };
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm' };
    }

    let recorder;
    try {
        recorder = new MediaRecorder(stream, options);
    } catch (e) {
        statusMsg.style.display = 'block';
        statusMsg.textContent = 'Erro ao iniciar gravação. Tenta carregar o logo pelo botão abaixo.';
        resetButtons();
        return;
    }

    recorder.ondataavailable = function(e) {
        if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = function() {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const safeName = (hostNameInput.value.trim() || 'lower_third').toLowerCase().replace(/[^a-z0-9]/gi, '_');
        const res = resolutionInput.value;

        const link = document.createElement('a');
        link.download = 'GS_' + safeName + '_' + res + 'p.webm';
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => URL.revokeObjectURL(url), 1500);

        statusMsg.style.display = 'block';
        statusMsg.textContent = 'Vídeo .webm (5s) descarregado com sucesso!';
        resetButtons();
        drawLowerThird(1, 1);
    };

    recorder.start();
    const startTime = performance.now();

    function recordStep(now) {
        const elapsed = now - startTime;
        if (elapsed <= ANIM_DURATION_MS) {
            const prog = getAnimationProgress(elapsed);
            drawLowerThird(prog.frameProgress, prog.barProgress);
            requestAnimationFrame(recordStep);
        } else {
            recorder.stop();
        }
    }

    requestAnimationFrame(recordStep);
});

function resetButtons() {
    isAnimating = false;
    playAnimBtn.disabled = false;
    recordVideoBtn.disabled = false;
    downloadPngBtn.disabled = false;
    recordVideoBtn.textContent = '🎥 Gravar Vídeo (.webm)';
}

// Botão 3: Descarregar PNG Estático
downloadPngBtn.addEventListener('click', function() {
    drawLowerThird(1, 1);
    const safeName = (hostNameInput.value.trim() || 'lower_third').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    const res = resolutionInput.value;

    canvas.toBlob(function(blob) {
        if (!blob) {
            statusMsg.style.display = 'block';
            statusMsg.textContent = 'Erro ao exportar PNG. Carrega o logo manualmente pelo botão abaixo.';
            return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'GS_' + safeName + '_' + res + 'p.png';
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
});

function applyTheme(themeKey) {
    const theme = THEMES[themeKey];
    if (!theme) return;

    // Atualiza as variáveis de cor globais
    COLOR_BLUE = theme.blue;
    COLOR_BLUE_DARK = theme.dark;
    COLOR_YELLOW = theme.yellow;
    COLOR_WHITE = theme.white;
    
    // Atualiza o caminho do logo (para o caso do NTSC/outros terem logos diferentes)
    LOGO_PATH = theme.logo;

    // Recarrega o logo por segurança e redesenha
    loadDefaultLogo(); 
    scheduleDraw();
}

// Escuta quando o utilizador muda o podcast no Select
document.getElementById('podcastSelect').addEventListener('change', function(e) {
    applyTheme(e.target.value);
});



// Arranque inicial

scheduleDraw();
