/* ============================================================
   Site renderer — data-driven from content.json
   Render, then init: theme, scroll-spy, reveal, rail drag.
   ============================================================ */

(async function () {
    'use strict';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const esc = (s) => String(s ?? '');

    let d;
    try {
        const res = await fetch('content.json?v=20260826-gallery', { cache: 'no-store' });
        d = await res.json();
    } catch (err) {
        console.error('content.json failed to load — serve over HTTP, not file://', err);
        return;
    }

    /* ---------- helpers ---------- */
    const tag = (t) => `<span class="tag tag-${esc(t.tone)}">${esc(t.label)}</span>`;
    const faIco = (cls, extra = '') =>
        cls ? `<i class="${esc(cls)}${extra ? ' ' + extra : ''}" aria-hidden="true"></i>` : '';
    const imgIco = (src, cls = 'i8') => {
        if (!src) return '';
        const ink = /(?:^|\/)(x|github|medium)\.(?:svg|png)$/i.test(src) ? ' brand-ink' : '';
        const bleed = cls.includes('logo-mark') &&
            /(?:log-icon|emergent|outskill-mark|catalyst-logo)\.(?:png|svg)$/i.test(src)
            ? ' logo-bleed' : '';
        const themed = cls.includes('logo-mark') && /log-2026-light\.png$/i.test(src) ? ' logo-log' : '';
        const assetClass = cls.includes('logo-mark')
            ? (/(?:masters-union)\.(?:gif|png|webp)$/i.test(src) ? ' logo-masters-union'
                : /outskill\.(?:png|webp|svg)$/i.test(src) ? ' logo-outskill'
                : /cursor-logo\.(?:png|webp|svg)$/i.test(src) ? ' logo-cursor'
                : /tigergraph-(?:user|orange)\.(?:jpg|png|webp|svg)$/i.test(src) ? ' logo-tigergraph'
                : '')
            : '';
        return `<img class="${cls}${ink}${bleed}${themed}${assetClass}" src="${esc(src)}" alt="" width="48" height="48" decoding="async">`;
    };
    const tile = (it) => {
        const style = it.iconBg
            ? ` style="background:${esc(it.iconBg)};color:${esc(it.iconColor || '#4F378B')}"`
            : '';
        return `<div class="icon-tile"${style}>${it.fa ? faIco(it.fa) : imgIco(it.icon)}</div>`;
    };

    const cardMarkRow = (it) => {
        const supporting = (Array.isArray(it.brandIcons) ? it.brandIcons : []).filter(Boolean)
            .map((icon) => imgIco(icon, 'i8 logo-mark')).join('');
        const primary = tile(it);
        return `<div class="card-mark-row">${it.brandFirst ? supporting + primary : primary + supporting}</div>`;
    };

    const btn = (l) =>
        `<a class="btn btn-${esc(l.style || 'line')}" href="${esc(l.url)}" target="_blank" rel="noreferrer">${l.fa ? faIco(l.fa) : imgIco(l.icon, 'i8 i8-btn')}${esc(l.label)}</a>`;

    const socialIcon = (s) =>
        `<a href="${esc(s.url)}" target="_blank" rel="noreferrer" aria-label="${esc(s.label)}">${imgIco(s.icon, 'i8 i8-social')}</a>`;

    /* ---------- nav dock (notched pill keeping single-click nav) ---------- */
    document.getElementById('dock').innerHTML =
        `<span class="dock-status"><span class="dock-dot" aria-hidden="true"></span><span id="dockSectionLabel">Home</span></span>
         <span class="dock-sep"></span>` +
        d.nav.map((n) =>
            `<a href="#${esc(n.id)}" class="dock-item" data-tip="${esc(n.tip)}" data-sec="${esc(n.id)}" aria-label="${esc(n.tip)}">${faIco(n.fa)}</a>`
        ).join('') +
        `<span class="dock-sep"></span>
         <button class="dock-item" id="themeToggle" data-tip="Light / Dark" aria-label="Toggle theme"><i class="fas fa-moon" id="themeIcon" aria-hidden="true"></i></button>`;

    /* ---------- hero ---------- */
    const p = d.profile;
    const seeds = [
        ['tide', 'Tide', '#1F5C49'],
        ['sunbeam', 'Sunbeam', '#8E471E'],
        ['orbit', 'Orbit', '#265796'],
        ['iris', 'Iris', '#6750A4'],
    ];
    const activeSeed = document.documentElement.getAttribute('data-seed') || 'tide';
    document.getElementById('home').innerHTML = `
        <div class="section-inner">
            <div class="hero-topbar">
                ${p.status ? `<span class="status-pill"><span class="pulse-dot" aria-hidden="true"></span>${esc(p.status)}</span>` : `<span class="eyebrow">Portfolio</span>`}
                <div class="seed-bar" role="group" aria-label="Material You palette theme">
                    <span class="seed-label">Material You</span>
                    ${seeds.map(([id, label, color]) => `
                        <button type="button" class="seed-pill ${activeSeed === id ? 'active' : ''}" data-seed-choice="${id}">
                            <span class="seed-swatch" style="background:${color}"></span>
                            <span>${label}</span>
                        </button>`).join('')}
                </div>
            </div>
            <div class="hero-grid">
                <div class="hero-main">
                    <h1 class="display hero-name">${esc(p.name)}</h1>
                    <p class="hero-role">${esc(p.role)}</p>
                    <p class="body hero-bio">${esc(p.bio)}</p>
                    <div class="hero-ctas">${p.ctas.map(btn).join('')}</div>
                    <div class="hero-socials">${p.socials.map(socialIcon).join('')}</div>
                </div>
                <div class="hero-portrait-wrap">
                    <img class="hero-portrait" src="assets/profile.jpg?v=20261203-pic" alt="Portrait of ${esc(p.name)}" width="320" height="320" style="width:min(320px,72vw);height:min(320px,72vw);object-fit:cover;flex:none">
                </div>
            </div>
        </div>`;

    /* ---------- about ---------- */
    const a = d.about;
    document.getElementById('about').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(a.tag)}</span>
                <h2 class="h2">${esc(a.title)}</h2>
            </header>
            <div class="about-grid">
                <div class="card about-card reveal">
                    ${a.body.map((para) => `<p class="body">${esc(para)}</p>`).join('')}
                </div>
                <div class="about-side">
                    <div class="card about-card reveal">
                        <h3 class="h3">Current focus</h3>
                        <ul class="focus-list">
                            ${a.focus.map((f) => `<li><strong>${esc(f.k)}</strong>${esc(f.v)}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="card about-card reveal">
                        <h3 class="h3">Signals</h3>
                        <div class="tag-row">${a.signals.map(tag).join('')}</div>
                    </div>
                </div>
            </div>
        </div>`;

    /* ---------- work ---------- */
    const w = d.work;
    document.getElementById('work').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(w.tag)}</span>
                <h2 class="h2">${esc(w.title)}</h2>
                <p class="lede">${esc(w.lede)}</p>
            </header>
            <div class="work-grid">
                ${w.featured.map((f) => `
                    <article class="card card-feature reveal">
                        <span class="org-pill">${esc(f.org)}</span>
                        ${cardMarkRow(f)}
                        <h3 class="h3">${esc(f.name)}</h3>
                        <p>${esc(f.desc)}</p>
                        <div class="tag-row">${f.tags.map(tag).join('')}</div>
                        <div class="card-actions">${(f.links || (f.url ? [{ label: 'Source', url: f.url, style: 'solid' }] : [])).map(btn).join('')}</div>
                    </article>`).join('')}
            </div>
            <div class="rail-head reveal">
                <span class="rail-title">More projects</span>
                <div class="rail-nav">
                    <button class="rail-btn" data-rail-prev aria-label="Scroll left">${faIco('fas fa-chevron-left')}</button>
                    <button class="rail-btn" data-rail-next aria-label="Scroll right">${faIco('fas fa-chevron-right')}</button>
                </div>
            </div>
            <div class="rail" id="workRail">
                ${w.archive.map((it) => `
                    <a class="rail-item" href="${esc(it.url)}" target="_blank" rel="noreferrer">
                        <span class="row">
                            ${tile(it)}
                            ${faIco('fas fa-arrow-up-right-from-square', 'arrow')}
                        </span>
                        <span class="name">${esc(it.name)}</span>
                        <span class="desc">${esc(it.desc)}</span>
                        <span class="tag-row">${it.tags.map(tag).join('')}</span>
                    </a>`).join('')}
            </div>
        </div>`;

    /* ---------- labs ---------- */
    const l = d.labs;
    document.getElementById('labs').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(l.tag)}</span>
                <h2 class="h2">${esc(l.title)}</h2>
                <p class="lede">${esc(l.lede)}</p>
            </header>
            <div class="labs-grid">
                ${l.items.map((o) => `
                    <article class="card card-feature lab-card reveal">
                        <div class="lab-head">
                            ${o.fa ? `<div class="org-logo org-logo-icon"${o.iconBg ? ` style="background:${esc(o.iconBg)};color:${esc(o.iconColor || '#4F378B')}"` : ''}>${faIco(o.fa)}</div>` : `<img class="org-logo ${esc(o.logoClass || '')}" src="${esc(o.logo)}" alt="${esc(o.name)} logo" loading="lazy">`}
                            <div>
                                <h3 class="h3">${esc(o.name)}</h3>
                                <span class="meta">${esc(o.role)}</span>
                            </div>
                        </div>
                        <p class="body-sm">${esc(o.desc)}</p>
                        <div class="tag-row">${o.tags.map(tag).join('')}</div>
                        <div class="card-actions">
                            <a class="btn btn-line" href="${esc(o.url)}" target="_blank" rel="noreferrer">${esc(o.actionLabel || "Organization")}</a>
                        </div>
                    </article>`).join('')}
            </div>
        </div>`;

    /* ---------- research ---------- */
    const r = d.research;
    document.getElementById('research').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(r.tag)}</span>
                <h2 class="h2">${esc(r.title)}</h2>
                <p class="lede">${esc(r.lede)}</p>
            </header>
            <article class="card card-feature research-feature reveal">
                <span class="org-pill">${esc(r.featured.org)}</span>
                ${cardMarkRow(r.featured)}
                <h3 class="h3">${esc(r.featured.name)}</h3>
                <p>${esc(r.featured.desc)}</p>
                <span class="meta mono">${esc(r.featured.note)}</span>
                <div class="card-actions">${r.featured.links.map(btn).join('')}</div>
            </article>
            <div class="pub-list reveal">
                ${r.list.map((pub) => `
                    <a class="pub-item" href="${esc(pub.url)}" target="_blank" rel="noreferrer">
                        <span class="meta">${esc(pub.year)}</span>
                        <span class="pub-title">${esc(pub.title)}
                            <span class="pub-sub">${esc(pub.sub)}</span>
                        </span>
                        ${faIco('fas fa-arrow-up-right-from-square', 'arrow')}
                    </a>`).join('')}
            </div>
        </div>`;

    /* ---------- blogs ---------- */
    const b = d.blogs;
    document.getElementById('blogs').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(b.tag)}</span>
                <h2 class="h2">${esc(b.title)}</h2>
                <p class="lede">${esc(b.lede)}</p>
            </header>
            <div class="blog-grid">
                ${b.posts.map((post) => `
                    <a class="blog-card reveal" href="${esc(post.url)}" target="_blank" rel="noreferrer">
                        <div class="blog-cover" style="background-image:url('${esc(post.image)}');"></div>
                        <div class="blog-body">
                            <span class="u-date">${esc(post.date)}</span>
                            <h3 class="h3">${esc(post.title)}</h3>
                            <p>${esc(post.sub)}</p>
                            <span class="blog-more">Read on Medium ${faIco('fas fa-arrow-up-right-from-square')}</span>
                        </div>
                    </a>`).join('')}
            </div>
            <div class="creative-links reveal">
                <a class="btn btn-solid" href="${esc(b.profile)}" target="_blank" rel="noreferrer">${imgIco('assets/icons/color--medium-logo.png', 'i8 i8-btn')} All posts on Medium</a>
            </div>
        </div>`;

    /* ---------- updates ---------- */
    const u = d.updates;
    document.getElementById('updates').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(u.tag)}</span>
                <h2 class="h2">${esc(u.title)}</h2>
                <p class="lede">${esc(u.lede)}</p>
            </header>
            <div class="work-grid updates-featured">
                ${(u.featured || []).map((t) => `
                    <a class="card card-feature update-feature reveal" href="${esc(t.url || '#')}" ${t.url ? 'target="_blank" rel="noreferrer"' : ''}>
                        <span class="logo-row">
                            ${t.fa ? tile(t) : imgIco(t.icon, 'i8 logo-mark')}
                            ${[t.icon2, ...(Array.isArray(t.icons) ? t.icons : [])].filter(Boolean).map((icon) => imgIco(icon, 'i8 logo-mark')).join('')}
                        </span>
                        <span class="u-date">${esc(t.date)}</span>
                        <h3 class="h3">${esc(t.title)}</h3>
                        <p>${esc(t.desc)}</p>
                    </a>`).join('')}
            </div>
            <div class="rail-head reveal">
                <span class="rail-title">More events</span>
                <div class="rail-nav">
                    <button class="rail-btn" data-rail-prev aria-label="Scroll left">${faIco('fas fa-chevron-left')}</button>
                    <button class="rail-btn" data-rail-next aria-label="Scroll right">${faIco('fas fa-chevron-right')}</button>
                </div>
            </div>
            <div class="rail updates-rail">
                ${u.items.map((t) => `
                    <a class="rail-item update-rail-item" href="${esc(t.url || '#')}" ${t.url ? 'target="_blank" rel="noreferrer"' : ''}>
                        <span class="logo-row">
                            ${t.fa ? tile(t) : imgIco(t.icon, 'i8 logo-mark')}
                            ${t.icon2 ? imgIco(t.icon2, 'i8 logo-mark') : ''}
                        </span>
                        <span class="u-date">${esc(t.date)}</span>
                        <span class="name">${esc(t.title)}</span>
                        <span class="desc">${esc(t.desc)}</span>
                    </a>`).join('')}
            </div>
        </div>`;

    /* ---------- gallery ---------- */
    const g = d.gallery;
    const galleryItems = [...g.items];
    for (let i = galleryItems.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [galleryItems[i], galleryItems[j]] = [galleryItems[j], galleryItems[i]];
    }
    const galleryCard = (item, index) => `
        <button class="gallery-card ${esc(item.shape || 'landscape')}" type="button"
            data-gallery-open="${index}" aria-label="Open photo ${index + 1}: ${esc(item.caption)}">
            <span class="gallery-photo-wrap">
                <img class="gallery-photo" ${index < 4 ? `src="${esc(item.src)}"` : `data-src="${esc(item.src)}"`}
                    alt="${esc(item.caption)}" loading="lazy" decoding="async" fetchpriority="low" width="960" height="720">
                <span class="gallery-expand" aria-hidden="true">${faIco('fas fa-expand')}</span>
            </span>
            <span class="gallery-caption">${esc(item.caption)}</span>
        </button>`;
    document.getElementById('gallery').innerHTML = `
        <div class="section-inner">
            <header class="section-head gallery-section-head reveal">
                <div>
                    <span class="eyebrow">${esc(g.tag)}</span>
                    <h2 class="h2">${esc(g.title)}</h2>
                    <p class="lede">${esc(g.lede)}</p>
                </div>
                <a class="btn btn-line" href="${esc(g.albumUrl)}" target="_blank" rel="noreferrer">
                    ${faIco('fas fa-images')} ${esc(g.albumLabel)}
                </a>
            </header>
            <div class="gallery-shell reveal">
                <div class="gallery-toolbar">
                    <span><i class="fas fa-arrows-left-right" aria-hidden="true"></i> Drag, scroll, or use the arrows</span>
                    <div class="rail-nav">
                        <button class="rail-btn" data-gallery-prev aria-label="Previous photos">${faIco('fas fa-chevron-left')}</button>
                        <button class="rail-btn" data-gallery-next aria-label="Next photos">${faIco('fas fa-chevron-right')}</button>
                    </div>
                </div>
                <div class="gallery-viewport" tabindex="0" role="region" aria-label="Photo gallery">
                    <div class="gallery-row">${galleryItems.map(galleryCard).join('')}</div>
                </div>
            </div>
            <div class="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" aria-hidden="true">
                <button class="lightbox-backdrop" type="button" data-lightbox-close tabindex="-1" aria-label="Close photo viewer"></button>
                <div class="lightbox-panel">
                    <div class="lightbox-topbar">
                        <span class="lightbox-count" aria-live="polite"></span>
                        <button class="lightbox-close" type="button" data-lightbox-close aria-label="Close photo viewer">${faIco('fas fa-xmark')}</button>
                    </div>
                    <div class="lightbox-stage">
                        <button class="lightbox-nav lightbox-prev" type="button" data-lightbox-prev aria-label="Previous photo">${faIco('fas fa-chevron-left')}</button>
                        <img class="lightbox-image" src="" alt="">
                        <button class="lightbox-nav lightbox-next" type="button" data-lightbox-next aria-label="Next photo">${faIco('fas fa-chevron-right')}</button>
                    </div>
                    <p class="lightbox-caption"></p>
                    <p class="lightbox-hint">← → keys, mouse wheel, or swipe</p>
                </div>
            </div>
        </div>`;

    /* ---------- creative ---------- */
    const c = d.creative;
    const creativeCard = (card) => {
        if (card.type === 'spotify') {
            return `
                <div class="card creative-card reveal">
                    <div>
                        <h3 class="h3">${esc(card.title)}</h3>
                        <p class="meta">${esc(card.sub)}</p>
                    </div>
                    <div class="spotify-frame">
                        <iframe src="${esc(card.embed)}" height="152" frameborder="0"
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            loading="lazy" title="${esc(card.title)} on Spotify"></iframe>
                    </div>
                </div>`;
        }
        if (card.type === 'video') {
            return `
                <div class="card creative-card reveal">
                    <div>
                        <h3 class="h3">${esc(card.title)}</h3>
                        <p class="meta">${esc(card.sub)}</p>
                    </div>
                    <a class="video-card" href="${esc(card.url)}" target="_blank" rel="noreferrer">
                        <div class="video-thumb" style="background-image:url('${esc(card.thumb)}');">
                            <div class="video-overlay">
                                <span class="play">${faIco('fas fa-play')}</span>
                                <div><strong>Watch on YouTube</strong><span>Open the full video directly</span></div>
                            </div>
                        </div>
                    </a>
                </div>`;
        }
        return `
            <div class="card creative-card reveal">
                ${card.fa || card.icon ? tile(card) : ''}
                <h3 class="h3">${esc(card.title)}</h3>
                <p class="body-sm">${esc(card.desc)}</p>
            </div>`;
    };

    document.getElementById('creative').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(c.tag)}</span>
                <h2 class="h2">${esc(c.title)}</h2>
                <p class="lede">${esc(c.lede)}</p>
            </header>
            <div class="creative-grid">${c.cards.map(creativeCard).join('')}</div>
            <div class="creative-links reveal">
                ${c.links.map((li) =>
                    `<a class="btn btn-${esc(li.style)}" href="${esc(li.url)}" target="_blank" rel="noreferrer">${imgIco(li.icon, 'i8 i8-btn')}${esc(li.label)}</a>`
                ).join('')}
            </div>
        </div>`;

    /* ---------- connect ---------- */
    const cn = d.connect;
    document.getElementById('connect').innerHTML = `
        <div class="section-inner">
            <header class="section-head reveal">
                <span class="eyebrow">${esc(cn.tag)}</span>
                <h2 class="h2">${esc(cn.title)}</h2>
                <p class="lede">${esc(cn.lede)}</p>
            </header>
            <div class="connect-grid">
                ${cn.items.map((it) => `
                    <a class="connect-card reveal ${it.primary ? 'primary' : ''}" href="${esc(it.url)}" ${it.url.startsWith('mailto:') ? '' : 'target="_blank" rel="noreferrer"'}>
                        <span class="c-icon">${imgIco(it.icon)}</span>
                        <span class="c-name">${esc(it.name)}</span>
                        <span class="c-handle">${esc(it.handle)}</span>
                    </a>`).join('')}
            </div>
        </div>`;

    /* ---------- footer ---------- */
    document.getElementById('footer').innerHTML = `<span class="meta">${esc(d.footer)}</span>`;

    /* ================= behaviors ================= */

    /* Theme & Material You Seed */
    const html = document.documentElement;
    const themeIcon = document.getElementById('themeIcon');
    const applyThemeIcon = () => {
        const dark = html.getAttribute('data-theme') === 'dark';
        themeIcon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
    };
    if (localStorage.getItem('theme') === 'dark') html.setAttribute('data-theme', 'dark');
    applyThemeIcon();
    document.getElementById('themeToggle').addEventListener('click', () => {
        const dark = html.getAttribute('data-theme') === 'dark';
        html.setAttribute('data-theme', dark ? 'light' : 'dark');
        localStorage.setItem('theme', dark ? 'light' : 'dark');
        applyThemeIcon();
    });

    const seedButtons = [...document.querySelectorAll('[data-seed-choice]')];
    seedButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const next = button.getAttribute('data-seed-choice');
            html.setAttribute('data-seed', next);
            localStorage.setItem('paletteSeed', next);
            seedButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
        });
    });

    /* Scroll-spy */
    const dockItems = [...document.querySelectorAll('.dock-item[data-sec]')];
    const dockLabel = document.getElementById('dockSectionLabel');
    const secTipMap = Object.fromEntries(d.nav.map((n) => [n.id, n.tip]));
    const sections = [...document.querySelectorAll('main section[id]')];
    let ticking = false;
    const spy = () => {
        ticking = false;
        const pos = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0]?.id;
        for (const s of sections) if (pos >= s.offsetTop) current = s.id;
        dockItems.forEach((i) => i.classList.toggle('active', i.dataset.sec === current));
        if (dockLabel && current) dockLabel.textContent = secTipMap[current] || current;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(spy); }
    }, { passive: true });
    spy();

    /* Reveal on scroll — never leave the page blank */
    const revealEls = [...document.querySelectorAll('.reveal')];
    const showVisible = () => {
        const vh = window.innerHeight;
        revealEls.forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.top < vh + 120 && r.bottom > -80) el.classList.add('in');
        });
    };
    showVisible();
    if (reduced || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('in'));
    } else {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.01, rootMargin: '80px 0px 80px 0px' });
        revealEls.forEach((el) => { if (!el.classList.contains('in')) io.observe(el); });
        setTimeout(() => revealEls.forEach((el) => el.classList.add('in')), 1800);
    }

    /* Rail arrow buttons + drag-to-scroll (desktop), links stay clickable */
    document.querySelectorAll('.rail').forEach((rail) => {
        const step = () => Math.min(rail.clientWidth * 0.85, 420);
        rail.parentElement.querySelector('[data-rail-prev]')?.addEventListener('click', () =>
            rail.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
        rail.parentElement.querySelector('[data-rail-next]')?.addEventListener('click', () =>
            rail.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
    });

    if (!reduced) {
        document.querySelectorAll('.rail').forEach((rail) => {
            let down = false, startX = 0, startScroll = 0, moved = 0;
            rail.addEventListener('pointerdown', (e) => {
                if (e.pointerType !== 'mouse') return;
                down = true; moved = 0;
                startX = e.clientX; startScroll = rail.scrollLeft;
            });
            rail.addEventListener('pointermove', (e) => {
                if (!down) return;
                const dx = e.clientX - startX;
                moved = Math.max(moved, Math.abs(dx));
                rail.scrollLeft = startScroll - dx;
            });
            const end = (e) => {
                if (!down) return;
                down = false;
                if (moved > 6) {
                    const stop = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
                    rail.addEventListener('click', stop, { capture: true, once: true });
                }
            };
            rail.addEventListener('pointerup', end);
            rail.addEventListener('pointercancel', end);
            rail.addEventListener('pointerleave', end);
        });
    }

    /* Gallery navigation, drag-to-scroll, and full-screen viewer. */
    const gallery = document.querySelector('.gallery-viewport');
    if (gallery) {
        const shell = gallery.closest('.gallery-shell');
        const step = () => Math.max(320, gallery.clientWidth * 0.78);
        shell.querySelector('[data-gallery-prev]')?.addEventListener('click', () =>
            gallery.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
        shell.querySelector('[data-gallery-next]')?.addEventListener('click', () =>
            gallery.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));

        gallery.addEventListener('wheel', (event) => {
            const rawDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
            if (!rawDelta) return;

            const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE
                ? 16
                : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
                    ? gallery.clientWidth
                    : 1;
            const delta = rawDelta * scale;
            const maxScroll = gallery.scrollWidth - gallery.clientWidth;
            const canMove = delta < 0 ? gallery.scrollLeft > 0 : gallery.scrollLeft < maxScroll - 1;
            if (!canMove) return;

            event.preventDefault();
            gallery.scrollLeft += delta;
        }, { passive: false });

        const deferredImages = [...gallery.querySelectorAll('img[data-src]')];
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const image = entry.target;
                    image.src = image.dataset.src;
                    image.removeAttribute('data-src');
                    observer.unobserve(image);
                });
            }, { root: gallery, rootMargin: '0px 900px', threshold: 0.01 });
            deferredImages.forEach((image) => imageObserver.observe(image));
        } else {
            deferredImages.forEach((image) => {
                image.src = image.dataset.src;
                image.removeAttribute('data-src');
            });
        }

        let dragging = false, startX = 0, startScroll = 0, moved = 0, dragFrame = 0, pendingScroll = 0;
        gallery.addEventListener('pointerdown', (event) => {
            if (event.pointerType !== 'mouse') return;
            dragging = true;
            moved = 0;
            startX = event.clientX;
            startScroll = gallery.scrollLeft;
            gallery.classList.add('is-dragging');
        });
        gallery.addEventListener('pointermove', (event) => {
            if (!dragging) return;
            const delta = event.clientX - startX;
            moved = Math.max(moved, Math.abs(delta));
            pendingScroll = startScroll - delta;
            if (!dragFrame) {
                dragFrame = requestAnimationFrame(() => {
                    gallery.scrollLeft = pendingScroll;
                    dragFrame = 0;
                });
            }
        });
        const stopGalleryDrag = () => {
            if (dragFrame) {
                cancelAnimationFrame(dragFrame);
                gallery.scrollLeft = pendingScroll;
                dragFrame = 0;
            }
            if (dragging && moved > 6) {
                gallery.addEventListener('click', (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                }, { capture: true, once: true });
            }
            dragging = false;
            gallery.classList.remove('is-dragging');
        };
        gallery.addEventListener('pointerup', stopGalleryDrag);
        gallery.addEventListener('pointercancel', stopGalleryDrag);
        gallery.addEventListener('pointerleave', stopGalleryDrag);

        const lightbox = document.querySelector('.gallery-lightbox');
        const lightboxImage = lightbox.querySelector('.lightbox-image');
        const lightboxCaption = lightbox.querySelector('.lightbox-caption');
        const lightboxCount = lightbox.querySelector('.lightbox-count');
        let activeIndex = 0;
        let lastTrigger = null;
        let wheelLocked = false;
        let swipeStartX = null;

        const renderLightbox = () => {
            const item = galleryItems[activeIndex];
            lightboxImage.src = item.src;
            lightboxImage.alt = item.caption;
            lightboxCaption.textContent = item.caption;
            lightboxCount.textContent = `${activeIndex + 1} / ${galleryItems.length}`;
        };
        const moveLightbox = (direction) => {
            activeIndex = (activeIndex + direction + galleryItems.length) % galleryItems.length;
            renderLightbox();
        };
        const openLightbox = (index, trigger) => {
            activeIndex = index;
            lastTrigger = trigger;
            renderLightbox();
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('lightbox-open');
            lightbox.querySelector('.lightbox-close').focus();
        };
        const closeLightbox = () => {
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('lightbox-open');
            lightboxImage.src = '';
            lastTrigger?.focus();
        };

        gallery.querySelectorAll('[data-gallery-open]').forEach((card) => {
            card.addEventListener('click', () => openLightbox(Number(card.dataset.galleryOpen), card));
        });
        lightbox.querySelectorAll('[data-lightbox-close]').forEach((button) => button.addEventListener('click', closeLightbox));
        lightbox.querySelector('[data-lightbox-prev]').addEventListener('click', () => moveLightbox(-1));
        lightbox.querySelector('[data-lightbox-next]').addEventListener('click', () => moveLightbox(1));
        lightbox.addEventListener('wheel', (event) => {
            event.preventDefault();
            if (wheelLocked || Math.max(Math.abs(event.deltaX), Math.abs(event.deltaY)) < 12) return;
            wheelLocked = true;
            moveLightbox((event.deltaX || event.deltaY) > 0 ? 1 : -1);
            window.setTimeout(() => { wheelLocked = false; }, 320);
        }, { passive: false });
        lightbox.addEventListener('pointerdown', (event) => { swipeStartX = event.clientX; });
        lightbox.addEventListener('pointerup', (event) => {
            if (swipeStartX === null) return;
            const delta = event.clientX - swipeStartX;
            swipeStartX = null;
            if (Math.abs(delta) > 60) moveLightbox(delta > 0 ? -1 : 1);
        });
        document.addEventListener('keydown', (event) => {
            if (!lightbox.classList.contains('is-open')) return;
            if (event.key === 'Escape') closeLightbox();
            if (event.key === 'ArrowLeft') { event.preventDefault(); moveLightbox(-1); }
            if (event.key === 'ArrowRight') { event.preventDefault(); moveLightbox(1); }
        });
    }
})();
