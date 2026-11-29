// Progressive enhancement for build-time charts (see charts.js / CHARTS.md).
// The charts are complete without this file; it only adds:
//   - tooltips on anything with data-tip (hover, keyboard focus, or tap)
//   - legend keys that show/hide a series (figures with data-ch-toggle)
//   - sort buttons (figures with data-ch-sortable)
(function () {
    'use strict';

    var tip = document.createElement('div');
    tip.className = 'ch-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
    var current = null;

    function show(el) {
        current = el;
        tip.textContent = el.getAttribute('data-tip');
        tip.hidden = false;
        var r = el.getBoundingClientRect();
        var t = tip.getBoundingClientRect();
        var left = Math.min(Math.max(8, r.left + r.width / 2 - t.width / 2), window.innerWidth - t.width - 8);
        var top = r.top - t.height - 8;
        if (top < 8) top = r.bottom + 8;
        tip.style.left = left + window.scrollX + 'px';
        tip.style.top = top + window.scrollY + 'px';
    }

    function hide() {
        current = null;
        tip.hidden = true;
    }

    function tipTarget(event) {
        return event.target.closest && event.target.closest('.ch-chart [data-tip]');
    }

    document.addEventListener('pointerover', function (e) {
        if (e.pointerType === 'touch') return;
        var el = tipTarget(e);
        if (el) show(el);
    });
    document.addEventListener('pointerout', function (e) {
        if (e.pointerType === 'touch') return;
        var el = tipTarget(e);
        if (el && !el.contains(e.relatedTarget)) hide();
    });
    document.addEventListener('focusin', function (e) {
        var el = tipTarget(e);
        if (el) show(el);
    });
    document.addEventListener('focusout', hide);
    document.addEventListener('click', function (e) {
        var el = tipTarget(e);
        if (el) {
            if (current === el) hide(); else show(el);
        } else if (!e.target.closest('.ch-tip')) {
            hide();
        }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hide();
    });
    function reposition() { if (current) show(current); }
    window.addEventListener('scroll', reposition, { passive: true });
    window.addEventListener('resize', reposition);

    function setupToggle(fig) {
        var keys = fig.querySelectorAll('.ch-legend .ch-key[data-series]');
        keys.forEach(function (key) {
            var button = document.createElement('button');
            button.type = 'button';
            button.className = key.className;
            button.setAttribute('data-series', key.getAttribute('data-series'));
            button.setAttribute('aria-pressed', 'true');
            button.title = 'Show or hide this series';
            button.textContent = key.textContent;
            key.replaceWith(button);
            button.addEventListener('click', function () {
                var on = button.getAttribute('aria-pressed') !== 'true';
                var visible = fig.querySelectorAll('.ch-legend button[aria-pressed="true"]').length;
                if (!on && visible <= 1) return; // keep at least one series visible
                button.setAttribute('aria-pressed', String(on));
                var index = button.getAttribute('data-series');
                fig.querySelectorAll('.ch-reading[data-series="' + index + '"]').forEach(function (r) {
                    r.hidden = !on;
                });
            });
        });
    }

    function setupSort(fig) {
        var names = fig.getAttribute('data-ch-sortable').split('|');
        var rows = Array.prototype.slice.call(fig.querySelectorAll(':scope > .ch-row'));
        if (rows.length < 2) return;
        var parent = rows[0].parentNode;
        var anchor = rows[rows.length - 1].nextSibling;
        rows.forEach(function (row, i) { row.setAttribute('data-order', i); });

        var bar = document.createElement('div');
        bar.className = 'ch-sort';
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', 'Sort rows');
        var label = document.createElement('span');
        label.textContent = 'Sort by';
        bar.appendChild(label);

        var options = [{ name: 'Original', key: 'order', dir: 1 }].concat(names.map(function (n, i) {
            return { name: n, key: 'v' + i, dir: -1 };
        }));
        options.forEach(function (opt, i) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = opt.name;
            b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
            b.addEventListener('click', function () {
                bar.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
                b.setAttribute('aria-pressed', 'true');
                rows.slice().sort(function (a, c) {
                    return opt.dir * (Number(a.getAttribute('data-' + opt.key)) - Number(c.getAttribute('data-' + opt.key)));
                }).forEach(function (row) { parent.insertBefore(row, anchor); });
            });
            bar.appendChild(b);
        });
        var caption = fig.querySelector('.ch-caption');
        caption.parentNode.insertBefore(bar, caption.nextSibling);
    }

    document.querySelectorAll('.ch-chart').forEach(function (fig) {
        if (fig.hasAttribute('data-ch-toggle')) setupToggle(fig);
        if (fig.hasAttribute('data-ch-sortable')) setupSort(fig);
    });
})();
