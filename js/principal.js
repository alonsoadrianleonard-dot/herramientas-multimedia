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

/* ============ SONIDITO AL CAMBIAR DE UNIDAD ============
   Campanitas suaves hechas en el momento con Web Audio (no se descarga ningún archivo).
   Cada sección tiene su propia melodía corta; suena con cualquier forma de entrar
   (menú, carrusel, chips, migas) porque escucha el cambio de body[data-tema]. */
(() => {
    const MELODIAS = {
        INICIO:      [[1046.5, 0], [783.99, 0.09]],                       // Do6 → Sol5: «de vuelta a casa»
        UNIDAD1:     [[659.25, 0], [830.61, 0.07], [987.77, 0.14]],       // Mi mayor, cálido
        UNIDAD2:     [[880, 0], [1108.73, 0.07], [1318.51, 0.14]],        // La mayor, brillante
        UNIDAD3:     [[1174.66, 0], [1479.98, 0.06], [1760, 0.12], [1975.53, 0.18]], // Re mayor con destello
        REFERENCIAS: [[783.99, 0], [1174.66, 0.1]]                         // Sol5 → Re6, quinta tranquila
    };
    let ctx = null, salida = null;
    function preparar() {
        if (ctx) return true;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        // Cadena: volumen general → un eco muy corto que da sensación de espacio
        salida = ctx.createGain(); salida.gain.value = 0.16;
        const eco = ctx.createDelay(); eco.delayTime.value = 0.13;
        const retro = ctx.createGain(); retro.gain.value = 0.22;
        const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 2600;
        salida.connect(ctx.destination);
        salida.connect(eco); eco.connect(filtro); filtro.connect(retro); retro.connect(eco); retro.connect(ctx.destination);
        return true;
    }
    // Una campanita: tono puro + armónico suave que se apaga rápido (timbre de cristal)
    function campana(f, t, fuerza) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(fuerza, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        g.connect(salida);
        const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f; o1.connect(g);
        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.35, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.76; o2.connect(g2); g2.connect(g);
        [o1, o2].forEach((o) => { o.start(t); o.stop(t + 1); });
    }
    function sonar(tema) {
        const notas = MELODIAS[tema];
        if (!notas || !preparar()) return;
        if (ctx.state === 'suspended') ctx.resume();
        const t0 = ctx.currentTime + 0.02;
        notas.forEach(([f, d], i) => campana(f, t0 + d, i === notas.length - 1 ? 0.5 : 0.38));
    }
    let anterior = document.body.dataset.tema;
    new MutationObserver(() => {
        const tema = document.body.dataset.tema;
        if (tema === anterior) return;
        anterior = tema;
        // Solo después de que la persona ya tocó la página (los navegadores lo exigen)
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        sonar(tema);
    }).observe(document.body, { attributes: true, attributeFilter: ['data-tema'] });
})();

/* ============ SUBTEMAS: CARRUSEL, PESTAÑAS, MENÚ Y MIGAS ============
   Cada unidad ya no es un pergamino: cada subtema (.subtema) es una pestaña y solo
   se ve uno a la vez. Arriba de los subtemas hay un carrusel que avanza solo y
   muestra todos los subtemas de la unidad; tocar una tarjeta abre ese subtema.
   El encabezado muestra en qué unidad y subtema estás, y el menú lateral marca
   el subtema abierto. La dirección (#u2-22) se actualiza para poder compartirla. */
const NOMBRES_UNIDAD = {
    INICIO: 'Inicio',
    UNIDAD1: 'Unidad 1 · ¿Qué es la multimedia?',
    UNIDAD2: 'Unidad 2 · Realidad aumentada',
    UNIDAD3: 'Unidad 3 · Multimedia en la informática',
    REFERENCIAS: 'Referencias',
};
const migaUnidad = document.querySelector('.migas-unidad');
const migaSubtema = document.querySelector('.migas-subtema');
const pocoMovimientoGlobal = matchMedia('(prefers-reduced-motion: reduce)').matches;
const subtemaAbierto = {};                   // último subtema abierto de cada unidad
const hashInicial = location.hash;            // se guarda antes de armar las pestañas

function textoSubtema(st) {
    return `${st.dataset.num} ${st.dataset.corto}`;            // «2.2 Entornos virtuales», «3.1.1 Interfaces…»
}

// Direcciones viejas (de cuando la Unidad 3 tenía tareas) que llevan al tema nuevo
const ALIAS = { 'u3-tarea1': 'u3-311', 'u3-tarea2': 'u3-313', 'u3-tarea3': 'u3-322', 'u3-31': 'u3-311', 'u3-32': 'u3-321', ENTORNO: 'u3-322' };

// La página siempre empieza arriba: el navegador no recuerda dónde ibas
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
function irArriba() { window.scrollTo({ top: 0, behavior: 'auto' }); }

function actualizarMigas() {
    const unidad = document.querySelector('.tab-panel.active');
    if (!unidad || !migaUnidad) return;
    migaUnidad.textContent = NOMBRES_UNIDAD[unidad.id] || unidad.id;
    const st = unidad.querySelector('.subtema:not([hidden])');
    migaSubtema.textContent = st ? textoSubtema(st) : '';
    migaSubtema.hidden = !st;
    document.querySelector('.migas-sep').hidden = !st;
}

function abrirSubtema(st, { desplazar = true, cambiarHash = true } = {}) {
    const unidad = st.closest('.tab-panel');
    unidad.querySelectorAll('.subtema').forEach((s) => { s.hidden = s !== st; });
    unidad.querySelectorAll('.sub-pestanas [role="tab"]').forEach((b) => {
        const si = b.dataset.subtema === st.id;
        b.setAttribute('aria-selected', si);
        b.tabIndex = si ? 0 : -1;
    });
    unidad.querySelectorAll('.car-tarjeta').forEach((t) => t.classList.toggle('actual', t.dataset.subtema === st.id));
    document.querySelectorAll('.sub-link').forEach((l) => l.classList.toggle('activo', l.dataset.target === st.id));
    subtemaAbierto[unidad.id] = st.id;
    st.classList.remove('entrando'); void st.offsetWidth; st.classList.add('entrando');
    if (cambiarHash) history.replaceState(null, '', `#${st.id}`);
    actualizarMigas();
    document.dispatchEvent(new CustomEvent('subtema', { detail: st.id }));
    // Cada subtema es una ventana aparte: siempre se ve desde el principio de la pestaña
    if (desplazar) {
        unidad.classList.add('intro-plegada');
        irArriba();
    }
}

function abrirUnidad(id) {
    const btn = document.querySelector(`.tab-btn[data-tab="${id}"]`);
    if (btn && !btn.classList.contains('active')) btn.click();
}

// Abre la unidad y el subtema donde está un elemento (sirve para #u2-modelo, #u3-tarea3, etc.)
function irAElemento(id, desplazar = true) {
    const el = document.getElementById(ALIAS[id] || id);
    if (!el) return false;
    const unidad = el.closest('.tab-panel');
    if (unidad) abrirUnidad(unidad.id);
    const st = el.classList.contains('subtema') ? el : el.closest('.subtema');
    if (st) {
        unidad.classList.add('intro-plegada');          // se va directo al subtema pedido
        abrirSubtema(st, { desplazar: desplazar && st === el });
    }
    if (desplazar && st !== el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return true;
}

/* Transición al entrar desde un carrusel: la tarjeta se hunde y brilla, una cortina
   del color de la unidad cruza la pantalla con el nombre de a dónde vas, y detrás
   de la cortina se abre la sección. Así se nota que el clic sí hizo algo. */
let entrando = false;
function entrarCon(tarjeta, texto, accion, rgb) {
    if (entrando) return;
    if (pocoMovimientoGlobal) { accion(); return; }
    entrando = true;
    tarjeta.classList.remove('pulsada'); void tarjeta.offsetWidth; tarjeta.classList.add('pulsada');
    const color = rgb || getComputedStyle(tarjeta).getPropertyValue('--tema-rgb').trim() || '26, 95, 164';
    const cortina = document.createElement('div');
    cortina.className = 'cortina-entrar';
    cortina.style.setProperty('--c', color);
    cortina.innerHTML = `<span class="cortina-texto"><small>Entrando a</small>${texto}</span>`;
    cortina.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
        document.body.appendChild(cortina);
        setTimeout(() => {
            accion();
            cortina.classList.add('saliendo');
            setTimeout(() => { cortina.remove(); entrando = false; tarjeta.classList.remove('pulsada'); }, 650);
        }, 620);
    }, 220);
}

// Construye el carrusel, las pestañas y los botones «anterior / siguiente» de cada unidad
document.querySelectorAll('.tab-panel').forEach((unidad) => {
    const subtemas = [...unidad.querySelectorAll('.subtema')];
    if (!subtemas.length) return;
    const carril = unidad.querySelector('.sub-carrusel');
    const pestanas = unidad.querySelector('.sub-pestanas');

    // La presentación de la unidad se pliega cuando eliges un subtema, para que el subtema
    // se vea completo desde arriba; el botón «Sobre esta unidad» la vuelve a mostrar
    const h2 = unidad.querySelector('h2');
    if (h2 && carril) {
        const intro = document.createElement('div');
        intro.className = 'unidad-intro';
        while (h2.nextSibling && h2.nextSibling !== carril) intro.appendChild(h2.nextSibling);
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'intro-boton';
        boton.setAttribute('aria-expanded', 'false');
        boton.textContent = 'Sobre esta unidad ▾';
        boton.addEventListener('click', () => {
            const abierta = unidad.classList.toggle('intro-abierta');
            boton.setAttribute('aria-expanded', abierta);
            boton.textContent = abierta ? 'Ocultar la presentación ▴' : 'Sobre esta unidad ▾';
        });
        // El carrusel va primero, justo bajo el título: es lo primero que se ve al entrar a la unidad
        h2.after(carril, boton, intro);
    }

    // Pestañas (en la Unidad 3 se agrupan: 3.1 y 3.2)
    let grupoAnterior = null;
    subtemas.forEach((st, k) => {
        const grupo = st.dataset.grupo;
        if (grupo && grupo !== grupoAnterior) {
            const g = document.createElement('span');
            g.className = 'pestanas-grupo';
            g.title = grupo;
            g.textContent = grupo.split(' ')[0];
            pestanas.appendChild(g);
            grupoAnterior = grupo;
        }
        // Portada del subtema: foto, número y título, para que cada uno se sienta como otra ventana
        const portada = document.createElement('header');
        portada.className = 'sub-portada';
        // la foto va en línea: una url() dentro de una variable CSS se buscaría junto a estilos.css
        portada.innerHTML = `<span class="sub-portada-img" aria-hidden="true" style="background-image:url('${st.dataset.img}')"></span>
            <span class="sub-portada-dato">${grupo || NOMBRES_UNIDAD[unidad.id]} · ${k + 1} de ${subtemas.length}</span>
            <b class="sub-portada-num" aria-hidden="true">${st.dataset.num}</b>
            <p class="sub-portada-resumen">${st.dataset.resumen}</p>`;
        const titulo = st.querySelector('.subtema-titulo');
        if (titulo) portada.insertBefore(titulo, portada.querySelector('.sub-portada-resumen'));
        st.prepend(portada);
        st.style.setProperty('--tono', `${[0, 32, -32, 64, -64, 18, -18][k % 7]}deg`);

        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.dataset.subtema = st.id;
        b.setAttribute('aria-controls', st.id);
        b.innerHTML = `<b>${st.dataset.num}</b> ${st.dataset.corto}`;
        b.addEventListener('click', () => abrirSubtema(st));
        pestanas.appendChild(b);
        st.setAttribute('role', 'tabpanel');
        // Botones para pasar al subtema anterior y al siguiente
        const nav = document.createElement('nav');
        nav.className = 'sub-nav';
        nav.setAttribute('aria-label', 'Cambiar de subtema');
        const ant = subtemas[k - 1], sig = subtemas[k + 1];
        if (ant) nav.innerHTML += `<button type="button" class="sub-ant" data-ir="${ant.id}">&#8592; ${textoSubtema(ant)}</button>`;
        if (sig) nav.innerHTML += `<button type="button" class="sub-sig" data-ir="${sig.id}">${textoSubtema(sig)} &#8594;</button>`;
        nav.querySelectorAll('button').forEach((x) => x.addEventListener('click', () => abrirSubtema(document.getElementById(x.dataset.ir))));
        st.appendChild(nav);
    });
    // Flechas del teclado entre pestañas
    pestanas.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        const tabs = [...pestanas.querySelectorAll('[role="tab"]')];
        const k = tabs.indexOf(document.activeElement);
        const n = tabs[(k + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        n.focus(); n.click();
    });

    // Carrusel que avanza solo: las tarjetas se repiten dos veces para que el giro no tenga fin
    const pista = document.createElement('div');
    pista.className = 'car-pista-continua';
    const tarjeta = (st) => `<button type="button" class="car-tarjeta" data-subtema="${st.id}">
        <span class="car-img" style="background-image:url('${st.dataset.img.replace('images/temas/', 'images/temas/mini/')}')"></span>
        <span class="car-texto"><b>${st.dataset.num}</b><strong>${st.dataset.corto}</strong><small>${st.dataset.resumen}</small></span>
        <span class="car-abrir" aria-hidden="true">Entrar &#8594;</span></button>`;
    pista.innerHTML = subtemas.map(tarjeta).join('') + subtemas.map(tarjeta).join('');
    pista.querySelectorAll('.car-tarjeta').forEach((t, k) => {
        if (k >= subtemas.length) { t.setAttribute('aria-hidden', 'true'); t.tabIndex = -1; }
        t.addEventListener('click', () => {
            const st = document.getElementById(t.dataset.subtema);
            entrarCon(t, `${st.dataset.num} · ${st.dataset.corto}`, () => abrirSubtema(st));
        });
    });
    carril.innerHTML = `<button type="button" class="car-flecha car-prev" aria-label="Subtema anterior">&#8249;</button>
        <div class="car-ventana-continua"></div>
        <button type="button" class="car-flecha car-next" aria-label="Subtema siguiente">&#8250;</button>
        <button type="button" class="car-pausa" aria-pressed="false" aria-label="Pausar el carrusel">&#10073;&#10073;</button>`;
    carril.querySelector('.car-ventana-continua').appendChild(pista);

    let x = 0, pausado = false, encima = false, ultimo = performance.now(), empuje = 0;
    const VEL = 38;                                     // píxeles por segundo
    function mitad() { return pista.scrollWidth / 2; }
    function anchoTarjeta() { const t = pista.querySelector('.car-tarjeta'); return t ? t.offsetWidth + 16 : 300; }
    function paso(ahora) {
        const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
        if (unidad.classList.contains('active')) {
            if (!pausado && !encima && !pocoMovimientoGlobal) x += VEL * dt;
            if (empuje) { const d = empuje * Math.min(1, dt * 8); x += d; empuje -= d; if (Math.abs(empuje) < 0.5) { x += empuje; empuje = 0; } }
            const m = mitad();
            if (m > 0) x = ((x % m) + m) % m;
            pista.style.transform = `translateX(${-x}px)`;
        }
        requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
    carril.addEventListener('mouseenter', () => { encima = true; });
    carril.addEventListener('mouseleave', () => { encima = false; });
    carril.addEventListener('focusin', () => { encima = true; });
    carril.addEventListener('focusout', () => { encima = false; });
    carril.querySelector('.car-prev').addEventListener('click', () => { empuje -= anchoTarjeta(); });
    carril.querySelector('.car-next').addEventListener('click', () => { empuje += anchoTarjeta(); });
    const pausa = carril.querySelector('.car-pausa');
    pausa.addEventListener('click', () => {
        pausado = !pausado;
        pausa.setAttribute('aria-pressed', pausado);
        pausa.innerHTML = pausado ? '&#9654;' : '&#10073;&#10073;';
        pausa.setAttribute('aria-label', pausado ? 'Reanudar el carrusel' : 'Pausar el carrusel');
    });
    // Deslizar con el dedo
    let toqueX = null;
    carril.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; encima = true; }, { passive: true });
    carril.addEventListener('touchmove', (e) => { if (toqueX !== null) { x -= e.touches[0].clientX - toqueX; toqueX = e.touches[0].clientX; } }, { passive: true });
    carril.addEventListener('touchend', () => { toqueX = null; setTimeout(() => { encima = false; }, 1500); });

    abrirSubtema(subtemas[0], { desplazar: false, cambiarHash: false });
});

// Al cambiar de unidad, se vuelve a mostrar su último subtema y se actualizan las migas
tabButtons.forEach((btn) => btn.addEventListener('click', () => {
    const unidad = document.getElementById(btn.dataset.tab);
    const id = subtemaAbierto[unidad.id];
    if (id) abrirSubtema(document.getElementById(id), { desplazar: false });
    else history.replaceState(null, '', ' ');
    actualizarMigas();
    irArriba();
}));

// Menú lateral y enlaces internos (#u1-12, #u2-modelo…): abren la unidad y el subtema correctos
document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = (a.dataset.target || a.getAttribute('href').slice(1));
    if (id && irAElemento(id)) e.preventDefault();
});
document.querySelectorAll('.model-jump').forEach((link) => link.setAttribute('href', '#u2-modelo'));

/* ============ MENÚ LATERAL CON LA MISMA TRANSICIÓN QUE LOS CARRUSELES ============
   El clic se detiene un momento: la opción se hunde, pasa la cortina con el nombre
   y, ya tapada la pantalla, se abre la unidad o el subtema. */
const COLOR_SECCION = { INICIO: '26, 95, 164', UNIDAD1: '224, 96, 27', UNIDAD2: '10, 143, 156', UNIDAD3: '46, 139, 79', REFERENCIAS: '138, 90, 43' };
let pasoDirecto = false;                 // true mientras se reenvía el clic ya animado
function abrirConCortina(el, texto, tema) {
    entrarCon(el, texto, () => { pasoDirecto = true; try { el.click(); } finally { pasoDirecto = false; } }, COLOR_SECCION[tema]);
}
document.querySelector('.sidebar')?.addEventListener('click', (e) => {
    // Solo los clics de la persona: los que hace el propio código (carrusel, chips, migas) pasan directo
    if (!e.isTrusted || pasoDirecto) return;
    if (entrando) { e.preventDefault(); e.stopImmediatePropagation(); return; }   // ya hay una cortina pasando
    const btn = e.target.closest('.tab-btn');
    const sub = e.target.closest('.sub-link');
    if (btn) {
        if (btn.classList.contains('active')) return;            // ya estás ahí: nada que animar
        e.preventDefault(); e.stopImmediatePropagation();
        abrirConCortina(btn, NOMBRES_UNIDAD[btn.dataset.tab] || btn.textContent.trim(), btn.dataset.tab);
    } else if (sub) {
        const st = document.getElementById(sub.dataset.target);
        const yaAbierto = st && !st.hidden && document.getElementById(sub.dataset.tab)?.classList.contains('active');
        if (!st || yaAbierto) return;
        e.preventDefault(); e.stopImmediatePropagation();
        abrirConCortina(sub, textoSubtema(st).replace(' ', ' · '), sub.dataset.tab);
    }
}, true);

/* ============ BOTONCITO DE INICIO FIJO (esquina superior izquierda, dentro de las unidades) ============ */
(() => {
    const casa = document.createElement('button');
    casa.type = 'button';
    casa.className = 'boton-casa';
    casa.title = 'Volver al inicio de la página';
    casa.setAttribute('aria-label', 'Volver al inicio de la página');
    casa.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.2 12 4l9 7.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10v9.5h4.8v-5.6h3.4v5.6h4.8V10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg><span>Inicio</span>`;
    document.body.appendChild(casa);
    casa.addEventListener('click', () => {
        const ir = document.querySelector('.tab-btn[data-tab="INICIO"]');
        entrarCon(casa, 'Inicio', () => { pasoDirecto = true; try { ir.click(); } finally { pasoDirecto = false; } }, COLOR_SECCION.INICIO);
    });
})();

/* ============ BOTÓN «VOLVER AL INICIO» AL FINAL DE CADA SECCIÓN ============ */
document.querySelectorAll('.tab-panel').forEach((panel) => {
    const caja = document.createElement('div');
    caja.className = 'volver-inicio';
    const enInicio = panel.id === 'INICIO';
    caja.innerHTML = `<button type="button" class="volver-btn">${enInicio ? '&#8593; Volver arriba' : '&#8593; Volver al inicio'}</button>`;
    panel.appendChild(caja);
    caja.querySelector('button').addEventListener('click', (e) => {
        if (enInicio) { window.scrollTo({ top: 0, behavior: pocoMovimientoGlobal ? 'auto' : 'smooth' }); return; }
        const ir = document.querySelector('.tab-btn[data-tab="INICIO"]');
        entrarCon(e.currentTarget, 'Inicio', () => { pasoDirecto = true; try { ir.click(); } finally { pasoDirecto = false; } }, COLOR_SECCION.INICIO);
    });
});

// Si la página se abre con una dirección como …/#u2-22, se abre ese subtema
if (hashInicial.length > 1) irAElemento(decodeURIComponent(hashInicial.slice(1)), false);
addEventListener('hashchange', () => { if (location.hash.length > 1) irAElemento(decodeURIComponent(location.hash.slice(1))); });
actualizarMigas();
irArriba();
addEventListener('load', irArriba);

/* ============ VISOR DE IMÁGENES: toca una foto de la galería para verla en grande ============ */
const visor = document.createElement('div');
visor.className = 'visor-img modal-hidden';
visor.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="visor-cerrar" aria-label="Cerrar">&times;</button>';
document.body.appendChild(visor);
document.addEventListener('click', (e) => {
    const fig = e.target.closest('.galeria figure');
    if (fig) {
        const img = fig.querySelector('img');
        visor.querySelector('img').src = img.src;
        visor.querySelector('img').alt = img.alt;
        visor.querySelector('figcaption').innerHTML = fig.querySelector('figcaption').innerHTML;
        visor.classList.remove('modal-hidden');
        return;
    }
    if (e.target === visor || e.target.closest('.visor-cerrar')) visor.classList.add('modal-hidden');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') visor.classList.add('modal-hidden'); });

/* ============ PONTE A PRUEBA: preguntas con respuesta inmediata ============ */
document.querySelectorAll('.pregunta').forEach((q) => {
    const correcta = Number(q.dataset.correcta);
    const retro = q.querySelector('.retro');
    q.querySelectorAll('.opciones button').forEach((b, k) => {
        b.addEventListener('click', () => {
            q.querySelectorAll('.opciones button').forEach((o, j) => {
                o.classList.toggle('bien', j === correcta && k === correcta);
                o.classList.toggle('mal', j === k && k !== correcta);
            });
            retro.textContent = k === correcta ? '¡Correcto! ' + (q.dataset.explica || '') : 'Casi. Inténtalo otra vez.';
            retro.className = 'retro ' + (k === correcta ? 'bien' : 'mal');
        });
    });
});

/* ============ PONTE A PRUEBA EN SU PROPIA VENTANA ============
   Las preguntas ya no se ven dentro del texto: cada subtema tiene un botón
   (en su portada y al final) que abre una ventana con una pregunta a la vez,
   la explicación de cada respuesta y la calificación al terminar. */
const ventanaQuiz = document.createElement('div');
ventanaQuiz.className = 'ventana-quiz modal-hidden';
ventanaQuiz.setAttribute('role', 'dialog');
ventanaQuiz.setAttribute('aria-modal', 'true');
ventanaQuiz.setAttribute('aria-label', 'Ponte a prueba');
ventanaQuiz.innerHTML = `<div class="vq-caja">
    <button type="button" class="vq-cerrar" aria-label="Cerrar">&times;</button>
    <p class="vq-tema"></p>
    <div class="vq-barra"><span></span></div>
    <div class="vq-cuerpo" aria-live="polite"></div>
</div>`;
document.body.appendChild(ventanaQuiz);
const vqCuerpo = ventanaQuiz.querySelector('.vq-cuerpo');
let quizActual = null;                 // { titulo, preguntas: [{q, opciones, correcta, explica}], k, aciertos, boton }

function cerrarQuiz() {
    if (ventanaQuiz.classList.contains('modal-hidden')) return;
    ventanaQuiz.classList.add('modal-hidden');
    quizActual?.boton?.focus();
}

function mostrarPregunta() {
    const { preguntas, k } = quizActual;
    ventanaQuiz.querySelector('.vq-barra span').style.width = `${(k / preguntas.length) * 100}%`;
    if (k >= preguntas.length) {
        const n = preguntas.length, a = quizActual.aciertos;
        const frase = a === n ? '¡Perfecto! Te lo sabes todo.' : a >= n / 2 ? 'Bien hecho. Repasa lo que fallaste.' : 'Vuelve a leer el tema y repítelo.';
        vqCuerpo.innerHTML = `<div class="vq-final"><b>${a} de ${n}</b><p>${frase}</p>
            <div class="vq-acciones"><button type="button" class="vq-repetir">Repetir</button><button type="button" class="vq-salir">Cerrar</button></div></div>`;
        vqCuerpo.querySelector('.vq-repetir').addEventListener('click', () => { quizActual.k = 0; quizActual.aciertos = 0; mostrarPregunta(); });
        vqCuerpo.querySelector('.vq-salir').addEventListener('click', cerrarQuiz);
        vqCuerpo.querySelector('.vq-repetir').focus();
        return;
    }
    const p = preguntas[k];
    vqCuerpo.innerHTML = `<p class="vq-num">Pregunta ${k + 1} de ${preguntas.length}</p>
        <h3 class="vq-q">${p.q}</h3>
        <div class="vq-opciones">${p.opciones.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div>
        <p class="vq-retro"></p>
        <button type="button" class="vq-siguiente" hidden>${k + 1 < preguntas.length ? 'Siguiente &#8594;' : 'Ver mi calificación'}</button>`;
    const retro = vqCuerpo.querySelector('.vq-retro'), sig = vqCuerpo.querySelector('.vq-siguiente');
    vqCuerpo.querySelectorAll('.vq-opciones button').forEach((b) => b.addEventListener('click', () => {
        const j = Number(b.dataset.j), bien = j === p.correcta;
        if (bien) quizActual.aciertos++;
        vqCuerpo.querySelectorAll('.vq-opciones button').forEach((o) => {
            o.disabled = true;
            if (Number(o.dataset.j) === p.correcta) o.classList.add('bien');
        });
        if (!bien) b.classList.add('mal');
        retro.textContent = (bien ? '¡Correcto! ' : `No. La respuesta es «${p.opciones[p.correcta]}». `) + (p.explica || '');
        retro.className = 'vq-retro ' + (bien ? 'bien' : 'mal');
        sig.hidden = false;
        sig.focus();
    }));
    sig.addEventListener('click', () => { quizActual.k++; mostrarPregunta(); });
    vqCuerpo.querySelector('.vq-opciones button').focus();
}

document.querySelectorAll('.subtema').forEach((st) => {
    const quiz = st.querySelector('.quiz');
    if (!quiz) return;
    const preguntas = [...quiz.querySelectorAll('.pregunta')].map((q) => ({
        q: q.querySelector('.q').innerHTML,
        opciones: [...q.querySelectorAll('.opciones button')].map((b) => b.innerHTML),
        correcta: Number(q.dataset.correcta),
        explica: q.dataset.explica || '',
    }));
    if (!preguntas.length) return;
    quiz.hidden = true;
    const abrir = (boton) => {
        quizActual = { titulo: textoSubtema(st), preguntas, k: 0, aciertos: 0, boton };
        ventanaQuiz.querySelector('.vq-tema').textContent = `Ponte a prueba · ${quizActual.titulo}`;
        ventanaQuiz.classList.remove('modal-hidden');
        mostrarPregunta();
    };
    const crear = (clase) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `boton-quiz ${clase}`;
        b.innerHTML = `<span aria-hidden="true">&#10067;</span> Ponte a prueba <small>${preguntas.length} preguntas</small>`;
        b.addEventListener('click', () => abrir(b));
        return b;
    };
    st.querySelector('.sub-portada')?.appendChild(crear('en-portada'));
    quiz.before(crear('al-final'));
});
ventanaQuiz.addEventListener('click', (e) => { if (e.target === ventanaQuiz || e.target.closest('.vq-cerrar')) cerrarQuiz(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarQuiz(); });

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

// El script de Google Translate (pesado) se descarga solo cuando hace falta:
// si la persona ya había elegido inglés, o la primera vez que presiona EN
let traductorPedido = false;
function cargarTraductor() {
    if (traductorPedido) return;
    traductorPedido = true;
    const sc = document.createElement('script');
    sc.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    sc.onerror = () => window.googleTranslateFailed();
    document.body.appendChild(sc);
}

applyManualLanguage('es'); // textos originales en español
updateLangButton(currentLang);
if (currentLang === 'en') cargarTraductor();

langToggle.addEventListener('click', () => {
    const newLang = currentLang === 'en' ? 'es' : 'en';
    localStorage.setItem('lang', newLang);
    currentLang = newLang;
    updateLangButton(newLang);

    if (newLang === 'en') {
        if (googleReady) translateWithGoogle('en');
        else { applyManualLanguage('en'); cargarTraductor(); }   // al cargar, Google traduce el resto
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
    // El video y su API se descargan cuando el himno está por verse, no al abrir la página
    new IntersectionObserver((entradas, io) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const api = document.createElement('script');
        api.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(api);
    }, { rootMargin: '400px' }).observe(videoHimno);
}

/* ============ UNIDAD 3: LOS FONDOS INTERACTIVOS ============
   3.1.1: textura que se puede cambiar. 3.1.3: ondas que se mueven y suenan con
   la Web Audio API. 3.2.2: piso de RV y marcas de visor de RA que se inclinan
   con el mouse y reaccionan a cada clic con ondas y partículas. */
const tareaTextura = document.querySelector('.demo-textura');
if (tareaTextura) {
    /* 3.1.1: el laboratorio de texturas está al final del archivo */

    /* --- 3.1.3: ondas en movimiento y un acorde generado con la Web Audio API --- */
    // Las ondas son el fondo de TODA la página mientras estás en 3.1.3
    const lienzo = document.createElement('canvas');
    lienzo.className = 'fondo-sonido';
    lienzo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lienzo);
    const idSonido = document.querySelector('.demo-sonido').closest('.subtema').id;
    const enSonido = () => document.body.dataset.tema === 'UNIDAD3' && !document.getElementById(idSonido).hidden;
    const botonSonido = document.querySelector('.sonido-btn');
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
        document.body.classList.add('sonido-activo');
        botonSonido.setAttribute('aria-pressed', 'true');
        botonSonido.innerHTML = '&#10073;&#10073; Apagar el sonido';
    }

    function detenerSonido() {
        if (!audio) return;
        const { ctx, salida } = audio;
        salida.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
        setTimeout(() => ctx.close(), 450);
        audio = null;
        document.body.classList.remove('sonido-activo');
        botonSonido.setAttribute('aria-pressed', 'false');
        botonSonido.innerHTML = '&#9835; Activar el sonido del fondo';
    }
    botonSonido.addEventListener('click', () => (audio ? detenerSonido() : iniciarSonido()));
    // El sonido se apaga al salir de ese tema o de la unidad
    document.addEventListener('subtema', (e) => { if (e.detail !== idSonido) detenerSonido(); });
    document.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.tab !== 'UNIDAD3') detenerSonido();
    }));

    function nivelDeSonido() {
        if (!audio) return 0;
        audio.analizador.getByteFrequencyData(audio.datos);
        let suma = 0;
        for (const v of audio.datos) suma += v;
        return suma / audio.datos.length / 255;          // 0 = silencio, 1 = muy fuerte
    }

    // Cada clic en la página lanza una onda; con el sonido encendido además toca una nota
    // (escala pentatónica: de izquierda a derecha va de grave a agudo)
    const NOTAS = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const golpes = [];
    let ratonX = -9999, ratonY = -9999;
    addEventListener('pointermove', (e) => { ratonX = e.clientX; ratonY = e.clientY; }, { passive: true });
    addEventListener('pointerdown', (e) => {
        if (!enSonido() || pocoMovimientoGlobal) return;
        golpes.push({ x: e.clientX, y: e.clientY, t: 0 });
        if (golpes.length > 8) golpes.shift();
        if (!audio) return;
        const { ctx, analizador } = audio;
        const f = NOTAS[Math.min(NOTAS.length - 1, Math.floor(e.clientX / innerWidth * NOTAS.length))];
        const osc = ctx.createOscillator(), vol = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.value = f;
        vol.gain.setValueAtTime(0.0001, ctx.currentTime);
        vol.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
        vol.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
        osc.connect(vol).connect(analizador);
        osc.start(); osc.stop(ctx.currentTime + 1.5);
    }, { passive: true });

    const pincel = lienzo.getContext('2d');
    let tiempo = 0, antesOndas = performance.now();
    function dibujarOndas(ahora) {
        requestAnimationFrame(dibujarOndas);
        const dt = Math.min(0.05, (ahora - antesOndas) / 1000); antesOndas = ahora;
        const activo = enSonido();
        document.body.classList.toggle('en-sonido', activo);
        if (!activo || document.hidden) return;
        const w = innerWidth, h = innerHeight;
        if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
        pincel.clearRect(0, 0, w, h);
        const fuerza = 1 + nivelDeSonido() * 6;
        golpes.forEach((g) => { g.t += dt; });
        while (golpes.length && golpes[0].t > 4) golpes.shift();
        const colores = ['rgba(126, 232, 250, 0.42)', 'rgba(238, 192, 198, 0.34)', 'rgba(160, 140, 255, 0.34)', 'rgba(126, 250, 190, 0.28)', 'rgba(90, 160, 255, 0.3)'];
        colores.forEach((color, k) => {
            const base = h * (0.16 + k * 0.17);
            pincel.beginPath();
            for (let x = 0; x <= w + 10; x += 10) {
                let y = base
                    + Math.sin(x * (0.004 + k * 0.0015) + tiempo * (0.7 + k * 0.25)) * 34 * fuerza
                    + Math.sin(x * 0.013 - tiempo * 1.5 + k) * 12 * fuerza;
                // el mouse jala las ondas hacia él, como un imán
                const gx = Math.exp(-((x - ratonX) ** 2) / (2 * 170 * 170));
                const gy = Math.exp(-Math.abs(ratonY - base) / 260);
                y += (ratonY - y) * 0.35 * gx * gy;
                // los clics sueltan una onda que viaja a los lados
                for (const g of golpes) {
                    const d = Math.abs(x - g.x);
                    y += Math.sin(d * 0.035 - g.t * 9) * 46 * Math.exp(-g.t * 1.1) * Math.exp(-d / 420) * (d < g.t * 520 ? 1 : 0);
                }
                if (x === 0) pincel.moveTo(x, y); else pincel.lineTo(x, y);
            }
            pincel.lineTo(w, h); pincel.lineTo(0, h); pincel.closePath();
            pincel.fillStyle = color;
            pincel.fill();
        });
        // anillos donde hiciste clic
        for (const g of golpes) {
            const a = Math.max(0, 1 - g.t / 1.6);
            if (!a) continue;
            pincel.beginPath(); pincel.arc(g.x, g.y, 12 + g.t * 260, 0, Math.PI * 2);
            pincel.strokeStyle = `rgba(200, 240, 255, ${a * 0.6})`; pincel.lineWidth = 2; pincel.stroke();
        }
        if (!pocoMovimientoGlobal) tiempo += dt;
    }
    requestAnimationFrame(dibujarOndas);
}

/* ============ FONDO DE HUMO QUE SIGUE AL MOUSE ============
   Discreto y solo en el fondo de la página: el lienzo va detrás del contenido
   (junto a los perritos), así que no pasa encima del texto ni de las fotos.
   Parecido a un fluido, pero ligero: no usa WebGL ni simula el fluido.
   El lienzo mide 1/8 de la pantalla y cada «bocanada» es una mancha
   redonda (una sola imagen precalculada) que se mueve, crece y se
   desvanece. Al agrandar el lienzo con CSS, el navegador lo difumina y
   parece humo. Dibuja a 30 cuadros por segundo y se detiene si la
   pestaña no se ve o si la persona pidió «reducir movimiento». */
(() => {
    if (pocoMovimientoGlobal) return;
    const lienzo = document.createElement('canvas');
    lienzo.className = 'fondo-humo';
    lienzo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lienzo);
    const ctx = lienzo.getContext('2d');
    const ESCALA = 1 / 8, MAX = 160;
    let W = 0, H = 0;
    function medir() {
        W = lienzo.width = Math.ceil(innerWidth * ESCALA);
        H = lienzo.height = Math.ceil(innerHeight * ESCALA);
    }
    medir();
    addEventListener('resize', medir);

    // La mancha se dibuja una vez con el color del tema y luego solo se copia
    const mancha = document.createElement('canvas');
    mancha.width = mancha.height = 64;
    function pintarMancha() {
        const rgb = getComputedStyle(document.body).getPropertyValue('--tema-rgb').trim() || '138, 21, 56';   // guinda en Inicio
        const m = mancha.getContext('2d');
        const g = m.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${rgb}, 1)`);
        g.addColorStop(0.45, `rgba(${rgb}, 0.45)`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        m.clearRect(0, 0, 64, 64);
        m.fillStyle = g;
        m.fillRect(0, 0, 64, 64);
    }
    pintarMancha();
    new MutationObserver(pintarMancha).observe(document.body, { attributes: true, attributeFilter: ['data-tema', 'class'] });

    const humo = [];
    function soltar(x, y, vx, vy, fuerza = 1) {
        if (humo.length >= MAX) humo.shift();
        humo.push({ x, y, vx, vy, r: 2 + Math.random() * 1.5, t: 0, vida: 1.1 + Math.random() * 0.7, a: 0.09 * fuerza });
    }

    // Mouse o dedo: suelta humo a lo largo del camino, con la velocidad del movimiento
    let px = null, py = null;
    addEventListener('pointermove', (e) => {
        const x = e.clientX * ESCALA, y = e.clientY * ESCALA;
        if (px !== null) {
            const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
            const n = Math.min(2, Math.ceil(d / 3));
            for (let k = 1; k <= n; k++) soltar(px + dx * k / n, py + dy * k / n, dx * 1.5, dy * 1.5);
        }
        px = x; py = y;
    }, { passive: true });
    addEventListener('pointerleave', () => { px = py = null; });
    let antes = performance.now(), reloj = 0, ultimoAmbiente = 0;
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        if (document.hidden || /^UNIDAD[123]$/.test(document.body.dataset.tema) || ahora - antes < 33) return;   // 30 cuadros por segundo bastan; en las unidades manda su propio fondo
        const dt = Math.min(0.1, (ahora - antes) / 1000);
        antes = ahora; reloj += dt;
        // Tres corrientes lentas para que el fondo se mueva aunque no toques nada
        if (reloj - ultimoAmbiente > 0.22) {
            ultimoAmbiente = reloj;
            for (let k = 0; k < 3; k++) {
                const x = W * (0.5 + 0.42 * Math.sin(reloj * (0.07 + k * 0.03) + k * 2.1));
                const y = H * (0.5 + 0.4 * Math.cos(reloj * (0.05 + k * 0.025) + k));
                soltar(x, y, Math.sin(reloj + k) * 2, Math.cos(reloj * 0.8 + k) * 2, 0.45);
            }
        }
        ctx.clearRect(0, 0, W, H);
        for (let i = humo.length - 1; i >= 0; i--) {
            const h = humo[i];
            h.t += dt;
            if (h.t >= h.vida) { humo.splice(i, 1); continue; }
            // remolino suave: cada punto gira según dónde está
            h.vx += Math.sin(h.y * 0.09 + reloj * 0.7) * 6 * dt;
            h.vy += Math.cos(h.x * 0.09 - reloj * 0.6) * 6 * dt;
            h.vx *= 0.95; h.vy *= 0.95;
            h.x += h.vx * dt; h.y += h.vy * dt;
            h.r += 3.5 * dt;
            const p = h.t / h.vida;
            ctx.globalAlpha = h.a * Math.sin(Math.PI * p);           // aparece y se desvanece
            ctx.drawImage(mancha, h.x - h.r, h.y - h.r, h.r * 2, h.r * 2);
        }
        ctx.globalAlpha = 1;
    }
    requestAnimationFrame(cuadro);
})();

/* ============ FONDO DE RA Y RV EN TODA LA UNIDAD 3 ============
   Al entrar a la Unidad 3 el fondo de toda la página se vuelve un mundo
   virtual: piso de neón que avanza, cubos que giran y las marcas de un
   visor de realidad aumentada. El piso y los cubos son CSS 3D (casi no
   cuestan); el mouse inclina la escena como si movieras la cabeza y cada
   clic «ancla» un objeto con ondas y chispas en un canvas.
   Fuera de la Unidad 3 está oculto y no dibuja nada. */
(() => {
    const capaXR = document.createElement('div');
    capaXR.className = 'fondo-xr-pagina';
    capaXR.setAttribute('aria-hidden', 'true');
    capaXR.innerHTML = `
        <div class="xrp-cielo"></div>
        <div class="xrp-escena">
            <div class="xrp-piso"></div>
            <div class="xrp-cubo c1"><b></b><b></b><b></b><b></b><b></b><b></b></div>
            <div class="xrp-cubo c2"><b></b><b></b><b></b><b></b><b></b><b></b></div>
            <div class="xrp-cubo c3"><b></b><b></b><b></b><b></b><b></b><b></b></div>
        </div>
        <canvas class="xrp-clics"></canvas>
        <div class="xrp-visor"><i></i><i></i><i></i><i></i>
            <span class="xrp-dato">RA · seguimiento activo</span>
            <span class="xrp-coords">x 0.00 · y 0.00 · anclas 0</span>
        </div>`;
    document.body.appendChild(capaXR);
    const enU3 = () => document.body.dataset.tema === 'UNIDAD3';
    const coords = capaXR.querySelector('.xrp-coords');
    let anclas = 0;

    addEventListener('pointermove', (e) => {
        if (!enU3()) return;
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        capaXR.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
        capaXR.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
        capaXR.style.setProperty('--mx', `${(x * -30).toFixed(1)}px`);
        coords.textContent = `x ${x.toFixed(2)} · y ${y.toFixed(2)} · anclas ${anclas}`;
    }, { passive: true });

    const capa = capaXR.querySelector('.xrp-clics');
    const lapiz = capa.getContext('2d');
    const efectos = [];
    const COLORES = ['0, 240, 255', '255, 95, 210', '160, 140, 255'];
    addEventListener('pointerdown', (e) => {
        if (!enU3() || pocoMovimientoGlobal) return;
        const color = COLORES[anclas++ % COLORES.length];
        const x = e.clientX, y = e.clientY;
        efectos.push({ tipo: 'onda', x, y, t: 0, color }, { tipo: 'ancla', x, y, t: 0, color });
        for (let k = 0; k < 14; k++) {
            const ang = Math.random() * Math.PI * 2, v = 60 + Math.random() * 160;
            efectos.push({ tipo: 'chispa', x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: 0, color });
        }
        if (efectos.length > 300) efectos.splice(0, efectos.length - 300);
        capaXR.classList.remove('pulso'); void capaXR.offsetWidth; capaXR.classList.add('pulso');
        coords.textContent = coords.textContent.replace(/anclas \d+/, `anclas ${anclas}`);
    }, { passive: true });

    let antes = performance.now();
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
        if (!enU3() || document.hidden || document.body.classList.contains('en-sonido')) return;
        const w = innerWidth, h = innerHeight;
        if (capa.width !== w || capa.height !== h) { capa.width = w; capa.height = h; }
        lapiz.clearRect(0, 0, w, h);
        for (let i = efectos.length - 1; i >= 0; i--) {
            const f = efectos[i];
            f.t += dt;
            if (f.tipo === 'onda') {
                const p = f.t / 1.6;
                for (const extra of [0, 0.25]) {
                    const q = p - extra; if (q <= 0 || q >= 1) continue;
                    lapiz.beginPath(); lapiz.arc(f.x, f.y, 20 + q * 600, 0, Math.PI * 2);
                    lapiz.strokeStyle = `rgba(${f.color}, ${0.7 * (1 - q)})`; lapiz.lineWidth = 3; lapiz.stroke();
                }
                if (p >= 1.25) efectos.splice(i, 1);
            } else if (f.tipo === 'chispa') {
                f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 120 * dt;
                const a = 1 - f.t / 1.2;
                if (a <= 0) { efectos.splice(i, 1); continue; }
                lapiz.fillStyle = `rgba(${f.color}, ${a})`;
                lapiz.fillRect(f.x - 2, f.y - 2, 4, 4);
            } else {
                const a = 1 - f.t / 3;
                if (a <= 0) { efectos.splice(i, 1); continue; }
                const s = 16 + Math.sin(f.t * 6) * 3;
                lapiz.save(); lapiz.translate(f.x, f.y); lapiz.rotate(Math.PI / 4 + f.t);
                lapiz.strokeStyle = `rgba(${f.color}, ${a})`; lapiz.lineWidth = 2; lapiz.strokeRect(-s / 2, -s / 2, s, s);
                lapiz.restore();
            }
        }
    }
    requestAnimationFrame(cuadro);
})();

/* ============ UNIDAD 1: FONDO DE ESTUDIO DE CINE Y ANIMACIÓN ============
   Tiras de película que corren, dos carretes que giran y el visor de una
   cámara grabando (REC y código de tiempo a 24 cuadros por segundo).
   El mouse mueve la escena en capas (paralaje) y cada clic es una «toma»:
   destello de obturador y cuadros de película que salen volando. */
(() => {
    const capa = document.createElement('div');
    capa.className = 'fondo-u1';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = `
        <div class="u1-luz"></div>
        <div class="u1-carrete r1"></div><div class="u1-carrete r2"></div>
        <div class="u1-tira t1"></div><div class="u1-tira t2"></div>
        <canvas class="u1-clics"></canvas>
        <div class="u1-tercios"></div>
        <div class="u1-visor"><i></i><i></i><i></i><i></i><span class="u1-mira"></span>
            <span class="u1-rec">● REC</span>
            <span class="u1-tc">00:00:00:00</span>
            <span class="u1-datos">24 fps · 1/50 · f2.8 · toma 0</span>
        </div>
        <div class="u1-flash"></div>`;
    document.body.appendChild(capa);
    const activo = () => document.body.dataset.tema === 'UNIDAD1';
    const tc = capa.querySelector('.u1-tc'), datos = capa.querySelector('.u1-datos');
    let tomas = 0;

    addEventListener('pointermove', (e) => {
        if (!activo()) return;
        capa.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
        capa.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    }, { passive: true });

    const lienzo = capa.querySelector('.u1-clics'), ctx = lienzo.getContext('2d');
    const cuadros = [];
    addEventListener('pointerdown', (e) => {
        if (!activo() || pocoMovimientoGlobal) return;
        tomas++;
        datos.textContent = `24 fps · 1/50 · f2.8 · toma ${tomas}`;
        capa.classList.remove('toma'); void capa.offsetWidth; capa.classList.add('toma');
        for (let k = 0; k < 10; k++) {
            const ang = Math.random() * Math.PI * 2, v = 90 + Math.random() * 220;
            cuadros.push({ x: e.clientX, y: e.clientY, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 60,
                           r: Math.random() * 6, vr: (Math.random() - 0.5) * 6, t: 0, s: 16 + Math.random() * 14 });
        }
        cuadros.push({ texto: `TOMA ${tomas}`, x: e.clientX, y: e.clientY, t: 0 });
        if (cuadros.length > 200) cuadros.splice(0, cuadros.length - 200);
    }, { passive: true });

    const inicio = performance.now();
    let antes = inicio;
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
        if (!activo() || document.hidden) return;
        // código de tiempo horas:minutos:segundos:cuadros, a 24 cuadros por segundo
        const f = Math.floor((ahora - inicio) / 1000 * 24), dos = (n) => String(n).padStart(2, '0');
        tc.textContent = `${dos(Math.floor(f / 86400))}:${dos(Math.floor(f / 1440) % 60)}:${dos(Math.floor(f / 24) % 60)}:${dos(f % 24)}`;
        const w = innerWidth, h = innerHeight;
        if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
        ctx.clearRect(0, 0, w, h);
        for (let i = cuadros.length - 1; i >= 0; i--) {
            const c = cuadros[i];
            c.t += dt;
            if (c.texto) {
                const a = 1 - c.t / 1.4;
                if (a <= 0) { cuadros.splice(i, 1); continue; }
                ctx.fillStyle = `rgba(255, 196, 120, ${a})`;
                ctx.font = 'bold 15px Menlo, Consolas, monospace';
                ctx.fillText(c.texto, c.x + 14, c.y - 14 - c.t * 40);
                continue;
            }
            c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 260 * dt; c.r += c.vr * dt;
            const a = 1 - c.t / 1.6;
            if (a <= 0) { cuadros.splice(i, 1); continue; }
            ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r);
            ctx.globalAlpha = a;
            ctx.fillStyle = 'rgba(30, 14, 6, 0.85)'; ctx.fillRect(-c.s * 0.7, -c.s / 2, c.s * 1.4, c.s);
            ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2; ctx.strokeRect(-c.s * 0.5, -c.s * 0.34, c.s, c.s * 0.68);
            ctx.fillStyle = '#ffb347';
            for (let k = -2; k <= 2; k++) { ctx.fillRect(k * c.s * 0.25 - 1.5, -c.s / 2 + 1, 3, 2); ctx.fillRect(k * c.s * 0.25 - 1.5, c.s / 2 - 3, 3, 2); }
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }
    requestAnimationFrame(cuadro);
})();

/* ============ UNIDAD 2: FONDO DE REALIDAD VIRTUAL (NUBE DE PUNTOS) ============
   Un terreno hecho de puntos, como lo que «ve» el escáner de un visor de RV,
   que ondula despacio. El mouse gira la cámara (como mover la cabeza en un
   visor de 6DoF) y cada clic lanza un pulso de sonar que levanta el terreno.
   Son ~2,500 puntos dibujados en un canvas a 30 cuadros por segundo. */
(() => {
    const capa = document.createElement('div');
    capa.className = 'fondo-u2';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = `<canvas class="u2-puntos"></canvas><div class="u2-lentes"></div>
        <div class="u2-hud"><span class="u2-modo">RV · 6DoF · 90 Hz</span><span class="u2-datos">giro 0° · inclinación 0° · pulsos 0</span></div>`;
    document.body.appendChild(capa);
    const activo = () => document.body.dataset.tema === 'UNIDAD2';
    const lienzo = capa.querySelector('.u2-puntos'), ctx = lienzo.getContext('2d');
    const datos = capa.querySelector('.u2-datos');
    const COLS = 70, FILAS = 40;
    let giro = 0, incl = 0, giroMeta = 0, inclMeta = 0, pulsos = [], total = 0;
    const proy = new Float32Array(COLS * FILAS * 3);    // x, y en pantalla y profundidad de cada punto

    addEventListener('pointermove', (e) => {
        if (!activo()) return;
        giroMeta = (e.clientX / innerWidth - 0.5) * 0.7;
        inclMeta = (e.clientY / innerHeight - 0.5) * 0.25;
    }, { passive: true });
    addEventListener('pointerdown', (e) => {
        if (!activo() || pocoMovimientoGlobal) return;
        // busca el punto del terreno más cercano al clic y lanza el pulso desde ahí
        let mejor = -1, dMin = Infinity;
        for (let i = 0; i < COLS * FILAS; i++) {
            const d = (proy[i * 3] - e.clientX) ** 2 + (proy[i * 3 + 1] - e.clientY) ** 2;
            if (proy[i * 3 + 2] > 0 && d < dMin) { dMin = d; mejor = i; }
        }
        if (mejor < 0) return;
        pulsos.push({ c: mejor % COLS, f: Math.floor(mejor / COLS), t: 0 });
        if (pulsos.length > 6) pulsos.shift();
        total++;
    }, { passive: true });

    let antes = performance.now(), reloj = 0;
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        if (!activo() || document.hidden || ahora - antes < 33) return;
        const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora;
        if (!pocoMovimientoGlobal) reloj += dt;
        giro += (giroMeta - giro) * 0.08; incl += (inclMeta - incl) * 0.08;
        pulsos.forEach((p) => { p.t += dt; });
        pulsos = pulsos.filter((p) => p.t < 3);
        datos.textContent = `giro ${Math.round(giro * 57.3)}° · inclinación ${Math.round(incl * 57.3)}° · pulsos ${total}`;

        const w = innerWidth, h = innerHeight;
        if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
        ctx.clearRect(0, 0, w, h);
        const foco = Math.max(w, h) * 0.75, cx = w / 2, cy = h * 0.5;
        const cg = Math.cos(giro), sg = Math.sin(giro), ci = Math.cos(0.12 + incl), si = Math.sin(0.12 + incl);
        for (let f = 0; f < FILAS; f++) {
            ctx.beginPath();
            for (let c = 0; c < COLS; c++) {
                const z = 3 * Math.pow(1.06, f), x = (c / (COLS - 1) - 0.5) * (z * 1.7 + 4);   // filas más juntas cerca y cada fila cubre el ancho
                let y = (Math.sin(x * 0.45 + reloj * 0.8) * 0.35 + Math.cos(z * 0.35 - reloj * 0.6) * 0.45 + Math.sin(x * 0.22 + 1) * Math.sin(z * 0.25 + reloj * 0.15) * 1.1) * 0.35;
                let brillo = 0;
                for (const p of pulsos) {
                    const d = Math.hypot(c - p.c, (f - p.f) * 1.4), frente = p.t * 14;
                    const cerca = Math.exp(-((d - frente) ** 2) / 6) * (1 - p.t / 3);
                    y += cerca * 0.9; brillo = Math.max(brillo, cerca);
                }
                // giro (eje vertical) y luego inclinación (eje horizontal) de la «cabeza»
                const xr = x * cg - z * sg, zr = x * sg + z * cg;
                const yc = y - 1.7, yr = yc * ci + zr * si, zr2 = -yc * si + zr * ci;   // cámara a 1.7 de altura, mirando un poco hacia abajo
                const i = (f * COLS + c) * 3;
                if (zr2 <= 0.5) { proy[i + 2] = 0; continue; }
                const px = cx + (xr / zr2) * foco, py = cy - (yr / zr2) * foco;
                proy[i] = px; proy[i + 1] = py; proy[i + 2] = zr2;
                const a = 0.35 + 0.65 * Math.min(1, 5 / zr2);
                ctx.fillStyle = brillo > 0.05 ? `rgba(255, 255, 255, ${Math.min(1, a + brillo)})` : `rgba(34, 199, 214, ${a})`;
                const r = Math.min(3, Math.max(1.2, 8 / zr2)) + brillo * 2.5;
                ctx.fillRect(px - r / 2, py - r / 2, r, r);
                if (c === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = `rgba(34, 199, 214, ${0.32 * (1 - f / FILAS) + 0.06})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
    requestAnimationFrame(cuadro);
})();

/* ============ CARRUSEL GRANDE DEL INICIO: UNA DIAPOSITIVA POR UNIDAD ============
   Cada diapositiva ocupa todo el ancho, con foto, color y temas de su unidad.
   Avanza sola cada 7 segundos (se detiene con el mouse encima), tiene flechas,
   puntos, deslizamiento con el dedo y flechas del teclado. «Entrar» abre la
   unidad con la misma cortina de los otros carruseles. */
(() => {
    const caja = document.querySelector('.inicio-carrusel');
    if (!caja) return;
    const UNIDADES = [
        { id: 'UNIDAD1', n: 1, rgb: '224, 96, 27', img: 'images/temas/u13_muybridge.webp', nombre: '¿Qué es la multimedia?',
          texto: 'Los medios que forman la multimedia, cómo se produce un proyecto, la cámara, la imagen y el audio, y la animación hasta llegar a la realidad virtual.' },
        { id: 'UNIDAD2', n: 2, rgb: '10, 143, 156', img: 'images/temas/u22_quest.webp', nombre: 'Realidad aumentada',
          texto: 'De dónde viene la realidad virtual, los entornos y motores para crearla, los lenguajes de desarrollo y las tecnologías emergentes, con el perrito 3D.' },
        { id: 'UNIDAD3', n: 3, rgb: '46, 139, 79', img: 'images/temas/t3_hololens.webp', nombre: 'Multimedia en la informática',
          texto: 'Interfaces, web, videojuegos, streaming, IA, RA y RV, accesibilidad y derechos de autor; con el pasillo virtual y el filtro del burro.' },
    ];
    const diapo = (u) => {
        const subs = [...document.querySelectorAll(`#${u.id} .subtema`)];
        const chips = subs.map((st) => `<button type="button" class="ini-chip" data-ir="${st.id}"><b>${st.dataset.num}</b> ${st.dataset.corto}</button>`).join('');
        return `<article class="ini-diapo" style="--c:${u.rgb}" role="group" aria-roledescription="diapositiva" aria-label="Unidad ${u.n} de 3">
            <span class="ini-foto" style="background-image:url('${u.img}')" aria-hidden="true"></span>
            <b class="ini-num" aria-hidden="true">${u.n}</b>
            <div class="ini-texto">
                <p class="ini-etiqueta"><span class="ini-cod">0${u.n} // UNIDAD</span> ${subs.length} temas</p>
                <h3>${u.nombre}</h3>
                <p>${u.texto}</p>
                <div class="ini-chips">${chips}</div>
                <button type="button" class="ini-entrar" data-unidad="${u.id}">Entrar a la Unidad ${u.n} &#8594;</button>
            </div>
        </article>`;
    };
    caja.innerHTML = `<div class="ini-ventana"><div class="ini-pista">${UNIDADES.map(diapo).join('')}</div></div>
        <button type="button" class="ini-flecha ini-prev" aria-label="Unidad anterior">&#8249;</button>
        <button type="button" class="ini-flecha ini-next" aria-label="Unidad siguiente">&#8250;</button>
        <div class="ini-puntos">${UNIDADES.map((u, k) => `<button type="button" aria-label="Ver la Unidad ${u.n}" style="--c:${u.rgb}"></button>`).join('')}</div>
        <div class="ini-barra"><span></span></div>`;
    const pista = caja.querySelector('.ini-pista');
    const diapos = [...caja.querySelectorAll('.ini-diapo')];
    const puntos = [...caja.querySelectorAll('.ini-puntos button')];
    const barra = caja.querySelector('.ini-barra span');
    let actual = 0, encima = false, inicio = performance.now();
    const DURA = 7000;
    function ir(k) {
        actual = (k + diapos.length) % diapos.length;
        pista.style.transform = `translateX(${-actual * 100}%)`;
        diapos.forEach((d, i) => { d.classList.toggle('activa', i === actual); d.inert = i !== actual; });
        puntos.forEach((p, i) => p.setAttribute('aria-current', i === actual));
        caja.style.setProperty('--c', UNIDADES[actual].rgb);
        inicio = performance.now();
    }
    ir(0);
    caja.querySelector('.ini-prev').addEventListener('click', () => ir(actual - 1));
    caja.querySelector('.ini-next').addEventListener('click', () => ir(actual + 1));
    puntos.forEach((p, i) => p.addEventListener('click', () => ir(i)));
    caja.addEventListener('mouseenter', () => { encima = true; });
    caja.addEventListener('mouseleave', () => { encima = false; inicio = performance.now() - parseFloat(barra.dataset.p || 0) * DURA; });
    caja.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') ir(actual - 1); if (e.key === 'ArrowRight') ir(actual + 1); });
    let toqueX = null;
    caja.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
    caja.addEventListener('touchend', (e) => {
        if (toqueX === null) return;
        const d = e.changedTouches[0].clientX - toqueX; toqueX = null;
        if (Math.abs(d) > 45) ir(actual + (d < 0 ? 1 : -1));
    });
    function avanzar(ahora) {
        requestAnimationFrame(avanzar);
        if (!caja.offsetParent || pocoMovimientoGlobal) return;
        if (encima) { inicio = ahora - parseFloat(barra.dataset.p || 0) * DURA; return; }
        const p = Math.min(1, (ahora - inicio) / DURA);
        barra.dataset.p = p; barra.style.transform = `scaleX(${p})`;
        if (p >= 1) ir(actual + 1);
    }
    requestAnimationFrame(avanzar);

    caja.querySelectorAll('.ini-entrar').forEach((b) => b.addEventListener('click', () => {
        const u = UNIDADES.find((x) => x.id === b.dataset.unidad);
        entrarCon(b.closest('.ini-diapo'), `Unidad ${u.n} · ${u.nombre}`, () => { abrirUnidad(u.id); irArriba(); }, u.rgb);
    }));
    caja.querySelectorAll('.ini-chip').forEach((b) => b.addEventListener('click', () => {
        const st = document.getElementById(b.dataset.ir);
        const u = UNIDADES.find((x) => x.id === st.closest('.tab-panel').id);
        entrarCon(b, `${st.dataset.num} · ${st.dataset.corto}`, () => irAElemento(st.id), u.rgb);
    }));
})();

/* Vidrio de las unidades: el patrón brilla más alrededor del mouse */
(() => {
    let pendiente = null;
    addEventListener('pointermove', (e) => {
        if (pendiente) return;
        pendiente = requestAnimationFrame(() => {
            pendiente = null;
            const panel = document.querySelector(':is(#UNIDAD1, #UNIDAD2, #UNIDAD3).tab-panel.active');
            if (!panel) return;
            const r = panel.getBoundingClientRect();
            panel.style.setProperty('--px', `${Math.round(e.clientX - r.left)}px`);
            panel.style.setProperty('--py', `${Math.round(e.clientY - r.top)}px`);
        });
    }, { passive: true });
})();

/* ============ 3.1.1: LABORATORIO DE TEXTURAS (WebGL) ============
   Cinco materiales hechos 100 % con fórmulas en un shader: pelaje, metal
   cepillado con remaches, concreto con piedras y grietas, madera en tablones
   y mezclilla. No carga ninguna imagen (el código pesa unos KB).
   - El puntero es una lámpara: el relieve se ilumina en tiempo real.
   - En el pelaje, arrastrar «peina» el pelo: un campo de desplazamiento de
     48 × 32 celdas se guarda en una textura pequeña y deforma los pelos.
   - Las vistas Color / Relieve / Normales muestran las capas con que se
     arma una textura en videojuegos y 3D.
   Solo dibuja mientras el cuadro está en pantalla. */
(() => {
    const caja = document.querySelector('.lab-textura');
    if (!caja) return;
    const lienzo = caja.querySelector('.lab-lienzo');
    const gl = lienzo.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) {
        caja.querySelector('.lab-sin-webgl').hidden = false;
        lienzo.hidden = true;
        return;
    }
    const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
    const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uLuz; uniform int uMat; uniform int uVista;
uniform float uEsc; uniform float uRelieve; uniform float uBrillo; uniform vec3 uTono; uniform sampler2D uPeine;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ruido(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
vec3 voronoi(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 8., d2 = 8., id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)); vec2 o = vec2(hash(i + g), hash(i + g + 19.19)); vec2 r = g + o - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = hash(i + g + 7.7); } else if (d < d2) { d2 = d; } }
  return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), id); }
vec2 peine(vec2 frag){ vec4 t = texture2D(uPeine, frag / uRes); return (t.xy - .5) * 4.; }

/* ---------- alturas de cada material ---------- */
float hPelo(vec2 p, vec2 frag){
  vec2 q = p + peine(frag);
  q.x += sin(q.y * 1.7 + uTime * 1.3) * .035 + fbm(q * 1.3) * .18;
  float s1 = ruido(vec2(q.x * 75., q.y * 2.6));
  float s2 = ruido(vec2(q.x * 150. + 5., q.y * 4.5));
  return pow(s1 * .6 + s2 * .4, 1.6); }
float hMetal(vec2 p){
  float cep = ruido(vec2(p.x * 2.5, p.y * 230.)) * .6 + ruido(vec2(p.x * 1.2, p.y * 70.)) * .4;
  float ray = 0.;
  for (int k = 0; k < 3; k++) { float an = float(k) * 1.3 + .4; vec2 r = mat2(cos(an), -sin(an), sin(an), cos(an)) * p;
    ray += smoothstep(.975, 1., ruido(vec2(r.x * .7 + float(k) * 9., r.y * 55.))); }
  vec2 m = mod(p, 2.); vec2 e = min(m, 2. - m);
  float remache = smoothstep(.13, 0., length(e - .24));
  float junta = smoothstep(.035, 0., min(e.x, e.y));
  return cep * .18 - ray * .35 + sqrt(remache) * 1.3 - junta * .8; }
float hConcreto(vec2 p){
  vec3 v = voronoi(p * 2.4);
  float piedra = step(.55, v.z) * smoothstep(.0, .3, v.y) * (.3 + .4 * v.z);
  vec3 pv = voronoi(p * 7.); float poros = smoothstep(.26, .1, pv.x) * step(.7, pv.z);
  vec3 g = voronoi(p * .45 + fbm(p * .9) * .7);
  float grieta = smoothstep(.035, 0., g.y);
  return fbm(p * 3.) * .35 + fbm(p * 12.) * .2 + piedra * .4 + ruido(p * 70.) * .14 - poros * .4 - grieta * .9; }
float hMadera(vec2 p){
  float tabla = floor(p.y / 1.15); float fy = fract(p.y / 1.15);
  float off = hash(vec2(tabla, 3.)) * 40.;
  float n = fbm(vec2((p.x + off) * .35, p.y * 2.6)) * 1.3;
  float anillo = fract((p.y * .5 + n + .12 * sin((p.x + off) * .25)) * 5.);
  float veta = smoothstep(0., .5, anillo) * smoothstep(1., .55, anillo);
  float poro = ruido(vec2((p.x + off) * 1.5, p.y * 90.)) * .15;
  float juntaY = smoothstep(.03, 0., min(fy, 1. - fy));
  float fx = fract((p.x + off) / 6.); float juntaX = smoothstep(.006, 0., min(fx, 1. - fx));
  return veta * .35 + poro - max(juntaY, juntaX) * .9; }
float hTela(vec2 p){
  vec2 q = p * 13.; vec2 c = floor(q); vec2 f = fract(q);
  bool urdimbre = mod(c.x + c.y, 4.) < 2.;            // sarga, como la mezclilla
  float a = sin(f.x * 3.14159), b = sin(f.y * 3.14159);
  float h = urdimbre ? a * .85 + b * .15 : b * .85 + a * .15;
  return h + ruido(p * 110.) * .18; }
float altura(vec2 p, vec2 frag){
  if (uMat == 0) return hPelo(p, frag);
  if (uMat == 1) return hMetal(p);
  if (uMat == 2) return hConcreto(p);
  if (uMat == 3) return hMadera(p);
  return hTela(p); }

/* ---------- color de cada material ---------- */
vec3 colorBase(vec2 p, vec2 frag, float h){
  if (uMat == 0) { float manchas = fbm(p * .7 + 4.); return uTono * mix(.22, 1.05, h) * (.75 + .5 * manchas); }
  if (uMat == 1) { return mix(vec3(.62, .64, .68), uTono, .35) * (.85 + .15 * ruido(vec2(p.x * 2., p.y * 40.))); }
  if (uMat == 2) { vec3 v = voronoi(p * 2.4); vec3 c = uTono * (.8 + .35 * fbm(p * 2.));
    if (v.z > .55 && v.y > .02) c = mix(c, vec3(.55 + .2 * v.z, .5 + .1 * v.z, .45), .45);
    vec3 pv = voronoi(p * 7.); c *= 1. - smoothstep(.26, .1, pv.x) * step(.7, pv.z) * .5;
    vec3 g = voronoi(p * .45 + fbm(p * .9) * .7); c *= 1. - smoothstep(.035, 0., g.y) * .8; return c; }
  if (uMat == 3) { float tabla = floor(p.y / 1.15); vec3 c = uTono * (.8 + .4 * hash(vec2(tabla, 1.)));
    return mix(c * 1.15, c * .55, smoothstep(.05, .5, h)); }
  vec2 c = floor(p * 13.); bool urd = mod(c.x + c.y, 4.) < 2.;
  return (urd ? uTono : mix(uTono, vec3(.92), .55)) * (.75 + .35 * h); }

void main(){
  vec2 frag = gl_FragCoord.xy;
  float px = 4. * uEsc / uRes.y;                       // tamaño de un píxel en unidades de textura
  vec2 p = frag * px + vec2(3.1, 7.3);
  float h0 = altura(p, frag);
  float hx = altura(p + vec2(px, 0.), frag + vec2(1., 0.));
  float hy = altura(p + vec2(0., px), frag + vec2(0., 1.));
  float K = uRelieve * 5.;
  vec3 N = normalize(vec3(-(hx - h0) * K, -(hy - h0) * K, 1.));
  vec3 alb = colorBase(p, frag, h0);
  if (uVista == 1) { gl_FragColor = vec4(alb, 1.); return; }
  if (uVista == 2) { gl_FragColor = vec4(vec3(clamp(h0 * .8 + .15, 0., 1.)), 1.); return; }
  if (uVista == 3) { gl_FragColor = vec4(N * .5 + .5, 1.); return; }
  vec3 luz = vec3(uLuz, uRes.y * .38);
  vec3 Ld = luz - vec3(frag, 0.); float dist = length(Ld); vec3 L = Ld / dist;
  float aten = 1. / (1. + pow(dist / (uRes.y * 1.1), 2.));
  vec3 V = vec3(0., 0., 1.); vec3 H = normalize(L + V);
  float dif = max(dot(N, L), 0.);
  vec2 g = vec2(hx - h0, hy - h0);
  vec3 T = normalize(vec3(-g.y, g.x, 0.) + 1e-5);        // los pelos y las líneas del cepillado van de lado a lado del relieve
  float aniso = pow(sqrt(max(0., 1. - pow(dot(T, H), 2.))), 1.);
  vec3 col;
  if (uMat == 0) {
    float s1 = pow(aniso, 90.), s2 = pow(aniso, 18.);
    col = alb * (.18 + dif * 1.05) * aten + (vec3(1.) * s1 * .5 + uTono * s2 * .35) * uBrillo * aten * h0;
  } else if (uMat == 1) {
    vec3 Tm = vec3(1., 0., 0.);
    float sA = pow(sqrt(max(0., 1. - pow(dot(Tm, H), 2.))), 140.);
    float sB = pow(max(dot(N, H), 0.), 160.);
    float amb = .25 + .25 * N.y;
    col = alb * (amb * .9 + .25 + dif * .6) * aten + vec3(1.) * (sA * .8 + sB * 1.3) * uBrillo * aten;
  } else if (uMat == 2) {
    col = alb * (.22 + dif * 1.05) * aten + vec3(pow(max(dot(N, H), 0.), 24.)) * .08 * uBrillo * aten;
  } else if (uMat == 3) {
    col = alb * (.2 + dif * 1.) * aten + vec3(1., .9, .8) * pow(max(dot(N, H), 0.), 60.) * .35 * uBrillo * aten;
  } else {
    col = alb * (.2 + dif * 1.05) * aten + vec3(pow(max(dot(N, H), 0.), 12.)) * .06 * uBrillo * aten;
  }
  float d2 = length(frag - uLuz);
  col += vec3(1., .95, .8) * exp(-d2 * d2 / 90.) * .9;    // la lámpara
  gl_FragColor = vec4(col, 1.); }`;
    function compilar(tipo, codigo) {
        const sh = gl.createShader(tipo); gl.shaderSource(sh, codigo); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(sh));
        return sh;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        caja.querySelector('.lab-sin-webgl').hidden = false; lienzo.hidden = true; return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ['uRes', 'uTime', 'uLuz', 'uMat', 'uVista', 'uEsc', 'uRelieve', 'uBrillo', 'uTono', 'uPeine'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

    // Campo de «peinado»: desplazamiento (x, y) por celda, de -0.5 a 0.5 unidades guardado en 0..255
    const PW = 48, PH = 32;
    const campo = new Float32Array(PW * PH * 2);
    const bytes = new Uint8Array(PW * PH * 4);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    function subirCampo() {
        for (let i = 0; i < PW * PH; i++) {
            bytes[i * 4] = Math.round((campo[i * 2] / 4 + 0.5) * 255);
            bytes[i * 4 + 1] = Math.round((campo[i * 2 + 1] / 4 + 0.5) * 255);
            bytes[i * 4 + 2] = 128; bytes[i * 4 + 3] = 255;
        }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PW, PH, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    }
    subirCampo();

    const MATERIALES = [
        { nombre: 'Pelaje', tono: '#c98b4f', pista: 'Mueve el mouse: es la luz · Arrastra para peinar el pelo' },
        { nombre: 'Metal cepillado', tono: '#9aa4b2', pista: 'Mueve la luz y mira cómo corre el brillo sobre las líneas del cepillado' },
        { nombre: 'Concreto', tono: '#9b9892', pista: 'Pon la luz de lado (cerca de un borde): así se notan los poros y las grietas' },
        { nombre: 'Madera', tono: '#a0662f', pista: 'Sube el «Tamaño» para ver los tablones; la veta brilla un poco con barniz' },
        { nombre: 'Mezclilla', tono: '#2f5d9e', pista: 'Baja el «Tamaño» para ver el tejido en diagonal (sarga) de los hilos' },
    ];
    const VISTAS = [
        'Resultado: el color, el relieve y la luz juntos, como se ve en un juego o en una app.',
        'Color (albedo): solo el color de la superficie, sin luz ni sombras. Es la «foto» plana del material.',
        'Relieve (mapa de alturas): blanco es alto y negro es bajo. Con esto se calculan las sombras pequeñas.',
        'Normales: hacia dónde «mira» cada punto de la superficie, guardado como color (rojo = x, verde = y, azul = z). Los juegos usan estos mapas para fingir relieve sin agregar polígonos.',
    ];
    const est = { mat: 0, vista: 0, esc: 1, relieve: 1, brillo: 1, tono: [0.79, 0.55, 0.31], auto: false };
    const nombre = caja.querySelector('.lab-nombre'), pista = caja.querySelector('.lab-pista'), explica = caja.querySelector('.lab-explica');
    const inTono = caja.querySelector('.lab-tono');
    const aRGB = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
    function ponerMaterial(k) {
        est.mat = k;
        nombre.textContent = MATERIALES[k].nombre;
        pista.textContent = MATERIALES[k].pista;
        inTono.value = MATERIALES[k].tono; est.tono = aRGB(inTono.value);
        caja.querySelectorAll('[data-mat]').forEach((b) => b.classList.toggle('activo', Number(b.dataset.mat) === k));
        caja.querySelector('.lab-peinar').hidden = k !== 0;
        caja.dataset.mat = k;
    }
    function ponerVista(k) {
        est.vista = k;
        explica.textContent = VISTAS[k];
        caja.querySelectorAll('[data-vista]').forEach((b) => b.classList.toggle('activo', Number(b.dataset.vista) === k));
    }
    caja.querySelectorAll('[data-mat]').forEach((b) => b.addEventListener('click', () => ponerMaterial(Number(b.dataset.mat))));
    caja.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => ponerVista(Number(b.dataset.vista))));
    caja.querySelector('.lab-escala').addEventListener('input', (e) => { est.esc = Number(e.target.value); });
    caja.querySelector('.lab-relieve').addEventListener('input', (e) => { est.relieve = Number(e.target.value); });
    caja.querySelector('.lab-brillo').addEventListener('input', (e) => { est.brillo = Number(e.target.value); });
    inTono.addEventListener('input', () => { est.tono = aRGB(inTono.value); });
    const botonAuto = caja.querySelector('.lab-auto');
    botonAuto.addEventListener('click', () => { est.auto = !est.auto; botonAuto.setAttribute('aria-pressed', est.auto); });
    caja.querySelector('.lab-peinar').addEventListener('click', () => { campo.fill(0); subirCampo(); });
    ponerMaterial(0); ponerVista(0);

    // La luz sigue al puntero; arrastrar sobre el pelaje lo peina
    let luz = null, ultimoMov = 0, arrastrando = false, prev = null;
    function aLienzo(e) {
        const r = lienzo.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r };
    }
    lienzo.addEventListener('pointermove', (e) => {
        const c = aLienzo(e);
        luz = c; ultimoMov = performance.now();
        if (arrastrando && est.mat === 0 && prev) {
            // cuánto se movió, en unidades de textura (4 * escala unidades = alto del cuadro)
            const k = 4 * est.esc;
            const dx = (c.x - prev.x) * k * (c.r.width / c.r.height), dy = -(c.y - prev.y) * k;
            const cx = c.x * PW, cy = (1 - c.y) * PH, R = 4.5;
            for (let j = Math.max(0, Math.floor(cy - R * 2)); j < Math.min(PH, cy + R * 2); j++) {
                for (let i = Math.max(0, Math.floor(cx - R * 2)); i < Math.min(PW, cx + R * 2); i++) {
                    const w = Math.exp(-((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2) / (R * R));
                    const n = (j * PW + i) * 2;
                    // el pelo se «arrastra» en sentido contrario para que se doble hacia donde peinas
                    campo[n] = Math.max(-1.9, Math.min(1.9, campo[n] - dx * w * 0.9));
                    campo[n + 1] = Math.max(-1.9, Math.min(1.9, campo[n + 1] - dy * w * 0.9));
                }
            }
            subirCampo();
        }
        prev = c;
    });
    lienzo.addEventListener('pointerdown', (e) => { arrastrando = true; prev = aLienzo(e); lienzo.setPointerCapture(e.pointerId); });
    const soltar = () => { arrastrando = false; prev = null; };
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);
    lienzo.addEventListener('pointerleave', () => { if (!arrastrando) ultimoMov = 0; });

    let visible = false;
    new IntersectionObserver((ents) => { visible = ents[0].isIntersecting; }).observe(lienzo);
    const t0 = performance.now();
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        if (!visible || document.hidden) return;
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
        if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
        gl.viewport(0, 0, w, h);
        const t = (ahora - t0) / 1000;
        let lx, ly;
        if (!est.auto && luz && ahora - ultimoMov < 2500) { lx = luz.x * w; ly = (1 - luz.y) * h; }
        else { lx = w * (0.5 + 0.38 * Math.cos(t * 0.6)); ly = h * (0.5 + 0.32 * Math.sin(t * 0.9)); }
        gl.uniform2f(U.uRes, w, h);
        gl.uniform1f(U.uTime, pocoMovimientoGlobal ? 0 : t);
        gl.uniform2f(U.uLuz, lx, ly);
        gl.uniform1i(U.uMat, est.mat);
        gl.uniform1i(U.uVista, est.vista);
        gl.uniform1f(U.uEsc, est.esc);
        gl.uniform1f(U.uRelieve, est.relieve);
        gl.uniform1f(U.uBrillo, est.brillo);
        gl.uniform3f(U.uTono, ...est.tono);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uPeine, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(cuadro);
})();
