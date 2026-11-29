# 🎙️ GeekStorm Lower Thirds Generator

Uma aplicação web leve, rápida e 100% local para criar **Lower Thirds** personalizados com fundo transparente para os podcasts em vídeo da **[GeekStorm.pt](https://geekstorm.pt)**.

Desenvolvida em HTML5, CSS3 e JavaScript puro (Vanilla JS), funciona diretamente no navegador sem necessidade de servidores, instalações ou ligação à internet — compatível com **Android, Linux e Windows**.

---

## ✨ Funcionalidades Principais

* **🖼️ Suporte para Imagens Sem Fundo (PNG):** Permite carregar fotos recortadas de *hosts* e convidados, mantendo a proporção original sem cortes circulares e com ajuste dinâmico de escala (`60%` a `150%`).
* **🎨 Identidade Visual GeekStorm:** Construído com as cores oficiais da marca (Azul `#094069` e Amarelo `#faba09`), com layout otimizado para leitura rápida e posicionamento seguro no canto inferior esquerdo.
* **📱 Ícones de Redes Sociais Integrados:** Desenho vetorial nativo para **Instagram, YouTube, X/Twitter, TikTok e Twitch** (ou opção sem ícone) ao lado do `@handle`.
* **📺 Exportação Multi-Resolução:** Alternância instantânea entre **1080p Full HD (`1920x1080`)** e **720p HD (`1280x720`)**, mantendo todas as proporções e margens de segurança.
* **⚡ Motor de Renderização Otimizado:** Pré-visualização em tempo real a 60 FPS com redimensionamento automático de imagens pesadas em memória e exportação rápida para `.png` com canal alfa (transparência).
* **💻 Multiplataforma & Offline:** Corre localmente em qualquer navegador moderno (Chrome, Firefox, Edge, Brave) no telemóvel ou computador, pronto para importar no DaVinci Resolve, Premiere, Kdenlive, CapCut ou OBS Studio.

---

## 🚀 Como Usar

1. Descarrega ou clona este repositório para o teu dispositivo.
2. Garante que os 3 ficheiros estão na mesma pasta:
   * `index.html` (Estrutura da aplicação)
   * `style.css` (Design e layout responsivo)
   * `script.js` (Motor de desenho Canvas e exportação)
3. Abre o ficheiro **`index.html`** no teu navegador (Google Chrome, Firefox, etc.).
4. Preenche o **Nome**, o **`@` da rede social**, escolhe o **ícone**, carrega a **foto sem fundo** e ajusta o tamanho.
5. Clica em **"Descarregar PNG Transparente"** e arrasta a imagem gerada diretamente para a *timeline* do teu editor de vídeo.

---

## 🛠️ Tecnologias Utilizadas

* **HTML5 Canvas API** (Renderização gráfica 2D e exportação PNG transparente)
* **CSS3 Grid & Flexbox** (Interface responsiva adaptada a telemóvel e desktop)
* **Vanilla JavaScript (ES6+)** (Gestão de ficheiros locais via Blob/ObjectURL e renderização otimizada com `requestAnimationFrame`)

---

## 📄 Licença

Projeto criado para uso nos conteúdos audiovisuais da **GeekStorm.pt**.
