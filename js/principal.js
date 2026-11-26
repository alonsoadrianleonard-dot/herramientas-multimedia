/* =====================================================================
   principal.js: interactividad de la página Herramientas Multimedia
   (altura del encabezado, ventanas, acordeones, pestañas, submenús,
   modo oscuro y traducción con Google Translate).
   El modelo 3D del perrito NO está aquí: vive dentro de index.html
   para que funcione también al abrir la página con doble clic.
   ===================================================================== */

/* ============ AJUSTE DINÁMICO DEL HEADER ============
   En vez de dejar un espacio fijo (ej. 96px) que se desajusta si el
   header crece (por el logo, texto largo, o pantallas angostas),
   medimos la altura REAL del header y la guardamos en una variable
   CSS (--header-h). El espaciador y el menú lateral usan esa
   variable, así que siempre se acomodan sin dejar huecos ni
   que el header tape nada. */
const siteHeader = document.querySelector('.site-header');

function updateHeaderHeight() {
    const height = siteHeader.offsetHeight;
    document.documentElement.style.setProperty('--header-h', height + 'px');
}

updateHeaderHeight();
window.addEventListener('resize', updateHeaderHeight);
// Si el texto del header cambia (ej. al traducir), se vuelve a medir
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(siteHeader);
window.addEventListener('load', updateHeaderHeight);

/* ============ MODAL DE BIENVENIDA ============ */
const modal = document.getElementById('welcomeModal');
const closeBtn = document.getElementById('closeModal');
closeBtn.addEventListener('click', () => modal.classList.add('modal-hidden'));
modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('modal-hidden');
});

/* ============ VENTANA DEL AUTOR ============ */
const authorModal = document.getElementById('authorModal');
document.getElementById('authorBtn').addEventListener('click', () => authorModal.classList.remove('modal-hidden'));
document.getElementById('closeAuthor').addEventListener('click', () => authorModal.classList.add('modal-hidden'));
authorModal.addEventListener('click', (e) => {
    if (e.target === authorModal) authorModal.classList.add('modal-hidden');
});

// La tecla Esc cierra cualquier ventana flotante
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        modal.classList.add('modal-hidden');
        authorModal.classList.add('modal-hidden');
    }
});

/* ============ ACORDEÓN DE BOTONES (UNIDAD 1) ============ */
const topicButtons = document.querySelectorAll('.topic-btn');
topicButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const item = btn.closest('.topic-item');
        item.classList.toggle('open');
    });
});

/* ============ PESTAÑAS (MENÚ LATERAL) ============ */
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        // Quita "active" de todos los botones y paneles
        tabButtons.forEach((b) => b.classList.remove('active'));
        tabPanels.forEach((p) => p.classList.remove('active'));

        // Activa solo el botón presionado y el panel que le corresponde
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-tab');
        document.getElementById(targetId).classList.add('active');
        // Cada tema tiene su color: el encabezado y el menú lo toman de aquí (ver «ESTILO DE CADA TEMA» en estilos.css)
        document.body.dataset.tema = targetId;
    });
});
document.body.dataset.tema = document.querySelector('.tab-btn.active')?.dataset.tab || 'INICIO';

/* ============ SUBMENÚ: salta al tema dentro de la unidad ============ */
document.querySelectorAll('.sub-link').forEach((link) => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const tabBtn = document.querySelector(`.tab-btn[data-tab="${link.dataset.tab}"]`);
        if (!tabBtn.classList.contains('active')) tabBtn.click();
        document.getElementById(link.dataset.target).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

/* "Ver el perrito 3D ↓": baja suavemente hasta el modelo */
document.querySelectorAll('.model-jump').forEach((link) => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('u2-modelo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

/* ============ MODO OSCURO / CLARO ============ */
const themeToggle = document.getElementById('themeToggle');
const pageBody = document.body;

function applyTheme(theme) {
    if (theme === 'dark') {
        pageBody.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
        pageBody.classList.remove('dark-mode');
        themeToggle.textContent = '🌙';
    }
}

// Recuerda la preferencia del usuario entre visitas
const savedTheme = localStorage.getItem('theme') || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const newTheme = pageBody.classList.contains('dark-mode') ? 'light' : 'dark';
    applyTheme(newTheme);
    localStorage.setItem('theme', newTheme);
});

/* ============ TRADUCCIÓN ES / EN CON GOOGLE TRANSLATE ============
   El botón EN/ES ahora usa Google Translate, que traduce TODA la
   página (no solo los textos marcados con .i18n). Si no hay internet
   y Google no carga, se usan las traducciones manuales data-es/data-en. */
const langToggle = document.getElementById('langToggle');
const i18nElements = document.querySelectorAll('.i18n');
let currentLang = localStorage.getItem('lang') || 'es';
let googleReady = false;

function updateLangButton(lang) {
    langToggle.textContent = lang === 'en' ? 'ES' : 'EN';
    langToggle.title = lang === 'en' ? 'Traducir a español' : 'Translate to English';
}

// Plan B (sin internet): cambia los textos usando data-es / data-en
function applyManualLanguage(lang) {
    i18nElements.forEach((el) => {
        el.textContent = lang === 'en' ? el.dataset.en : el.dataset.es;
    });
    document.documentElement.setAttribute('lang', lang);
}

// Google crea un <select class="goog-te-combo">; lo cambiamos por código
function translateWithGoogle(lang, attempts = 0) {
    const combo = document.querySelector('#google_translate_element select.goog-te-combo');
    if (combo && combo.options.length > 1) {
        combo.value = lang;
        combo.dispatchEvent(new Event('change'));
    } else if (attempts < 40) {
        setTimeout(() => translateWithGoogle(lang, attempts + 1), 250);
    } else {
        applyManualLanguage(lang); // Google tardó demasiado: plan B
    }
}

// Volver al español: se borra la cookie de Google y se recarga (texto original)
function restoreSpanish() {
    const expired = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
    document.cookie = expired;
    document.cookie = expired + '; domain=' + location.hostname;
    location.reload();
}

// Google llama a esta función cuando su script termina de cargar
window.googleTranslateElementInit = function () {
    googleReady = true;
    new google.translate.TranslateElement({
        pageLanguage: 'es',
        includedLanguages: 'en,es',
        autoDisplay: false
    }, 'google_translate_element');
    if (currentLang === 'en') translateWithGoogle('en');
};

// Si el script de Google no carga (sin internet), usamos el plan B
window.googleTranslateFailed = function () {
    if (currentLang === 'en') applyManualLanguage('en');
};

applyManualLanguage('es'); // textos originales en español
updateLangButton(currentLang);

langToggle.addEventListener('click', () => {
    const newLang = currentLang === 'en' ? 'es' : 'en';
    localStorage.setItem('lang', newLang);
    currentLang = newLang;
    updateLangButton(newLang);

    if (newLang === 'en') {
        if (googleReady) translateWithGoogle('en');
        else applyManualLanguage('en');
    } else if (googleReady) {
        restoreSpanish();
    } else {
        applyManualLanguage('es');
    }
});

/* ============ HIMNO: la letra avanza con el video (como en Spotify) ============
   El video oficial (IPNoficial, 112 s) canta las estrofas 1 y 2, el coro,
   «Mueve al hombre…», «Corazón valeroso…» y otra vez el coro, un verso cada
   4 segundos. Cada verso trae en data-t el segundo en que empieza; se midieron
   reconociendo la voz del coro en el audio del video. Con la API de YouTube se
   lee el segundo actual: el verso que se canta se resalta, los que ya pasaron
   quedan más tenues y la letra se desplaza sola. Tocar un verso lleva el video ahí. */
const letraHimno = document.querySelector('.anthem-lyrics');
const videoHimno = document.getElementById('himnoVideo');
if (letraHimno && videoHimno) {
    const versos = [...letraHimno.querySelectorAll('.verso')];
    const tiempos = versos.map((v) => parseFloat(v.dataset.t));
    const fin = parseFloat(letraHimno.dataset.fin);       // después de este segundo ya no se canta
    let actual = -2;
    let reproductor = null;
    let reloj = null;

    function marcarVerso(segundo) {
        let n = -1;                                        // -1 = todavía no empieza a cantarse
        while (n + 1 < tiempos.length && segundo >= tiempos[n + 1]) n++;
        if (segundo >= fin) n = versos.length;             // ya terminó: todos quedan como cantados
        if (n === actual) return;
        actual = n;
        versos.forEach((v, k) => {
            v.classList.toggle('cantando', k === n);
            v.classList.toggle('cantado', k < n);
        });
        // El verso actual se coloca a un tercio de la caja; solo se mueve la letra, no la página
        const guia = versos[Math.min(Math.max(n, 0), versos.length - 1)];
        const arriba = guia.offsetTop - letraHimno.clientHeight / 3;
        letraHimno.scrollTo({ top: Math.max(0, arriba), behavior: 'smooth' });
    }

    function seguirVideo() {
        clearInterval(reloj);
        reloj = setInterval(() => marcarVerso(reproductor.getCurrentTime()), 150);
    }

    // Tamaño de letra: el más grande (hasta 1.35rem) con el que el verso más largo cabe en un renglón
    function ajustarLetra() {
        const ancho = letraHimno.clientWidth - 44;            // menos el relleno de los lados
        if (ancho <= 0) return;
        letraHimno.style.setProperty('--letra-tam', '20px');
        const masLargo = Math.max(...versos.map((v) => v.scrollWidth));
        const tam = Math.min(21.6, Math.max(12, 20 * ancho / masLargo * 0.97));
        letraHimno.style.setProperty('--letra-tam', tam.toFixed(1) + 'px');
    }
    ajustarLetra();
    if ('ResizeObserver' in window) new ResizeObserver(ajustarLetra).observe(letraHimno);
    if (document.fonts) document.fonts.ready.then(ajustarLetra);

    versos.forEach((verso, k) => {
        verso.addEventListener('click', () => {
            if (!reproductor || !reproductor.seekTo) return;
            reproductor.seekTo(tiempos[k], true);
            reproductor.playVideo();
            marcarVerso(tiempos[k]);
        });
    });

    // La API de YouTube llama a esta función cuando ya cargó
    window.onYouTubeIframeAPIReady = () => {
        reproductor = new YT.Player('himnoVideo', {
            events: {
                onStateChange: (e) => {
                    if (e.data === YT.PlayerState.PLAYING) seguirVideo();
                    else { clearInterval(reloj); marcarVerso(reproductor.getCurrentTime()); }
                },
            },
        });
    };
    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(api);
}

/* ============ UNIDAD 3: CARRUSEL Y TAREAS ============
   El carrusel enseña las 3 tareas; «Ver tarea» abre su tarjeta debajo con su
   fondo: 1 textura (se puede cambiar), 2 ondas que se mueven y suenan con la
   Web Audio API, 3 piso de RV y marcas de visor de RA que se inclinan con el mouse. */
const carrusel = document.querySelector('.carrusel');
if (carrusel) {
    const pista = carrusel.querySelector('.car-pista');
    const puntos = [...carrusel.querySelectorAll('.car-puntos button')];
    const total = puntos.length;
    let indice = 0;

    function irA(n) {
        indice = (n + total) % total;
        pista.style.transform = `translateX(-${indice * 100}%)`;
        puntos.forEach((p, k) => {
            p.classList.toggle('activo', k === indice);
            p.setAttribute('aria-selected', k === indice);
        });
        carrusel.querySelectorAll('.car-slide').forEach((s, k) => s.setAttribute('aria-hidden', k !== indice));
    }
    carrusel.querySelector('.car-prev').addEventListener('click', () => irA(indice - 1));
    carrusel.querySelector('.car-next').addEventListener('click', () => irA(indice + 1));
    puntos.forEach((p, k) => p.addEventListener('click', () => irA(k)));
    carrusel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') irA(indice - 1);
        if (e.key === 'ArrowRight') irA(indice + 1);
    });
    // Deslizar con el dedo en el celular
    let inicioX = null;
    carrusel.addEventListener('touchstart', (e) => { inicioX = e.touches[0].clientX; }, { passive: true });
    carrusel.addEventListener('touchend', (e) => {
        if (inicioX === null) return;
        const dx = e.changedTouches[0].clientX - inicioX;
        if (Math.abs(dx) > 40) irA(indice + (dx < 0 ? 1 : -1));
        inicioX = null;
    });
    irA(0);

    // Abrir una tarea (desde el carrusel o desde el submenú)
    function abrirTarea(n) {
        document.querySelectorAll('.tarea').forEach((t) => { t.hidden = t.id !== `u3-tarea${n}`; });
        irA(n - 1);
        if (n !== 2) detenerSonido();
        const tarea = document.getElementById(`u3-tarea${n}`);
        requestAnimationFrame(() => tarea.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
    document.querySelectorAll('[data-tarea]').forEach((b) => {
        b.addEventListener('click', (e) => { e.preventDefault(); abrirTarea(Number(b.dataset.tarea)); });
    });

    /* --- Tarea 1: cambiar la textura del fondo --- */
    const fondoTextura = document.querySelector('#u3-tarea1 .tarea-fondo');
    document.querySelectorAll('[data-textura]').forEach((b) => {
        b.addEventListener('click', () => {
            fondoTextura.className = `tarea-fondo textura-${b.dataset.textura}`;
            document.querySelectorAll('[data-textura]').forEach((o) => o.classList.toggle('activo', o === b));
        });
    });

    /* --- Tarea 2: ondas en movimiento y un acorde generado con la Web Audio API --- */
    const lienzo = document.querySelector('#u3-tarea2 .ondas');
    const botonSonido = document.querySelector('.sonido-btn');
    const pocoMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let audio = null;           // { ctx, analizador, datos, salida }

    function iniciarSonido() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const salida = ctx.createGain();
        salida.gain.value = 0;
        salida.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.5);     // entra suave
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'lowpass';
        filtro.frequency.value = 900;
        const analizador = ctx.createAnalyser();
        analizador.fftSize = 256;
        // Acorde de Do mayor (Do, Mi, Sol) con un trémolo lento para que «respire»
        [261.63, 329.63, 392.0].forEach((f, k) => {
            const osc = ctx.createOscillator();
            osc.type = k === 0 ? 'triangle' : 'sine';
            osc.frequency.value = f;
            const volumen = ctx.createGain();
            volumen.gain.value = 0.5;
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.15 + k * 0.07;
            const lfoGanancia = ctx.createGain();
            lfoGanancia.gain.value = 0.35;
            lfo.connect(lfoGanancia).connect(volumen.gain);
            osc.connect(volumen).connect(filtro);
            osc.start(); lfo.start();
        });
        filtro.connect(salida).connect(analizador).connect(ctx.destination);
        audio = { ctx, analizador, datos: new Uint8Array(analizador.frequencyBinCount), salida };
        botonSonido.setAttribute('aria-pressed', 'true');
        botonSonido.innerHTML = '&#10073;&#10073; Apagar el sonido';
    }

    function detenerSonido() {
        if (!audio) return;
        const { ctx, salida } = audio;
        salida.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
        setTimeout(() => ctx.close(), 450);
        audio = null;
        botonSonido.setAttribute('aria-pressed', 'false');
        botonSonido.innerHTML = '&#9835; Activar el sonido del fondo';
    }
    botonSonido.addEventListener('click', () => (audio ? detenerSonido() : iniciarSonido()));

    function nivelDeSonido() {
        if (!audio) return 0;
        audio.analizador.getByteFrequencyData(audio.datos);
        let suma = 0;
        for (const v of audio.datos) suma += v;
        return suma / audio.datos.length / 255;          // 0 = silencio, 1 = muy fuerte
    }

    const pincel = lienzo.getContext('2d');
    let tiempo = 0;
    function dibujarOndas() {
        const tarea = lienzo.parentElement;
        if (!tarea.hidden && tarea.offsetParent !== null) {
            const w = lienzo.clientWidth, h = lienzo.clientHeight;
            if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
            pincel.clearRect(0, 0, w, h);
            const fuerza = 1 + nivelDeSonido() * 6;
            const colores = ['rgba(126, 232, 250, 0.55)', 'rgba(238, 192, 198, 0.45)', 'rgba(160, 140, 255, 0.4)', 'rgba(126, 250, 190, 0.35)'];
            colores.forEach((color, k) => {
                pincel.beginPath();
                for (let x = 0; x <= w; x += 8) {
                    const y = 50 + k * 34                     // las ondas van en la franja de arriba, que no tapa el texto
                        + Math.sin(x * (0.006 + k * 0.002) + tiempo * (0.9 + k * 0.3)) * 22 * fuerza
                        + Math.sin(x * 0.017 - tiempo * 1.7 + k) * 8 * fuerza;
                    if (x === 0) pincel.moveTo(x, y); else pincel.lineTo(x, y);
                }
                pincel.lineTo(w, h); pincel.lineTo(0, h); pincel.closePath();
                pincel.fillStyle = color;
                pincel.fill();
            });
            if (!pocoMovimiento) tiempo += 0.016;
        }
        requestAnimationFrame(dibujarOndas);
    }
    requestAnimationFrame(dibujarOndas);

    // Si cambias de pestaña del menú, el sonido se apaga
    document.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.tab !== 'UNIDAD3') detenerSonido();
    }));

    /* --- Tarea 3: el piso de RV y el cubo se inclinan siguiendo al mouse --- */
    const tareaXR = document.getElementById('u3-tarea3');
    const fondoXR = tareaXR.querySelector('.fondo-xr');
    tareaXR.addEventListener('mousemove', (e) => {
        const r = tareaXR.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;     // -0.5 a 0.5
        const y = (e.clientY - r.top) / r.height - 0.5;
        fondoXR.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
        fondoXR.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
    });
    tareaXR.addEventListener('mouseleave', () => {
        fondoXR.style.setProperty('--rx', '0deg');
        fondoXR.style.setProperty('--ry', '0deg');
    });
}
