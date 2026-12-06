
// ============================================================
// UM CÉU PARA VOCÊ
// Arte ASCII animada inspirada em A Noite Estrelada
// + Envelope interativo
// + Carta especial para Estevão
// ============================================================

(() => {

    "use strict";


    // ========================================================
    // 01. ELEMENTOS PRINCIPAIS
    // ========================================================

    const canvas = document.getElementById("starry-night");

    const ctx = canvas.getContext("2d", {
        alpha: false
    });

    if (!ctx) {
        console.error("Não foi possível iniciar a pintura.");
        return;
    }

    const intro = document.getElementById("letter-intro");
    const yesButton = document.getElementById("yes-button");

    const envelopeStage = document.getElementById("envelope-stage");
    const envelope = document.getElementById("envelope");
    const openLetterButton = document.getElementById("open-letter-button");

    const letterReader = document.getElementById("letter-reader");
    const closeLetterButton = document.getElementById("close-letter-button");


    // ========================================================
    // 02. CONFIGURAÇÕES DE DESEMPENHO
    // ========================================================

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;

    let columns = 0;
    let rows = 0;

    let cellWidth = 0;
    let fontSize = 0;
    let lineHeight = 0;

    let verticalOffset = 0;

    let pixelRatio = 1;

    let frameId = 0;
    let lastFrame = 0;

    let isMobile = false;

    // Limite de quadros por segundo.
    // Evita exigir demais do celular.

    const MOBILE_FPS = 14;
    const DESKTOP_FPS = 18;

    let frameInterval = 1000 / MOBILE_FPS;


    // ========================================================
    // 03. PALETA DA NOITE ESTRELADA
    // ========================================================

    const COLORS = {

        background: "#09152c",

        darkBlue: "#142b50",

        deepBlue: "#203e6d",

        mediumBlue: "#345c8b",

        blue: "#527bad",

        lightBlue: "#83a4ca",

        paleBlue: "#b1c7df",

        whiteBlue: "#d3dce6",

        gold: "#f0d58e",

        darkGold: "#c5a85f",

        city: "#101e37",

        tree: "#091326"

    };


    // Caracteres das nuvens.
    // A densidade aumenta conforme a luz da nuvem.

    const CLOUD_CHARACTERS = [
        ".",
        ",",
        ":",
        ";",
        "~",
        "-",
        "=",
        "+",
        "*",
        "x",
        "X",
        "#",
        "%"
    ];


    // ========================================================
    // 04. ESTRELAS FIXAS
    // ========================================================

    // As posições não mudam durante a animação.
    // Somente a intensidade de seus brilhos se transforma.

    const STARS = [

        { x: 0.10, y: 0.15, phase: 0.2, size: 2 },
        { x: 0.19, y: 0.08, phase: 1.5, size: 1 },

        { x: 0.31, y: 0.18, phase: 2.2, size: 1 },
        { x: 0.42, y: 0.11, phase: 0.8, size: 2 },

        { x: 0.54, y: 0.24, phase: 2.8, size: 1 },
        { x: 0.69, y: 0.09, phase: 1.2, size: 1 },

        { x: 0.84, y: 0.12, phase: 0.4, size: 2 },
        { x: 0.93, y: 0.29, phase: 2.5, size: 1 },

        { x: 0.76, y: 0.38, phase: 1.9, size: 1 },
        { x: 0.63, y: 0.43, phase: 0.5, size: 1 },

        { x: 0.39, y: 0.37, phase: 2.9, size: 2 },
        { x: 0.26, y: 0.49, phase: 1.3, size: 1 },

        { x: 0.89, y: 0.54, phase: 0.7, size: 1 },
        { x: 0.51, y: 0.31, phase: 2.1, size: 1 },

        { x: 0.08, y: 0.35, phase: 1.7, size: 1 },
        { x: 0.72, y: 0.19, phase: 2.4, size: 2 }

    ];

    const starMap = new Map();


    // ========================================================
    // 05. PONTOS DA CIDADE
    // ========================================================

    const BUILDINGS = [

        { center: 0.27, width: 0.055, height: 0.11 },

        { center: 0.34, width: 0.045, height: 0.09 },

        { center: 0.40, width: 0.060, height: 0.14 },

        { center: 0.47, width: 0.045, height: 0.10 },

        { center: 0.62, width: 0.060, height: 0.12 },

        { center: 0.69, width: 0.070, height: 0.15 },

        { center: 0.77, width: 0.055, height: 0.10 },

        { center: 0.84, width: 0.050, height: 0.13 }

    ];


    // ========================================================
    // 06. FUNÇÕES DE APOIO
    // ========================================================

    function clamp(value, min, max) {

        return Math.max(
            min,
            Math.min(max, value)
        );

    }


    // Ruído determinístico:
    // cria detalhes estáveis, sem sorteio novo a cada quadro.

    function noise(x, y) {

        const value = Math.sin(
            x * 127.1 +
            y * 311.7
        ) * 43758.5453;

        return value - Math.floor(value);

    }


    // ========================================================
    // 07. PREPARAR O MAPA DE ESTRELAS
    // ========================================================

    function createStarMap() {

        starMap.clear();

        STARS.forEach((star) => {

            const sx = Math.round(
                star.x * (columns - 1)
            );

            const sy = Math.round(
                star.y * (rows - 1)
            );

            // Brilhos menores ao redor das estrelas principais.

            if (star.size === 2) {

                const neighbors = [

                    [0, -1],
                    [0, 1],
                    [-1, 0],
                    [1, 0]

                ];

                neighbors.forEach(([dx, dy]) => {

                    const nx = sx + dx;
                    const ny = sy + dy;

                    if (
                        nx >= 0 &&
                        nx < columns &&
                        ny >= 0 &&
                        ny < rows
                    ) {

                        starMap.set(
                            ny * columns + nx,
                            {
                                star,
                                center: false
                            }
                        );

                    }

                });

            }

            // Centro da estrela.

            starMap.set(
                sy * columns + sx,
                {
                    star,
                    center: true
                }
            );

        });

    }


    // ========================================================
    // 08. CONSTRUÇÃO DOS REDemoinhos
    // ========================================================

    // Esta função é o coração da animação.
    // As ondas mudam de fase com o tempo, dando a sensação
    // de que as nuvens estão girando e deslizando no céu.

    function getSpiral(
        x,
        y,
        centerX,
        centerY,
        scale,
        speed,
        phase,
        time
    ) {

        // Compensação da proporção da tela.
        // Mantém os movimentos com aparência mais natural.

        const aspect = width / height;

        const dx = (x - centerX) * aspect;

        const dy = y - centerY;

        const radius = Math.sqrt(
            dx * dx + dy * dy
        );

        const angle = Math.atan2(
            dy,
            dx
        );

        // A intensidade diminui longe do centro.

        const envelope = Math.exp(
            -Math.pow(radius / scale, 2) * 0.75
        );

        // Ondas circulares em movimento.

        const wave = Math.sin(

            radius * 155 -

            angle * 3.5 +

            time * speed +

            phase

        );

        return wave * envelope;

    }


    // ========================================================
    // 09. MOVIMENTO DAS NUVENS
    // ========================================================

    function getCloudIntensity(x, y, time) {

        // Grande redemoinho principal.

        const spiral1 = getSpiral(
            x, y,
            0.49, 0.34,
            0.49,
            0.65,
            0,
            time
        );

        // Redemoinho superior esquerdo.

        const spiral2 = getSpiral(
            x, y,
            0.20, 0.21,
            0.37,
            -0.48,
            1.5,
            time
        );

        // Redemoinho do lado direito.

        const spiral3 = getSpiral(
            x, y,
            0.83, 0.43,
            0.34,
            0.42,
            2.4,
            time
        );


        // Movimento horizontal e ondulado.

        const flowing = Math.sin(

            y * 29 +

            Math.sin(
                x * 14 - time * 0.40
            ) * 2.3 +

            x * 8 -

            time * 0.45

        );


        // Mistura das diferentes camadas.

        const result =

            0.50 +

            spiral1 * 0.30 +

            spiral2 * 0.24 +

            spiral3 * 0.17 +

            flowing * 0.12;


        return clamp(result, 0, 1);

    }


    // ========================================================
    // 10. ESCOLHER CARACTERES DAS NUVENS
    // ========================================================

    function getCloudCharacter(intensity) {

        const level = clamp(
            (intensity - 0.39) / 0.57,
            0,
            1
        );

        const index = Math.floor(
            level * (CLOUD_CHARACTERS.length - 1)
        );

        return CLOUD_CHARACTERS[index];

    }


    // ========================================================
    // 11. CORES DAS NUVENS
    // ========================================================

    function getCloudColor(intensity) {

        if (intensity < 0.55) {
            return COLORS.darkBlue;
        }

        if (intensity < 0.67) {
            return COLORS.deepBlue;
        }

        if (intensity < 0.78) {
            return COLORS.mediumBlue;
        }

        if (intensity < 0.88) {
            return COLORS.blue;
        }

        if (intensity < 0.96) {
            return COLORS.lightBlue;
        }

        return COLORS.paleBlue;

    }


    // ========================================================
    // 12. LUA
    // ========================================================

    function getMoon(x, y) {

        const moonX = 0.84;
        const moonY = 0.17;

        const aspect = width / height;

        const dx = (x - moonX) * aspect;
        const dy = y - moonY;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        const radius = 0.030;

        if (distance < radius * 0.30) {

            return {
                char: "@",
                color: COLORS.gold
            };

        }

        if (distance < radius * 0.70) {

            return {
                char: "O",
                color: COLORS.darkGold
            };

        }

        if (distance < radius) {

            return {
                char: ".",
                color: COLORS.gold
            };

        }

        return null;

    }


    // ========================================================
    // 13. ESTRELAS CINTILANTES
    // ========================================================

    function getStar(gridX, gridY, time) {

        const key = gridY * columns + gridX;

        const mark = starMap.get(key);

        if (!mark) {
            return null;
        }

        const star = mark.star;

        // O brilho oscila, mas a estrela continua no mesmo lugar.

        const brightness = 0.5 + 0.5 * Math.sin(

            time * 2.0 +

            star.phase

        );


        if (mark.center) {

            let character;

            if (star.size === 2) {

                character = brightness > 0.55
                    ? "*"
                    : "+";

            } else {

                character = brightness > 0.45
                    ? "+"
                    : ".";

            }

            return {

                char: character,

                color: brightness > 0.53
                    ? COLORS.gold
                    : COLORS.darkGold

            };

        }


        return {

            char: brightness > 0.35
                ? "."
                : " ",

            color: COLORS.darkGold

        };

    }


    // ========================================================
    // 14. CÉU
    // ========================================================

    function getSkyCell(x, y, time, gridX, gridY) {

        let result = {

            char: " ",

            color: COLORS.background

        };


        const cloud = getCloudIntensity(
            x,
            y,
            time
        );


        // Nuvens em movimento.

        if (cloud > 0.43) {

            result = {

                char: getCloudCharacter(cloud),

                color: getCloudColor(cloud)

            };

        } else if (

            noise(gridX, gridY) > 0.983

        ) {

            // Poeira luminosa e pequenas partículas.

            result = {

                char: ".",

                color: COLORS.darkBlue

            };

        }


        // Lua.

        const moon = getMoon(x, y);

        if (moon) {
            result = moon;
        }


        // Estrelas por cima das nuvens.

        const star = getStar(
            gridX,
            gridY,
            time
        );

        if (star) {
            result = star;
        }


        return result;

    }


    // ========================================================
    // 15. COLINAS E PAISAGEM
    // ========================================================

    function getLandscape(x, y, gridX, gridY) {

        const horizon =

            0.79 +

            Math.sin(x * 10) * 0.014 +

            Math.sin(x * 23) * 0.006;


        if (y < horizon) {
            return null;
        }


        const variation = noise(
            gridX,
            gridY
        );

        if (y > 0.94) {

            return {

                char: variation > 0.5
                    ? "#"
                    : "_",

                color: COLORS.city

            };

        }


        return {

            char: variation > 0.65
                ? "~"
                : "_",

            color: COLORS.darkBlue

        };

    }


    // ========================================================
    // 16. CASINHAS DA CIDADE
    // ========================================================

    function getBuilding(x, y, gridX, gridY) {

        const base = 0.965;

        for (const building of BUILDINGS) {

            const center = building.center;

            const halfWidth = building.width / 2;

            const top = base - building.height;

            const distance = Math.abs(
                x - center
            );


            if (
                distance > halfWidth ||
                y < top ||
                y > base
            ) {

                continue;

            }


            const progress = (

                y - top

            ) / building.height;


            // Telhado.

            if (progress < 0.23) {

                const roofWidth =

                    halfWidth *
                    (progress / 0.23);


                if (distance < roofWidth) {

                    return {

                        char: x < center
                            ? "/"
                            : "\\",

                        color: COLORS.city

                    };

                }

            }


            // Janelinhas.

            const windowPosition =

                noise(gridX, gridY) > 0.85 &&
                progress > 0.42 &&
                progress < 0.86;


            if (windowPosition) {

                return {

                    char: "+",

                    color: COLORS.darkGold

                };

            }


            // Paredes.

            return {

                char: "|",

                color: COLORS.city

            };

        }

        return null;

    }


    // ========================================================
    // 17. TORRE DA IGREJA
    // ========================================================

    function getChurch(x, y) {

        const center = 0.545;

        const distance = Math.abs(
            x - center
        );


        // Cruz.

        if (
            y > 0.585 &&
            y < 0.655 &&
            distance < 0.009
        ) {

            return {

                char: "+",

                color: COLORS.gold

            };

        }


        // Telhado pontudo.

        if (
            y >= 0.655 &&
            y < 0.725
        ) {

            const progress =

                (y - 0.655) / 0.07;

            const roofWidth =

                0.026 * progress;


            if (distance < roofWidth) {

                return {

                    char: "^",

                    color: COLORS.city

                };

            }

        }


        // Torre.

        if (
            y >= 0.725 &&
            y < 0.955 &&
            distance < 0.018
        ) {

            if (distance < 0.006) {

                return {

                    char: "+",

                    color: COLORS.darkGold

                };

            }

            return {

                char: "|",

                color: COLORS.city

            };

        }

        return null;

    }


    // ========================================================
    // 18. CIPRESTE
    // ========================================================

    function getCypress(x, y, gridX, gridY) {

        const top = 0.42;

        const base = 0.99;

        if (
            y < top ||
            y > base
        ) {

            return null;

        }


        const progress =

            (y - top) / (base - top);


        // Leve curva no tronco.

        const center =

            0.145 +

            Math.sin(progress * 3.7) * 0.018;


        // A árvore fica mais larga embaixo.

        const halfWidth =

            0.008 +

            Math.pow(progress, 1.2) * 0.072;


        const distance = Math.abs(
            x - center
        );


        if (distance > halfWidth) {
            return null;
        }


        const texture = noise(
            gridX,
            gridY
        );


        let character;

        if (progress > 0.92) {

            character = "|";

        } else if (distance > halfWidth * 0.8) {

            character = "/";

        } else if (texture > 0.66) {

            character = "Y";

        } else if (texture > 0.32) {

            character = "^";

        } else {

            character = "X";

        }


        return {

            char: character,

            color: COLORS.tree

        };

    }


    // ========================================================
    // 19. JUNTAR TODAS AS PARTES DA PAISAGEM
    // ========================================================

    function drawCell(gridX, gridY, time) {

        const x = gridX / Math.max(1, columns - 1);

        const y = gridY / Math.max(1, rows - 1);


        let result = {

            char: " ",

            color: COLORS.background

        };


        // Céu.

        if (y < 0.80) {

            result = getSkyCell(
                x,
                y,
                time,
                gridX,
                gridY
            );

        }


        // Paisagem.

        const landscape = getLandscape(
            x,
            y,
            gridX,
            gridY
        );

        if (landscape) {
            result = landscape;
        }


        // Cidade.

        const building = getBuilding(
            x,
            y,
            gridX,
            gridY
        );

        if (building) {
            result = building;
        }


        // Igreja.

        const church = getChurch(
            x,
            y
        );

        if (church) {
            result = church;
        }


        // Árvore em primeiro plano.

        const tree = getCypress(
            x,
            y,
            gridX,
            gridY
        );

        if (tree) {
            result = tree;
        }


        return result;

    }


    // ========================================================
    // 20. FUNDO DA PINTURA
    // ========================================================

    let backgroundGradient = null;
    let glowGradient = null;


    function createBackground() {

        backgroundGradient = ctx.createLinearGradient(
            0,
            0,
            0,
            height
        );

        backgroundGradient.addColorStop(
            0,
            "#09152d"
        );

        backgroundGradient.addColorStop(
            0.48,
            "#10264a"
        );

        backgroundGradient.addColorStop(
            1,
            "#09152a"
        );


        glowGradient = ctx.createRadialGradient(

            width * 0.63,
            height * 0.31,
            0,

            width * 0.63,
            height * 0.31,
            width * 0.75

        );

        glowGradient.addColorStop(
            0,
            "rgba(65, 112, 174, 0.16)"
        );

        glowGradient.addColorStop(
            0.5,
            "rgba(36, 75, 128, 0.07)"
        );

        glowGradient.addColorStop(
            1,
            "rgba(8, 21, 43, 0)"
        );

    }


    function drawBackground() {

        ctx.fillStyle = backgroundGradient;

        ctx.fillRect(
            0,
            0,
            width,
            height
        );


        ctx.fillStyle = glowGradient;

        ctx.fillRect(
            0,
            0,
            width,
            height
        );

    }


    // ========================================================
    // 21. BRILHO DAS ESTRELAS
    // ========================================================

    function drawStarGlows(time) {

        // Somente algumas estrelas recebem halo de luz.
        // Isso evita muitos efeitos pesados no celular.

        STARS.forEach((star) => {

            if (star.size !== 2) {
                return;
            }


            const brightness = 0.5 + 0.5 * Math.sin(

                time * 2.0 +

                star.phase

            );


            ctx.globalAlpha = 0.07 + brightness * 0.10;

            ctx.fillStyle = "#f0d58e";

            ctx.beginPath();

            ctx.arc(

                star.x * width,

                star.y * height,

                isMobile ? 4 : 6,

                0,

                Math.PI * 2

            );

            ctx.fill();

        });

        ctx.globalAlpha = 1;

    }


    // ========================================================
    // 22. DESENHAR A PINTURA COMPLETA
    // ========================================================

    function drawScene(time) {

        ctx.clearRect(
            0,
            0,
            width,
            height
        );


        drawBackground();

        drawStarGlows(time);


        ctx.font = `${fontSize}px "Courier New", monospace`;

        ctx.textBaseline = "top";

        ctx.textAlign = "left";


        let previousColor = "";


        // Desenha os caracteres da paisagem.

        for (let y = 0; y < rows; y++) {

            for (let x = 0; x < columns; x++) {

                const cell = drawCell(
                    x,
                    y,
                    time
                );


                if (cell.char === " ") {
                    continue;
                }


                if (cell.color !== previousColor) {

                    ctx.fillStyle = cell.color;

                    previousColor = cell.color;

                }


                const positionX =

                    x * cellWidth;


                const positionY =

                    verticalOffset +

                    y * lineHeight;


                ctx.fillText(
                    cell.char,
                    positionX,
                    positionY,
                    cellWidth + 0.5
                );

            }

        }


        // Vinheta: bordas mais escuras.

        const vignette = ctx.createRadialGradient(

            width * 0.5,
            height * 0.45,
            Math.min(width, height) * 0.12,

            width * 0.5,
            height * 0.45,
            Math.max(width, height) * 0.77

        );

        vignette.addColorStop(
            0,
            "rgba(3, 8, 20, 0)"
        );

        vignette.addColorStop(
            1,
            "rgba(3, 8, 20, 0.42)"
        );

        ctx.fillStyle = vignette;

        ctx.fillRect(
            0,
            0,
            width,
            height
        );

    }


    // ========================================================
    // 23. REDIMENSIONAMENTO
    // ========================================================

    function resizeCanvas() {

        width = Math.max(
            1,
            window.innerWidth
        );

        height = Math.max(
            1,
            window.innerHeight
        );


        isMobile = width <= 650;


        // Resolução interna limitada para não sobrecarregar
        // telas de alta densidade.

        pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            1.25
        );


        canvas.width = Math.round(
            width * pixelRatio
        );

        canvas.height = Math.round(
            height * pixelRatio
        );


        ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );


        ctx.imageSmoothingEnabled = false;


        // No celular, usamos menos colunas.
        // No computador, aumentamos a quantidade de detalhes.

        if (isMobile) {

            columns = clamp(
                Math.floor(width / 8.5),
                38,
                52
            );

            frameInterval = 1000 / MOBILE_FPS;

        } else {

            columns = clamp(
                Math.floor(width / 13),
                82,
                112
            );

            frameInterval = 1000 / DESKTOP_FPS;

        }


        cellWidth = width / columns;

        fontSize = cellWidth / 0.62;

        lineHeight = fontSize * 1.08;


        // Limita a quantidade de linhas.

        const maxRows = isMobile ? 54 : 48;

        const minRows = isMobile ? 30 : 28;

        rows = clamp(

            Math.floor(height / lineHeight),

            minRows,

            maxRows

        );


        // Centraliza a pintura verticalmente.

        verticalOffset = Math.max(

            0,

            (height - rows * lineHeight) / 2

        );


        createStarMap();

        createBackground();


        // Mostra imediatamente uma imagem após redimensionar.

        drawScene(performance.now() / 1000);

    }


    // ========================================================
    // 24. ANIMAÇÃO DAS NUVENS
    // ========================================================

    function animationAllowed() {

        return (

            !reducedMotion &&

            document.visibilityState === "visible" &&

            !letterReader.classList.contains("visible")

        );

    }


    function animate(timestamp) {

        frameId = 0;


        if (!animationAllowed()) {
            return;
        }


        if (
            timestamp - lastFrame >= frameInterval
        ) {

            const time = timestamp / 1000;

            drawScene(time);

            lastFrame = timestamp;

        }


        frameId = requestAnimationFrame(animate);

    }


    function startAnimation() {

        if (
            !animationAllowed() ||
            frameId !== 0
        ) {
            return;
        }

        frameId = requestAnimationFrame(animate);

    }


    function stopAnimation() {

        if (frameId !== 0) {

            cancelAnimationFrame(frameId);

            frameId = 0;

        }

    }


    function updateAnimation() {

        if (animationAllowed()) {

            startAnimation();

        } else {

            stopAnimation();

        }

    }


    // ========================================================
    // 25. INICIAR A PINTURA
    // ========================================================

    resizeCanvas();

    startAnimation();


    // Atualiza a arte quando a orientação ou o tamanho muda.

    window.addEventListener(
        "resize",
        () => {

            resizeCanvas();

            lastFrame = 0;

            updateAnimation();

        },
        { passive: true }
    );


    // Para de desenhar quando a pessoa sai da página.

    document.addEventListener(
        "visibilitychange",
        updateAnimation
    );


    // ========================================================
    // 26. POP-UP DA CARTA
    // ========================================================

    // Oito segundos de céu livre antes de revelar a surpresa.

    window.setTimeout(() => {

        if (
            !intro ||
            !yesButton
        ) {
            return;
        }


        intro.classList.add("show");

        intro.setAttribute(
            "aria-hidden",
            "false"
        );

    }, 8000);


    // ========================================================
    // 27. PRIMEIRO CLIQUE: QUERO ABRIR
    // ========================================================

    yesButton.addEventListener(
        "click",
        () => {

            yesButton.disabled = true;


            // Desaparece o aviso.

            intro.classList.remove("show");

            intro.setAttribute(
                "aria-hidden",
                "true"
            );


            // Aparece o envelope.

            window.setTimeout(() => {

                envelopeStage.classList.add("visible");

                envelopeStage.setAttribute(
                    "aria-hidden",
                    "false"
                );

                yesButton.disabled = false;

                openLetterButton.focus({
                    preventScroll: true
                });

            }, 650);

        }
    );


    // ========================================================
    // 28. SEGUNDO CLIQUE: ABRIR ENVELOPE
    // ========================================================

    openLetterButton.addEventListener(
        "click",
        () => {

            if (
                envelope.classList.contains("opened")
            ) {
                return;
            }


            openLetterButton.disabled = true;


            // A aba se abre e o papel sai do envelope.

            envelope.classList.add("opened");


            // Pequena pausa para contemplar a abertura.

            window.setTimeout(() => {

                envelopeStage.classList.remove("visible");

                envelopeStage.setAttribute(
                    "aria-hidden",
                    "true"
                );


                // Revela a carta.

                letterReader.classList.add("visible");

                letterReader.setAttribute(
                    "aria-hidden",
                    "false"
                );


                // Interrompe a animação da pintura durante a leitura.

                updateAnimation();


                // A carta sempre começa do início.

                const paper = document.querySelector(
                    ".letter-paper"
                );

                if (paper) {
                    paper.scrollTop = 0;
                }


                closeLetterButton.focus({
                    preventScroll: true
                });

            }, 1050);

        }
    );


    // ========================================================
    // 29. FECHAR A CARTA
    // ========================================================

    closeLetterButton.addEventListener(
        "click",
        () => {

            letterReader.classList.remove("visible");

            letterReader.setAttribute(
                "aria-hidden",
                "true"
            );


            // Prepara o envelope para uma nova abertura.

            envelope.classList.remove("opened");

            openLetterButton.disabled = false;


            // A pintura volta a se movimentar.

            updateAnimation();


            window.setTimeout(() => {

                envelopeStage.classList.add("visible");

                envelopeStage.setAttribute(
                    "aria-hidden",
                    "false"
                );

                openLetterButton.focus({
                    preventScroll: true
                });

            }, 400);

        }
    );


    // ========================================================
    // 30. TECLA ESC PARA FECHAR A CARTA
    // ========================================================

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape" &&

                letterReader.classList.contains("visible")
            ) {

                closeLetterButton.click();

            }

        }
    );


})();