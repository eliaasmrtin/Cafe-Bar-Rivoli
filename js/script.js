(function () {
    'use strict';

    function initYear() {
        var year = String(new Date().getFullYear());
        document.querySelectorAll('[data-year]').forEach(function (el) {
            el.textContent = year;
        });
    }

    function initMobileMenu() {
        var toggle = document.getElementById('menu-toggle');
        var menu = document.getElementById('mobile-menu');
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

    // Horario en hora de Madrid:
    // Lun: cerrado | Mar–Jue: 16:00–01:00 | Vie: 16:00–02:00 | Sáb: 12:00–02:00 | Dom: 12:00–01:00
    function initOpenStatus() {
        var badges = document.querySelectorAll('[data-open-status]');
        if (!badges.length) return;

        try {
            var now = new Date();
            var fmt = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Europe/Madrid',
                weekday: 'short',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            var parts = {};
            fmt.formatToParts(now).forEach(function (p) {
                parts[p.type] = p.value;
            });

            var dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            var day = dayMap[parts.weekday];
            var hour = parseInt(parts.hour, 10) % 24;
            var minute = parseInt(parts.minute, 10);
            var mins = hour * 60 + minute;

            var schedule = {
                0: [12 * 60, 25 * 60], // Dom 12:00 - 01:00
                1: null,               // Lun cerrado
                2: [16 * 60, 25 * 60], // Mar 16:00 - 01:00
                3: [16 * 60, 25 * 60], // Mié 16:00 - 01:00
                4: [16 * 60, 25 * 60], // Jue 16:00 - 01:00
                5: [16 * 60, 26 * 60], // Vie 16:00 - 02:00
                6: [12 * 60, 26 * 60]  // Sáb 12:00 - 02:00
            };

            function formatClose(closeMins) {
                var h = (closeMins % 1440) / 60;
                var label = String(h).padStart(2, '0') + ':00';
                return (h === 1 ? 'la ' : 'las ') + label;
            }

            var prevDay = (day + 6) % 7;
            var todaySlot = schedule[day];
            var prevSlot = schedule[prevDay];

            var isOpen = false;
            var text = '';

            if (prevSlot && prevSlot[1] > 1440 && mins < prevSlot[1] - 1440) {
                isOpen = true;
                text = 'Abierto ahora · Hasta ' + formatClose(prevSlot[1]);
            } else if (todaySlot && mins >= todaySlot[0]) {
                isOpen = true;
                text = 'Abierto ahora · Hasta ' + formatClose(todaySlot[1]);
            } else if (todaySlot && mins < todaySlot[0]) {
                var openH = String(todaySlot[0] / 60).padStart(2, '0') + ':00';
                text = 'Cerrado ahora · Hoy abrimos a las ' + openH;
            } else {
                text = 'Cerrado los lunes · Abrimos el martes a las 16:00';
            }

            badges.forEach(function (el) {
                el.classList.remove('is-open', 'is-closed');
                el.classList.add(isOpen ? 'is-open' : 'is-closed');
                var label = el.querySelector('[data-open-status-text]');
                if (label) label.textContent = text;
            });
        } catch (err) {
            // Navegador sin soporte de zona horaria
        }
    }

    function initLightbox() {
        var triggers = document.querySelectorAll('.gallery-clickable');
        if (!triggers.length) return;

        var lightbox = document.getElementById('lightbox');
        if (!lightbox) {
            lightbox = document.createElement('div');
            lightbox.id = 'lightbox';
            lightbox.className = 'lightbox';
            lightbox.setAttribute('role', 'dialog');
            lightbox.setAttribute('aria-modal', 'true');
            lightbox.setAttribute('aria-label', 'Imagen ampliada');
            lightbox.innerHTML =
                '<button type="button" class="lightbox-close" aria-label="Cerrar">&times;</button>' +
                '<figure class="lightbox-figure">' +
                '<img id="lightbox-img" src="" alt="">' +
                '<figcaption id="lightbox-caption" class="lightbox-caption"></figcaption>' +
                '</figure>';
            document.body.appendChild(lightbox);
        }

        var imgEl = document.getElementById('lightbox-img');
        var capEl = document.getElementById('lightbox-caption');
        var closeBtn = lightbox.querySelector('.lightbox-close');
        var lastFocus = null;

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
        initYear();
        initMobileMenu();
        initOpenStatus();
        initLightbox();
    });
})();
