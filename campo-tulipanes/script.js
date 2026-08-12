const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

let W, H;

const DPR = Math.min(window.devicePixelRatio || 1, 2);

// ==========================================
// CONFIGURACIÓN
// ==========================================

const TEXT = "I LOVE YOU";

const PATH_POINTS = 1000;

const TOTAL_TEXTS_DESKTOP = 45;
const TOTAL_TEXTS_MOBILE = 28;

const SPEED = 0.12;

// ==========================================
// VARIABLES
// ==========================================

let heartPath = [];
let pathDistances = [];
let totalPathLength = 0;

let animationPosition = 0;

let sparkles = [];

let fireworks = [];

let lastFireworkTime = 0;


// ==========================================
// AJUSTAR PANTALLA
// ==========================================

function resize() {

    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = W * DPR;
    canvas.height = H * DPR;

    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    ctx.setTransform(
        DPR,
        0,
        0,
        DPR,
        0,
        0
    );

    createHeartPath();

    createSparkles();
}

window.addEventListener(
    "resize",
    resize
);


// ==========================================
// ECUACIÓN DEL CORAZÓN PRINCIPAL
// ==========================================

function heart(t) {

    let scale;

    if (W < 600) {

        scale =
            Math.min(W, H) * 0.013;

    } else {

        scale =
            Math.min(W, H) * 0.017;

    }

    const x =
        16 *
        Math.pow(
            Math.sin(t),
            3
        );

    const y =
        13 * Math.cos(t)
        - 5 * Math.cos(2 * t)
        - 2 * Math.cos(3 * t)
        - Math.cos(4 * t);

    return {

        x:
            W / 2 +
            x * scale,

        y:
            H / 2 -
            y * scale
    };
}


// ==========================================
// CREAR RECORRIDO DEL CORAZÓN
// ==========================================

function createHeartPath() {

    heartPath = [];

    pathDistances = [];

    totalPathLength = 0;

    for (
        let i = 0;
        i < PATH_POINTS;
        i++
    ) {

        const t =
            (i / PATH_POINTS) *
            Math.PI *
            2;

        heartPath.push(
            heart(t)
        );
    }

    pathDistances.push(0);

    for (
        let i = 1;
        i < heartPath.length;
        i++
    ) {

        const a =
            heartPath[i - 1];

        const b =
            heartPath[i];

        const dx =
            b.x - a.x;

        const dy =
            b.y - a.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        totalPathLength +=
            distance;

        pathDistances.push(
            totalPathLength
        );
    }
}


// ==========================================
// OBTENER PUNTO DEL RECORRIDO
// ==========================================

function getPointAtDistance(
    distance
) {

    distance =
        (
            (
                distance %
                totalPathLength
            ) +
            totalPathLength
        ) %
        totalPathLength;

    let low = 0;

    let high =
        pathDistances.length - 1;

    while (
        low < high
    ) {

        const mid =
            Math.floor(
                (low + high) / 2
            );

        if (
            pathDistances[mid] <
            distance
        ) {

            low =
                mid + 1;

        } else {

            high =
                mid;
        }
    }

    const index =
        Math.max(
            1,
            low
        );

    const previous =
        heartPath[
            index - 1
        ];

    const current =
        heartPath[
            index %
            heartPath.length
        ];

    const previousDistance =
        pathDistances[
            index - 1
        ];

    const segmentLength =
        pathDistances[index] -
        previousDistance;

    const amount =
        segmentLength === 0
            ? 0
            :
            (
                distance -
                previousDistance
            ) /
            segmentLength;

    return {

        x:
            previous.x +
            (
                current.x -
                previous.x
            ) *
            amount,

        y:
            previous.y +
            (
                current.y -
                previous.y
            ) *
            amount
    };
}


// ==========================================
// BRILLITOS
// ==========================================

function createSparkles() {

    sparkles = [];

    const amount =
        W < 600
            ? 55
            : 100;

    for (
        let i = 0;
        i < amount;
        i++
    ) {

        sparkles.push({

            x:
                Math.random() * W,

            y:
                Math.random() * H,

            size:
                0.8 +
                Math.random() * 2.5,

            phase:
                Math.random() *
                Math.PI *
                2,

            speed:
                0.5 +
                Math.random() * 2,

            star:
                Math.random() < 0.25
        });
    }
}


function drawSparkles(time) {

    for (
        const s of sparkles
    ) {

        const alpha =
            0.15 +
            (
                Math.sin(
                    time *
                    s.speed +
                    s.phase
                ) + 1
            ) *
            0.35;

        ctx.save();

        ctx.globalAlpha =
            Math.min(
                alpha,
                0.9
            );

        ctx.shadowColor =
            "#ffb6e6";

        ctx.shadowBlur =
            10;

        ctx.fillStyle =
            "#ffffff";

        if (s.star) {

            ctx.beginPath();

            ctx.moveTo(
                s.x,
                s.y -
                s.size * 3
            );

            ctx.lineTo(
                s.x +
                s.size,
                s.y
            );

            ctx.lineTo(
                s.x,
                s.y +
                s.size * 3
            );

            ctx.lineTo(
                s.x -
                s.size,
                s.y
            );

            ctx.closePath();

            ctx.fill();

        } else {

            ctx.beginPath();

            ctx.arc(
                s.x,
                s.y,
                s.size,
                0,
                Math.PI * 2
            );

            ctx.fill();
        }

        ctx.restore();
    }
}


// ==========================================
// TEXTOS QUE RECORREN EL CORAZÓN
// ==========================================

function drawMovingText(
    x,
    y,
    index,
    time
) {

    ctx.save();

    ctx.translate(
        x,
        y
    );

    const textSize =
        W < 600
            ? 8
            : 12;

    ctx.font =
        `bold ${textSize}px Arial`;

    ctx.textAlign =
        "center";

    ctx.textBaseline =
        "middle";

    const glow =
        10 +
        Math.sin(
            time * 2 +
            index
        ) * 3;

    ctx.shadowColor =
        "#ff4db8";

    ctx.shadowBlur =
        glow;

    ctx.fillStyle =
        "#ff9ddd";

    ctx.fillText(
        TEXT,
        0,
        0
    );

    ctx.shadowBlur =
        glow * 2;

    ctx.fillStyle =
        "rgba(255, 50, 180, 0.18)";

    ctx.fillText(
        TEXT,
        0,
        0
    );

    ctx.restore();
}


// ==========================================
// TEXTO CENTRAL
// ==========================================

function drawCenterText() {

    ctx.save();

    const centerSize =
        W < 600
            ? 25
            : 36;

    ctx.font =
        `bold ${centerSize}px Arial`;

    ctx.textAlign =
        "center";

    ctx.textBaseline =
        "middle";

    ctx.shadowColor =
        "#ff4db8";

    ctx.shadowBlur =
        25;

    ctx.fillStyle =
        "#ffffff";

    ctx.fillText(
        "I LOVE YOU",
        W / 2,
        H / 2
    );

    ctx.restore();
}


// =====================================================
// ❤️ CREAR CORAZÓN GRANDE DE FUEGOS ARTIFICIALES
// =====================================================

function createHeartExplosion(
    x,
    y
) {

    const particles = [];

    const amount =
        W < 600
            ? 45
            : 70;


    // ❤️ CORAZÓN MÁS GRANDE

    const scale =
        W < 600
            ? 3.5
            : 5.0;


    for (
        let i = 0;
        i < amount;
        i++
    ) {

        const t =
            (
                i /
                amount
            ) *
            Math.PI *
            2;


        // ECUACIÓN DEL CORAZÓN

        const hx =
            16 *
            Math.pow(
                Math.sin(t),
                3
            );


        const hy =
            13 * Math.cos(t)
            - 5 * Math.cos(2 * t)
            - 2 * Math.cos(3 * t)
            - Math.cos(4 * t);


        particles.push({

            x:
                x,

            y:
                y,

            targetX:
                x +
                hx *
                scale,

            targetY:
                y -
                hy *
                scale,

            size:
                W < 600
                    ? 1.7 +
                      Math.random() * 1.5
                    :
                      2 +
                      Math.random() * 2.5,

            life:
                1,

            delay:
                Math.random() *
                0.12
        });
    }


    fireworks.push({

        x:
            x,

        y:
            y,

        particles:
            particles,

        age:
            0,

        duration:
            1.9
    });
}


// =====================================================
// 🎆 DIBUJAR LOS CORAZONES DE FUEGOS ARTIFICIALES
// =====================================================

function drawHeartFireworks(
    delta
) {

    for (
        let f =
            fireworks.length - 1;
        f >= 0;
        f--
    ) {

        const firework =
            fireworks[f];


        firework.age +=
            delta;


        const progress =
            firework.age /
            firework.duration;


        for (
            const particle
            of firework.particles
        ) {

            const particleProgress =
                Math.max(
                    0,
                    Math.min(
                        1,
                        (
                            firework.age -
                            particle.delay
                        ) / 1.2
                    )
                );


            const ease =
                1 -
                Math.pow(
                    1 -
                    particleProgress,
                    3
                );


            const px =
                particle.x +
                (
                    particle.targetX -
                    particle.x
                ) *
                ease;


            const py =
                particle.y +
                (
                    particle.targetY -
                    particle.y
                ) *
                ease;


            const alpha =
                Math.max(
                    0,
                    1 -
                    progress
                );


            ctx.save();


            ctx.globalAlpha =
                alpha;


            ctx.fillStyle =
                "#ff69b4";


            ctx.shadowColor =
                "#ff1493";


            ctx.shadowBlur =
                14;


            ctx.beginPath();


            ctx.arc(
                px,
                py,
                particle.size,
                0,
                Math.PI * 2
            );


            ctx.fill();


            ctx.restore();
        }


        // Eliminar cuando termina

        if (
            firework.age >=
            firework.duration
        ) {

            fireworks.splice(
                f,
                1
            );
        }
    }
}


// ==========================================
// LANZAR FUEGO ARTIFICIAL
// ==========================================

function launchFirework(
    timestamp
) {

    const interval =
        W < 600
            ? 2800
            : 2200;


    if (
        timestamp -
        lastFireworkTime <
        interval
    ) {

        return;
    }


    lastFireworkTime =
        timestamp;


    // Posición aleatoria

    const x =
        W *
        (
            0.15 +
            Math.random() *
            0.70
        );


    const y =
        H *
        (
            0.12 +
            Math.random() *
            0.25
        );


    createHeartExplosion(
        x,
        y
    );
}


// ==========================================
// FONDO
// ==========================================

function drawBackground() {

    ctx.fillStyle =
        "#000000";

    ctx.fillRect(
        0,
        0,
        W,
        H
    );
}


// ==========================================
// ANIMACIÓN PRINCIPAL
// ==========================================

let previousTime = 0;


function animate(
    timestamp
) {

    if (!previousTime) {

        previousTime =
            timestamp;
    }


    const delta =
        Math.min(
            timestamp -
            previousTime,
            32
        );


    previousTime =
        timestamp;


    const time =
        timestamp *
        0.001;


    // FONDO

    drawBackground();


    // ✨ BRILLITOS

    drawSparkles(
        time
    );


    // 🎆 FUEGOS ARTIFICIALES

    launchFirework(
        timestamp
    );


    drawHeartFireworks(
        delta / 1000
    );


    // 💕 TEXTOS EN MOVIMIENTO

    animationPosition +=
        SPEED *
        delta;


    const totalTexts =
        W < 600
            ? TOTAL_TEXTS_MOBILE
            : TOTAL_TEXTS_DESKTOP;


    const spacing =
        totalPathLength /
        totalTexts;


    for (
        let i = 0;
        i < totalTexts;
        i++
    ) {

        const distance =
            animationPosition +
            i * spacing;


        const position =
            getPointAtDistance(
                distance
            );


        drawMovingText(
            position.x,
            position.y,
            i,
            time
        );
    }


    // ❤️ I LOVE YOU

    drawCenterText();


    requestAnimationFrame(
        animate
    );
}


// ==========================================
// 🎵 MÚSICA
// ==========================================

const music =
    document.getElementById(
        "music"
    );


const musicButton =
    document.getElementById(
        "musicButton"
    );


if (
    music &&
    musicButton
) {

    music.volume =
        0.5;


    music.addEventListener(
        "error",
        function () {

            console.error(
                "No se pudo cargar la música."
            );

            musicButton.textContent =
                "🎵 Música no disponible";
        }
    );


    musicButton.addEventListener(
        "click",
        async function () {

            if (
                music.paused
            ) {

                try {

                    await music.play();


                    musicButton.textContent =
                        "⏸️ Pausar música";

                }

                catch (error) {

                    console.error(
                        "Error al reproducir:",
                        error
                    );

                    musicButton.textContent =
                        "🎵 Toca para reproducir";
                }

            } else {

                music.pause();


                musicButton.textContent =
                    "🎵 Dale play a la música";
            }

        }
    );
}


// ==========================================
// INICIAR
// ==========================================

resize();

requestAnimationFrame(
    animate
);