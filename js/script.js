/**
 * Café Bar Rívoli — Interacciones ligeras y accesibles
 * - Menú móvil accesible (aria-expanded + Escape)
 * - Estado de apertura en directo (zona horaria Europe/Madrid)
 * - Lightbox para fotos de galería y pinchos
 */

(function () {
    'use strict';

    function initMobileMenu() {
        const toggle = document.getElementById('menu-toggle');
        const menu = document.getElementById('mobile-menu');
        if (!toggle || !menu) return;

        function setOpen(open) {
            menu.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        }

        toggle.addEventListener('click', function () {
            setOpen(!menu.classList.contains('open'));
        });

        menu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                setOpen(false);
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                setOpen(false);
                toggle.focus();
            }
        });
    }

    /**
     * Calcula si Café Bar Rívoli está abierto según el horario confirmado:
     * Lunes: Cerrado
     * Martes - Jueves: 16:00 - 01:00
     * Viernes y Sábado: 12:00 - 02:00
     * Domingo: 16:00 - 01:00
     */
    function initOpenStatus() {
        const badges = document.querySelectorAll('[data-open-status]');
        if (!badges.length) return;

        try {
            const now = new Date();
            const fmt = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Europe/Madrid',
                weekday: 'short',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            const parts = {};
            fmt.formatToParts(now).forEach(function (p) {
                parts[p.type] = p.value;
            });

            const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            const day = dayMap[parts.weekday];
            const hour = parseInt(parts.hour, 10) % 24;
            const minute = parseInt(parts.minute, 10);
            const mins = hour * 60 + minute;

            // Horario por día: [aperturaMin, cierreMin] (cierre > 1440 cruza medianoche)
            const schedule = {
                0: [16 * 60, 25 * 60], // Dom 16:00 - 01:00
                1: null,               // Lun Cerrado
                2: [16 * 60, 25 * 60], // Mar 16:00 - 01:00
                3: [16 * 60, 25 * 60], // Mié 16:00 - 01:00
                4: [16 * 60, 25 * 60], // Jue 16:00 - 01:00
                5: [12 * 60, 26 * 60], // Vie 12:00 - 02:00
                6: [12 * 60, 26 * 60]  // Sáb 12:00 - 02:00
            };

            const prevDay = (day + 6) % 7;
            const todaySlot = schedule[day];
            const prevSlot = schedule[prevDay];

            let isOpen = false;
            let text = '';

            if (prevSlot && prevSlot[1] > 1440 && mins < prevSlot[1] - 1440) {
                isOpen = true;
                const closeH = String((prevSlot[1] - 1440) / 60).padStart(2, '0') + ':00';
                text = 'Abierto ahora · Hasta las ' + closeH;
            } else if (todaySlot && mins >= todaySlot[0]) {
                isOpen = true;
                const closeH = String((todaySlot[1] % 1440) / 60).padStart(2, '0') + ':00';
                text = 'Abierto ahora · Hasta las ' + closeH;
            } else if (todaySlot && mins < todaySlot[0]) {
                const openH = String(todaySlot[0] / 60).padStart(2, '0') + ':00';
                text = 'Abre hoy a las ' + openH;
            } else {
                text = 'Cerrado hoy lunes · Abrimos el martes a las 16:00';
            }

            badges.forEach(function (el) {
                el.classList.remove('is-open', 'is-closed');
                el.classList.add(isOpen ? 'is-open' : 'is-closed');
                const label = el.querySelector('[data-open-status-text]');
                if (label) label.textContent = text;
            });
        } catch (err) {
            // Fallback silencioso si el navegador no soporta timeZone
        }
    }

    function initLightbox() {
        const triggers = document.querySelectorAll('.gallery-clickable');
        if (!triggers.length) return;

        let lightbox = document.getElementById('lightbox');
        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.id = 'lightbox';
            lightbox.className = 'lightbox';
            lightbox.setAttribute('role', 'dialog');
            lightbox.setAttribute('aria-modal', 'true');
            lightbox.setAttribute('aria-label', 'Vista ampliada de la imagen');
            lightbox.innerHTML =
                '<button type="button" class="lightbox-close" aria-label="Cerrar imagen">&times;</button>' +
                '<figure class="lightbox-figure">' +
                '<img id="lightbox-img" src="" alt="">' +
                '<figcaption id="lightbox-caption" class="lightbox-caption"></figcaption>' +
                '</figure>';
            document.body.appendChild(lightbox);
        }

        const imgEl = document.getElementById('lightbox-img');
        const capEl = document.getElementById('lightbox-caption');
        const closeBtn = lightbox.querySelector('.lightbox-close');
        let lastFocus = null;

        function openLightbox(src, alt) {
            lastFocus = document.activeElement;
            imgEl.src = src;
            imgEl.alt = alt || 'Café Bar Rívoli';
            capEl.textContent = alt || '';
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        }

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            if (lastFocus && typeof lastFocus.focus === 'function') {
                lastFocus.focus();
            }
        }

        triggers.forEach(function (img) {
            img.addEventListener('click', function () {
                openLightbox(img.currentSrc || img.src, img.alt);
            });
        });

        closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initMobileMenu();
        initOpenStatus();
        initLightbox();
    });
})();
