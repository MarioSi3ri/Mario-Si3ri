"use strict";

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initQuickMenu();
    initCarousel();
    initScrollEffects();
    initAssistant();
});

/**
 * Lee y guarda preferencias de tema de forma segura.
 */
function getStoredTheme() {
    try {
        return localStorage.getItem("theme");
    } catch {
        return null;
    }
}

function saveTheme(theme) {
    try {
        localStorage.setItem("theme", theme);
    } catch {
        // Ignora errores de almacenamiento en modos privados estrictos.
    }
}

/**
 * Inicializa y gestiona el tema claro/oscuro junto con los assets adaptativos.
 */
function initTheme() {
    const toggleButton = document.getElementById("toggleTheme");
    const themeIcon = toggleButton?.querySelector(".material-symbols-outlined");
    const githubImg = document.querySelector(".github");
    const swImg = document.querySelector(".imgSW");
    const formImg = document.querySelector(".imgForm");
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    if (!toggleButton || !themeIcon) {
        return;
    }

    const applyTheme = (isDark) => {
        document.body.classList.toggle("dark-mode", isDark);
        themeIcon.textContent = isDark ? "brightness_7" : "nights_stay";
        toggleButton.setAttribute("aria-pressed", String(isDark));
        toggleButton.setAttribute("title", isDark ? "Cambiar a tema claro" : "Cambiar a tema oscuro");

        if (githubImg) {
            githubImg.src = isDark
                ? "public/assets/GitHub_Logo_White.png"
                : "public/assets/GitHub_Logo.png";
        }
        if (swImg) {
            swImg.src = isDark
                ? "public/assets/sw-game.png"
                : "public/assets/sw-game_a.png";
        }
        if (formImg) {
            formImg.src = isDark
                ? "public/assets/form-black.png"
                : "public/assets/form.png";
        }
    };

    const saved = getStoredTheme();
    applyTheme(saved ? saved === "dark" : mediaQuery.matches);

    toggleButton.addEventListener("click", () => {
        const nextIsDark = !document.body.classList.contains("dark-mode");
        applyTheme(nextIsDark);
        saveTheme(nextIsDark ? "dark" : "light");
    });

    mediaQuery.addEventListener("change", (event) => {
        if (!getStoredTheme()) {
            applyTheme(event.matches);
        }
    });
}

/**
 * Controla el menú desplegable rápido con accesibilidad de teclado y clic externo.
 */
function initQuickMenu() {
    const menuButton = document.getElementById("menuIcon");
    const menuSheet = document.getElementById("menuAction");

    if (!menuButton || !menuSheet) {
        return;
    }

    const setMenuOpen = (isOpen) => {
        menuSheet.classList.toggle("open", isOpen);
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuSheet.setAttribute("aria-hidden", String(!isOpen));
    };

    menuButton.addEventListener("click", (event) => {
        event.stopPropagation();
        setMenuOpen(!menuSheet.classList.contains("open"));
    });

    menuSheet.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
        if (!menuSheet.contains(event.target) && !menuButton.contains(event.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menuSheet.classList.contains("open")) {
            setMenuOpen(false);
            menuButton.focus();
        }
    });
}

/**
 * Carrusel de certificados con navegación por botones, puntos indicadores y teclado.
 */
function initCarousel() {
    const track = document.getElementById("carouselTrack");
    const prevBtn = document.getElementById("carouselPrev");
    const nextBtn = document.getElementById("carouselNext");
    const dotsContainer = document.getElementById("carouselDots");

    if (!track || !prevBtn || !nextBtn || !dotsContainer) {
        return;
    }

    const items = Array.from(track.querySelectorAll(".certificados-section-a"));
    if (items.length === 0) {
        return;
    }

    const dots = items.map((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", `Ir al certificado ${index + 1}`);
        dot.addEventListener("click", () => scrollToIndex(index));
        dotsContainer.appendChild(dot);
        return dot;
    });

    const getClosestIndex = () => {
        const trackCenter = track.scrollLeft + track.clientWidth / 2;
        let closestIndex = 0;
        let minDistance = Infinity;

        items.forEach((item, index) => {
            const itemCenter = item.offsetLeft + item.offsetWidth / 2;
            const distance = Math.abs(trackCenter - itemCenter);
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = index;
            }
        });

        return closestIndex;
    };

    const updateActiveDot = (activeIndex) => {
        dots.forEach((dot, index) => {
            const isActive = index === activeIndex;
            dot.classList.toggle("active", isActive);
            dot.setAttribute("aria-current", isActive ? "true" : "false");
        });
    };

    const scrollToIndex = (index) => {
        const clamped = Math.max(0, Math.min(items.length - 1, index));
        const target = items[clamped];
        const scrollLeft = target.offsetLeft - track.clientWidth / 2 + target.offsetWidth / 2;
        track.scrollTo({ left: scrollLeft, behavior: "smooth" });
        updateActiveDot(clamped);
    };

    prevBtn.addEventListener("click", () => scrollToIndex(getClosestIndex() - 1));
    nextBtn.addEventListener("click", () => scrollToIndex(getClosestIndex() + 1));

    track.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            scrollToIndex(getClosestIndex() - 1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            scrollToIndex(getClosestIndex() + 1);
        }
    });

    let scrollTicking = false;
    track.addEventListener("scroll", () => {
        if (scrollTicking) {
            return;
        }
        scrollTicking = true;
        window.requestAnimationFrame(() => {
            updateActiveDot(getClosestIndex());
            scrollTicking = false;
        });
    }, { passive: true });

    updateActiveDot(0);
}

/**
 * Resalta la sección activa en la barra de navegación y revela tarjetas suavemente.
 */
function initScrollEffects() {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const menuLinks = Array.from(document.querySelectorAll(".opciones-menu"));

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
        );

        document.querySelectorAll(".glass-card").forEach((card, index) => {
            if (index > 0) {
                card.classList.add("reveal");
                revealObserver.observe(card);
            }
        });
    }

    const updateActiveNav = () => {
        const scrollPos = window.scrollY + 140;
        let currentId = "";

        sections.forEach((section) => {
            if (scrollPos >= section.offsetTop) {
                currentId = section.id;
            }
        });

        menuLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${currentId}`;
            link.classList.toggle("active", isActive);
        });
    };

    let navTicking = false;
    window.addEventListener("scroll", () => {
        if (navTicking) {
            return;
        }
        navTicking = true;
        window.requestAnimationFrame(() => {
            updateActiveNav();
            navTicking = false;
        });
    }, { passive: true });

    updateActiveNav();
}

/**
 * Normaliza texto para comparar preguntas sin acentos ni signos de puntuación.
 */
function normalizeQuery(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Base de conocimiento local exclusiva sobre Mario Sierra Neri y su portafolio.
 */
function getPortfolioKnowledgeBase() {
    return [
        {
            id: "saludo",
            keywords: ["hola", "buenas", "buenos dias", "buenas tardes", "buenas noches", "hey", "hello", "hi", "que tal"],
            text: "¡Hola! Soy el asistente del portafolio de Mario Sierra Neri. Puedo contarte sobre su perfil en Ingeniería en Sistemas Computacionales, sus tecnologías, sus 8 proyectos, sus certificados verificables, cómo contactarlo o cómo funciona esta página.",
            links: [
                { label: "Sobre Mario", href: "#acerca" },
                { label: "Ver Proyectos", href: "#proyectos" }
            ]
        },
        {
            id: "perfil",
            keywords: ["quien es", "quien eres", "mario", "sierra", "neri", "sobre ti", "sobre el", "sobre mario", "acerca", "perfil", "carrera", "ingenieria", "sistemas", "biografia", "estudio"],
            text: "Mario Sierra Neri (MarioSi3ri) es profesional en Ingeniería en Sistemas Computacionales con experiencia en desarrollo Backend y Frontend. Disfruta del aprendizaje continuo y de crear software que resuelva problemas reales usando Java, desarrollo web, bases de datos y nube.",
            links: [
                { label: "Ir a Acerca de mí", href: "#acerca" },
                { label: "Descargar CV", href: "public/documents/cv/CV_Mario_Sierra_Neri_EN.pdf", external: true }
            ]
        },
        {
            id: "tecnologias",
            keywords: ["tecnologia", "tecnologias", "stack", "lenguaje", "lenguajes", "habilidad", "habilidades", "skill", "skills", "herramienta", "herramientas", "programa", "sabe", "domina"],
            text: "Su stack principal incluye Java, Java Swing, Spring Boot y Spring Framework en Backend; HTML, CSS, JavaScript y PHP en Web; Python para scripts; bases de datos MySQL y PostgreSQL; además de formación en Google Cloud Platform (GCP), Microsoft Azure, Ciberseguridad, Soporte IT y Análisis de Datos.",
            links: [
                { label: "Ver Stack", href: "#acerca" },
                { label: "Ver Proyectos", href: "#proyectos" }
            ]
        },
        {
            id: "java",
            keywords: ["java", "spring", "spring boot", "swing", "gson", "poo", "backend"],
            text: "Java es uno de los pilares de Mario: cuenta con el diplomado FullStack Developer Java y Oracle One Next Education. Tiene proyectos como Gestión de Productos (Java + Spring + MySQL), Librería con ONE/Alura (Java + PostgreSQL), Conversor de Monedas (Java + Gson), Carrera de Hilos y Calculadora (Java Swing) y Sistema Bancario (POO).",
            links: [
                { label: "Ver proyectos", href: "#proyectos" },
                { label: "GitHub", href: "https://github.com/MarioSi3ri?tab=repositories", external: true }
            ]
        },
        {
            id: "web",
            keywords: ["web", "frontend", "html", "css", "javascript", "js", "php", "python"],
            text: "En desarrollo web trabaja con HTML, CSS, JavaScript y PHP (además de scripts con Python). Destacan su juego 'Número secreto con Star Wars' (HTML/CSS/JS) y 'Formulario con inicio de sesión' (HTML/CSS/JS/PHP/MySQL), además de este portafolio.",
            links: [
                { label: "Ver proyectos web", href: "#proyectos" }
            ]
        },
        {
            id: "bases_datos",
            keywords: ["base de datos", "bases de datos", "sql", "mysql", "postgresql", "postgres"],
            text: "Mario maneja bases de datos relacionales con MySQL y PostgreSQL, aplicadas en proyectos como Gestión de Productos (MySQL), Formulario con inicio de sesión (MySQL) y Librería con ONE/Alura (PostgreSQL).",
            links: [
                { label: "Ver proyectos", href: "#proyectos" }
            ]
        },
        {
            id: "cloud_ciber_datos",
            keywords: ["cloud", "nube", "gcp", "google cloud", "azure", "ciberseguridad", "seguridad", "soporte", "datos", "analisis", "ia", "ai", "inteligencia artificial"],
            text: "En Cloud, Seguridad y Datos cuenta con conocimientos en Google Cloud Platform (GCP) y Microsoft Azure, respaldados por certificados oficiales de Google en Cloud Computing Foundations, Análisis de Datos, Soporte de TI, Ciberseguridad y Google AI Essentials.",
            links: [
                { label: "Ver Certificados", href: "#certificados" }
            ]
        },
        {
            id: "proj_star_wars",
            keywords: ["star wars", "numero secreto", "juego"],
            text: "'Número secreto con Star Wars' es una aplicación web interactiva construida con HTML, CSS y JavaScript.",
            links: [
                { label: "Abrir demo", href: "https://mariosi3ri.github.io/Numero-Secreto/", external: true }
            ]
        },
        {
            id: "proj_formulario",
            keywords: ["formulario", "login", "inicio de sesion", "sesion"],
            text: "'Formulario con inicio de sesión' combina Frontend y Backend usando HTML, CSS, JavaScript, PHP y MySQL.",
            links: [
                { label: "Abrir Formulario", href: "https://formulario-teal-kappa.vercel.app/", external: true }
            ]
        },
        {
            id: "proj_swing",
            keywords: ["hilos", "carrera", "calculadora"],
            text: "'Carrera de Hilos' y 'Calculadora básica' son aplicaciones de escritorio desarrolladas en Java con Java Swing.",
            links: [
                { label: "Carrera de Hilos", href: "https://github.com/MarioSi3ri/CarreraHilosSwing", external: true },
                { label: "Calculadora", href: "https://github.com/MarioSi3ri/CalculadoraSwing", external: true }
            ]
        },
        {
            id: "proj_productos_libreria",
            keywords: ["productos", "gestion", "conversor", "monedas", "bancario", "banco", "libreria", "literalura"],
            text: "Entre sus proyectos Backend en Java destacan: Gestión de Productos (Spring + MySQL), Conversor de Monedas (Gson), Sistema Bancario (POO) y Librería con ONE/Alura (PostgreSQL).",
            links: [
                { label: "Ver en Proyectos", href: "#proyectos" },
                { label: "GitHub", href: "https://github.com/MarioSi3ri?tab=repositories", external: true }
            ]
        },
        {
            id: "proyectos",
            keywords: ["proyectos", "portafolio", "trabajos", "apps", "aplicaciones", "codigo", "repositorios"],
            text: "El portafolio reúne 8 proyectos principales: 1) Número secreto con Star Wars, 2) Formulario con inicio de sesión, 3) Carrera de Hilos, 4) Calculadora básica, 5) Gestión de Productos (Spring + MySQL), 6) Conversor de Monedas (Gson), 7) Sistema Bancario y 8) Librería con ONE/Alura (PostgreSQL).",
            links: [
                { label: "Ir a Proyectos", href: "#proyectos" },
                { label: "Más en GitHub", href: "https://github.com/MarioSi3ri?tab=repositories", external: true }
            ]
        },
        {
            id: "certificados",
            keywords: ["certificado", "certificados", "curso", "cursos", "diplomado", "titulo", "formacion", "google", "oracle", "alura", "acreditta", "coursera"],
            text: "Mario cuenta con 8 certificados verificables: Técnico en Informática (Ofimática), FullStack Developer Java, Oracle One Next Education, Google Cloud Computing Foundations, Análisis de Datos de Google, Soporte de TI de Google, Ciberseguridad de Google y Google AI Essentials.",
            links: [
                { label: "Ver Certificados", href: "#certificados" }
            ]
        },
        {
            id: "cv",
            keywords: ["cv", "curriculum", "hoja de vida", "resume", "pdf", "descargar"],
            text: "Puedes consultar o descargar el CV de Mario Sierra Neri en formato PDF (versión en inglés) directamente desde el botón de abajo o desde la sección de Contacto.",
            links: [
                { label: "Abrir Mi CV (PDF)", href: "public/documents/cv/CV_Mario_Sierra_Neri_EN.pdf", external: true }
            ]
        },
        {
            id: "contacto",
            keywords: ["contacto", "contactar", "contactarlo", "correo", "email", "linkedin", "github", "redes", "contratar", "mensaje"],
            text: "Puedes contactar a Mario por medio de su GitHub, LinkedIn, correo electrónico o consultar su CV en la sección de Contacto.",
            links: [
                { label: "Ir a Contacto", href: "#contacto" },
                { label: "GitHub", href: "https://github.com/MarioSi3ri", external: true },
                { label: "LinkedIn", href: "https://mx.linkedin.com/in/mario-sierra-neri", external: true }
            ]
        },
        {
            id: "pagina",
            keywords: ["pagina", "sitio", "web", "diseno", "liquid glass", "glass", "ios", "tema", "oscuro", "claro", "version", "como funciona", "asistente"],
            text: "Esta es la versión 2.0.0 del sitio personal de Mario, diseñada con estilo Liquid Glass (iOS 2026) usando HTML5 semántico, CSS3 con modo claro/oscuro adaptativo y JavaScript puro sin dependencias externas, además de política de seguridad CSP.",
            links: [
                { label: "Código en GitHub", href: "https://github.com/MarioSi3ri/Mario-Si3ri", external: true }
            ]
        }
    ];
}

/**
 * Busca la mejor respuesta dentro de la base de conocimiento del portafolio.
 */
function findPortfolioAnswer(rawQuery) {
    const query = normalizeQuery(rawQuery);
    if (!query) {
        return null;
    }

    const knowledgeBase = getPortfolioKnowledgeBase();
    const queryTokens = query.split(" ");
    let bestEntry = null;
    let bestScore = 0;

    knowledgeBase.forEach((entry) => {
        let score = 0;
        entry.keywords.forEach((kw) => {
            if (query === kw) {
                score += 10;
            } else if (!kw.includes(" ") && kw.length <= 3) {
                if (queryTokens.includes(kw)) {
                    score += 5;
                }
            } else if (query.includes(kw)) {
                score += kw.includes(" ") ? 6 : 4;
            } else if (queryTokens.some((token) => token.length >= 4 && kw.includes(token))) {
                score += 2;
            }
        });

        if (score > bestScore) {
            bestScore = score;
            bestEntry = entry;
        }
    });

    if (bestEntry && bestScore >= 2) {
        return bestEntry;
    }

    return {
        text: "Solo respondo preguntas sobre Mario Sierra Neri y su sitio web (perfil, tecnologías, proyectos, certificados, CV o contacto). Prueba preguntando por Java, sus proyectos o cómo contactarlo.",
        links: [
            { label: "Ver Proyectos", href: "#proyectos" },
            { label: "Ver Certificados", href: "#certificados" }
        ]
    };
}

/**
 * Inicializa el botón flotante con foto y la hoja de chat Liquid Glass.
 */
function initAssistant() {
    const toggleBtn = document.getElementById("assistantToggle");
    const closeBtn = document.getElementById("assistantClose");
    const panel = document.getElementById("assistantPanel");
    const messagesBox = document.getElementById("assistantMessages");
    const suggestionsBox = document.getElementById("assistantSuggestions");
    const form = document.getElementById("assistantForm");
    const input = document.getElementById("assistantInput");

    if (!toggleBtn || !closeBtn || !panel || !messagesBox || !form || !input) {
        return;
    }

    const appendMessage = (sender, text, links = []) => {
        const bubble = document.createElement("div");
        bubble.className = `assistant-msg ${sender === "user" ? "assistant-msg-user" : "assistant-msg-bot"}`;

        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        bubble.appendChild(paragraph);

        if (Array.isArray(links) && links.length > 0) {
            const linksRow = document.createElement("div");
            linksRow.className = "assistant-msg-links";

            links.forEach((item) => {
                const anchor = document.createElement("a");
                anchor.className = "assistant-msg-link";
                anchor.textContent = item.label;
                anchor.setAttribute("href", item.href);

                if (item.external) {
                    anchor.setAttribute("target", "_blank");
                    anchor.setAttribute("rel", "noopener noreferrer");
                } else {
                    anchor.addEventListener("click", () => setOpen(false));
                }

                linksRow.appendChild(anchor);
            });

            bubble.appendChild(linksRow);
        }

        messagesBox.appendChild(bubble);
        messagesBox.scrollTop = messagesBox.scrollHeight;
    };

    const handleQuestion = (question) => {
        const trimmed = question.trim();
        if (!trimmed) {
            return;
        }
        appendMessage("user", trimmed);
        const answer = findPortfolioAnswer(trimmed);
        if (answer) {
            appendMessage("bot", answer.text, answer.links);
        }
    };

    const setOpen = (isOpen) => {
        panel.classList.toggle("open", isOpen);
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        panel.setAttribute("aria-hidden", String(!isOpen));

        if (isOpen) {
            input.focus();
        }
    };

    appendMessage(
        "bot",
        "¡Hola! Soy el asistente de esta página. Pregúntame sobre Mario Sierra Neri, sus tecnologías, proyectos, certificados o contacto."
    );

    toggleBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        setOpen(!panel.classList.contains("open"));
    });

    closeBtn.addEventListener("click", () => {
        setOpen(false);
        toggleBtn.focus();
    });

    if (suggestionsBox) {
        suggestionsBox.querySelectorAll(".assistant-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
                const question = chip.getAttribute("data-question") || chip.textContent;
                handleQuestion(question);
            });
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        handleQuestion(input.value);
        input.value = "";
    });

    document.addEventListener("click", (event) => {
        if (panel.classList.contains("open") && !panel.contains(event.target) && !toggleBtn.contains(event.target)) {
            setOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && panel.classList.contains("open")) {
            setOpen(false);
            toggleBtn.focus();
        }
    });
}
