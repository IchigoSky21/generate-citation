document.addEventListener('DOMContentLoaded', () => {

    const btnIEEE         = document.getElementById('btn-ieee');
    const btnAPA          = document.getElementById('btn-apa');
    const btnReset        = document.getElementById('btn-reset');
    const resultCard      = document.getElementById('result-card');
    const outputText      = document.getElementById('output-text');
    const citTypeLabel    = document.getElementById('citation-type-label');
    const btnCopy         = document.getElementById('btn-copy');
    const historyList     = document.getElementById('history-list');
    const historyCount    = document.getElementById('history-count');
    const btnExportBibtex = document.getElementById('btn-export-bibtex');
    const btnExportTxt    = document.getElementById('btn-export-txt');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const btnCopyAll       = document.getElementById('btn-copy-all');
    const historySearchInput = document.getElementById('input-history-search');
    const historySearchEmpty = document.getElementById('history-search-empty');
    const sourceBtns      = document.querySelectorAll('.source-btn');
    const sourceLabelEl   = document.getElementById('source-label');
    const sourceInput     = document.getElementById('input-source');
    const doiInput        = document.getElementById('input-doi-quick');
    const btnDoiFetch     = document.getElementById('btn-doi-fetch');
    const titleSearchInput = document.getElementById('input-title-search');
    const btnTitleSearch   = document.getElementById('btn-title-search');
    const searchResultsEl  = document.getElementById('search-results');
    const searchSourceHint = document.getElementById('search-source-hint');
    const pdfDropzone      = document.getElementById('pdf-dropzone');
    const inputPdfDoi      = document.getElementById('input-pdf-doi');
    const btnImportBibtex  = document.getElementById('btn-import-bibtex');
    const inputImportBibtex = document.getElementById('input-import-bibtex');
    const btnExportBundle  = document.getElementById('btn-export-bundle');
    const btnImportBundle  = document.getElementById('btn-import-bundle');
    const inputImportBundle = document.getElementById('input-import-bundle');

    /* ====================================================
       HTML ESCAPING (XSS PREVENTION)
       Dipakai untuk setiap data dari input user / API eksternal
       sebelum dimasukkan lewat innerHTML.
    ==================================================== */
    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /* ====================================================
       PENYIMPANAN AMAN
       localStorage bisa melempar error (mode privat, cookie diblokir,
       kuota penuh) atau berisi data rusak. Tanpa pembungkus ini, satu
       error saja membuat seluruh aplikasi berhenti berjalan.
    ==================================================== */
    const store = {
        get(key) {
            try { return localStorage.getItem(key); } catch { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); return true; } catch { return false; }
        },
        remove(key) {
            try { localStorage.removeItem(key); } catch { /* abaikan */ }
        },
    };

    function loadHistory() {
        try {
            const data = JSON.parse(store.get('citation_history'));
            if (!Array.isArray(data)) return [];
            // Buang entri yang strukturnya tidak bisa dirender
            return data.filter(i => i && typeof i.text === 'string' && (i.type === 'IEEE' || i.type === 'APA'));
        } catch {
            return [];
        }
    }

    function persistHistory() {
        if (!store.set('citation_history', JSON.stringify(citationHistory))) {
            toast('Riwayat tidak bisa disimpan', 'warning', 5000, 'Penyimpanan browser penuh atau diblokir. Ekspor bundle agar datamu aman.');
        }
    }

    /* ====================================================
       DARK/LIGHT THEME TOGGLE
    ==================================================== */
    const themeToggleBtn   = document.getElementById('btn-theme-toggle');
    const themeIcon        = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;
    const metaThemeColor   = document.getElementById('meta-theme-color');
    const themeVariantBtn  = document.getElementById('btn-theme-variant');
    const themeVariantIcon = themeVariantBtn ? themeVariantBtn.querySelector('i') : null;

    // Ikon menunjukkan tema yang akan dipilih bila diklik (sama seperti bulan/matahari).
    const VARIANT_INFO = {
        default: { name: 'Jurnal Ilmiah', nextIcon: 'bx bxs-tree',         nextLabel: 'Ganti ke tema Hutan Kertas' },
        forest:  { name: 'Hutan Kertas',  nextIcon: 'bx bx-book-bookmark', nextLabel: 'Ganti ke tema Jurnal Ilmiah' },
    };

    // Warna meta theme-color (status bar PWA) per kombinasi varian x mode.
    const THEME_COLORS = {
        default: { light: '#1F3A5F', dark: '#10131A' },
        forest:  { light: '#F3F1E8', dark: '#181C15' },
    };

    function applyMetaThemeColor() {
        if (!metaThemeColor) return;
        const variant = document.documentElement.getAttribute('data-variant') || 'default';
        const mode    = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const colors  = THEME_COLORS[variant] || THEME_COLORS.default;
        metaThemeColor.setAttribute('content', colors[mode]);
    }

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        store.set('app_theme', theme);
        if (themeIcon) themeIcon.className = theme === 'dark' ? 'bx bx-sun' : 'bx bx-moon';
        applyMetaThemeColor();
    }

    function setThemeVariant(variant) {
        if (variant === 'default') {
            document.documentElement.removeAttribute('data-variant');
        } else {
            document.documentElement.setAttribute('data-variant', variant);
        }
        store.set('app_theme_variant', variant);
        const info = VARIANT_INFO[variant] || VARIANT_INFO.default;
        if (themeVariantIcon) themeVariantIcon.className = info.nextIcon;
        if (themeVariantBtn) {
            themeVariantBtn.title = info.nextLabel;
            themeVariantBtn.setAttribute('aria-label', info.nextLabel);
        }
        applyMetaThemeColor();
    }

    const prefersDark  = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const storedTheme  = store.get('app_theme');
    const savedTheme   = (storedTheme === 'dark' || storedTheme === 'light') ? storedTheme : (prefersDark ? 'dark' : 'light');
        const savedVariant = store.get('app_theme_variant') === 'forest' ? 'forest' : 'default';
    setThemeVariant(savedVariant);
    setTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            setTheme(currentTheme === 'light' ? 'dark' : 'light');
        });
    }

    if (themeVariantBtn) {
        themeVariantBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-variant') || 'default';
            const next = current === 'default' ? 'forest' : 'default';
            setThemeVariant(next);
            toast(`Tema: ${VARIANT_INFO[next].name}`, 'info', 1800);
        });
    }

    /* ====================================================
       STATE VARIABLES
    ==================================================== */
    let currentSourceType = 'journal';
    let citationHistory   = loadHistory();
    let ieeeCounter       = Math.max(0, parseInt(store.get('ieee_counter') || '0', 10) || 0);
    let historyFilterText = '';
    let dragSrcIdx         = null;

    /* ====================================================
       CLIPBOARD (dengan cadangan untuk browser/konteks tanpa Clipboard API)
    ==================================================== */
    async function copyText(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch { /* lanjut ke cadangan */ }
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch {
            return false;
        }
    }

    /* ====================================================
       TOAST NOTIFICATION SYSTEM
    ==================================================== */
    function toast(message, type = 'info', duration = 3500, subtitle = '') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.setAttribute('role', 'status');
            container.setAttribute('aria-live', 'polite');
            document.body.appendChild(container);
        }

        const iconMap = {
            success: 'bx bx-check-circle',
            error:   'bx bx-x-circle',
            warning: 'bx bx-error',
            info:    'bx bx-info-circle',
        };

        const el = document.createElement('div');
        el.className = `toast toast-${type}`;
        el.innerHTML = `
            <i class="${iconMap[type] || iconMap.info} toast-icon" aria-hidden="true"></i>
            <div class="toast-body">
                <div class="toast-title">${escapeHtml(message)}</div>
                ${subtitle ? `<div class="toast-sub">${escapeHtml(subtitle)}</div>` : ''}
            </div>
            <button class="toast-close" aria-label="Tutup notifikasi">×</button>
            <div class="toast-progress" style="animation-duration:${duration}ms"></div>
        `;

        container.appendChild(el);

        const dismiss = () => {
            clearTimeout(timer);
            el.classList.add('removing');
            el.addEventListener('animationend', () => el.remove(), { once: true });
        };

        const timer = setTimeout(dismiss, duration);
        el.querySelector('.toast-close').addEventListener('click', dismiss);
        return el;
    }

    /* ====================================================
       CONFIRM DIALOG
    ==================================================== */
    function showConfirm(title, message, confirmLabel = 'Hapus', type = 'danger') {
        return new Promise(resolve => {
            let overlay = document.getElementById('confirm-overlay');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.id = 'confirm-overlay';
                overlay.setAttribute('role', 'dialog');
                overlay.setAttribute('aria-modal', 'true');
                overlay.innerHTML = `
                    <div class="confirm-box">
                        <div class="confirm-header">
                            <div class="confirm-icon-wrap confirm-icon-${type}" id="conf-icon-wrap">
                                <i class="bx bx-trash" id="conf-icon" aria-hidden="true"></i>
                            </div>
                            <div>
                                <div class="confirm-title" id="conf-title"></div>
                                <div class="confirm-message" id="conf-msg"></div>
                            </div>
                        </div>
                        <div class="confirm-divider"></div>
                        <div class="confirm-actions">
                            <button class="btn btn-secondary" id="conf-cancel">Batal</button>
                            <button class="btn btn-danger"    id="conf-ok"></button>
                        </div>
                    </div>
                `;
                document.body.appendChild(overlay);
            }

            const iconWrap = document.getElementById('conf-icon-wrap');
            const icon     = document.getElementById('conf-icon');
            const okBtn    = document.getElementById('conf-ok');
            iconWrap.className = `confirm-icon-wrap confirm-icon-${type}`;
            icon.className = type === 'danger' ? 'bx bx-trash' : 'bx bx-error';
            okBtn.className = type === 'danger' ? 'btn btn-danger' : 'btn btn-primary';

            document.getElementById('conf-title').textContent = title;
            document.getElementById('conf-msg').textContent   = message;
            okBtn.textContent = confirmLabel;

            let closed = false;
            function close(result) {
                if (closed) return;
                closed = true;
                document.removeEventListener('keydown', keyHandler);
                overlay.classList.remove('visible');
                // Fallback timer: transitionend tidak selalu terpicu (reduced motion, tab di latar belakang)
                setTimeout(() => {
                    overlay.style.display = 'none';
                    resolve(result);
                }, 220);
            }

            okBtn.onclick     = () => close(true);
            document.getElementById('conf-cancel').onclick = () => close(false);
            overlay.onclick = e => { if (e.target === overlay) close(false); };

            const keyHandler = e => {
                if (e.key === 'Escape') close(false);
                if (e.key === 'Enter' && document.activeElement !== document.getElementById('conf-cancel')) {
                    e.preventDefault();
                    close(true);
                }
            };
            document.addEventListener('keydown', keyHandler);

            overlay.style.display = 'flex';
            requestAnimationFrame(() => overlay.classList.add('visible'));
            okBtn.focus();
        });
    }

    /* ====================================================
       SOURCE TYPE CONFIGURATION
    ==================================================== */
    const sourceConfig = {
        journal:    { label: 'Nama Jurnal',                        placeholder: 'Contoh: IEEE Transactions on Neural Networks' },
        book:       { label: 'Nama Penerbit (Publisher)',          placeholder: 'Contoh: Springer, O\'Reilly, Gramedia' },
        conference: { label: 'Nama Konferensi / Prosiding',        placeholder: 'Contoh: International Conference on Machine Learning (ICML)' },
        website:    { label: 'Nama Situs / Organisasi (Opsional)', placeholder: 'Contoh: Towards Data Science, Medium' },
        thesis:     { label: 'Nama Universitas',                   placeholder: 'Contoh: Binus University, Universitas Indonesia' },
    };

    sourceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sourceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentSourceType = btn.dataset.type;
            updateFormFields();
        });
    });

    function updateFormFields() {
        const cfg = sourceConfig[currentSourceType];
        sourceLabelEl.textContent = cfg.label;
        sourceInput.placeholder   = cfg.placeholder;
        document.querySelectorAll('.optional-fields').forEach(el => el.classList.add('hidden'));
        const target = document.getElementById(`fields-${currentSourceType}`);
        if (target) target.classList.remove('hidden');
        if (searchSourceHint) {
            searchSourceHint.textContent = currentSourceType === 'book'
                ? 'Mencari via Google Books (buku).'
                : 'Mencari via CrossRef (jurnal/artikel).';
        }
    }

    /* ====================================================
       TEXT FORMATTERS
    ==================================================== */
    // Kata sambung yang tetap huruf kecil di nama jurnal/penerbit (kecuali di awal)
    const SMALL_WORDS = new Set(['of','and','the','in','on','for','to','a','an','at','by','or','dan','di','ke','untuk','dengan','pada','dari','yang','atau']);
    // Partikel nama keluarga: "Jan van der Berg" -> Berg, J. (bukan "Berg, J. V. D.")
    const NAME_PARTICLES = new Set(['van','von','der','den','de','di','da','du','del','della','la','le','bin','binti','ibn','al','el','st','ter','ten']);

    const hasUpperInside = w => /\p{Lu}/u.test(w.slice(1));   // BERT, IEEE, iPhone, McDonald
    const capFirst       = w => w ? w.charAt(0).toUpperCase() + w.slice(1) : w;

    // "real-time Systems" -> "Real-time Systems"; singkatan seperti IEEE dan ACM dipertahankan.
    // Jika seluruh teks huruf besar (JURNAL TEKNOLOGI), semua kata diperlakukan biasa.
    function toTitleCase(s) {
        if (!s) return s;
        const allCaps = s === s.toUpperCase() && s !== s.toLowerCase();
        let startOfPhrase = true;   // awal teks atau setelah tanda titik dua
        return s.split(/(\s+)/).map(tok => {
            if (!tok.trim()) return tok;
            const lower = tok.toLowerCase();
            const isStart = startOfPhrase;
            startOfPhrase = /[:?!]$/.test(tok);
            if (!allCaps && hasUpperInside(tok)) return tok;
            if (!isStart && SMALL_WORDS.has(lower)) return lower;
            return capFirst(lower);
        }).join('');
    }

    // Judul gaya kalimat: hanya huruf pertama (dan setelah ":") kapital.
    // - Singkatan dan kata dengan huruf kapital di tengah (NLP, BERT, iPhone) dipertahankan.
    // - Jika judul sudah gaya kalimat (huruf kapital hanya di sebagian kecil kata, mis. nama kota),
    //   kapitalisasi aslinya dihormati. Jika judul ditulis Title Case, kata biasa diturunkan.
    function toSentenceCase(s) {
        if (!s) return s;
        const words = s.split(/\s+/).filter(Boolean);
        const candidates = words.slice(1).filter(w => w.length > 3 && /^\p{L}/u.test(w));
        const capitalized = candidates.filter(w => /^\p{Lu}/u.test(w)).length;
        const looksTitleCase = candidates.length > 0 && capitalized / candidates.length >= 0.5;
        const allCaps = s === s.toUpperCase() && s !== s.toLowerCase();
        let afterColon = true;
        return s.split(/(\s+)/).map(tok => {
            if (!tok.trim()) return tok;
            let out = tok;
            if (allCaps || looksTitleCase) {
                if (allCaps || (!hasUpperInside(tok) && tok !== 'I')) out = tok.toLowerCase();
            }
            if (afterColon) out = capFirst(out);
            afterColon = /[:?!]$/.test(tok);
            return out;
        }).join('');
    }

    // Tambahkan titik hanya bila belum diakhiri titik ("Santoso, B." + "." = "Santoso, B.." salah)
    const withPeriod = s => /[.!?]$/.test(s) ? s : s + '.';

    // Rentang halaman: "100-110" -> "100–110"; satu halaman memakai "p." bukan "pp."
    const normalizePages = p => p.replace(/(\w)\s*[-\u2010-\u2013]+\s*(\w)/g, '$1\u2013$2');
    const pagesLabel     = p => /[\u2013,]/.test(p) ? `pp. ${p}` : `p. ${p}`;

    function formatInitials(givenParts) {
        return givenParts.map(p => {
            // Sudah berupa inisial ("J." atau "J.K."): pertahankan seluruh huruf
            if (/^(\p{L}\.)+$/u.test(p)) return p.replace(/\./g, '. ').trim();
            // Nama bertanda hubung: Jean-Pierre -> J.-P.
            return p.split('-').filter(Boolean).map(x => x.charAt(0).toUpperCase() + '.').join('-');
        }).join(' ');
    }

    function normalizeNamePart(w) {
        // Biarkan campuran huruf besar/kecil (McDonald, O'Brien); rapikan jika semua kecil atau semua besar
        if (w === w.toLowerCase() || w === w.toUpperCase()) {
            return w.toLowerCase().replace(/(^|[-'\u2019])(\p{L})/gu, (m, sep, ch) => sep + ch.toUpperCase());
        }
        return w;
    }

    function formatPersonName(fullName, style) {
        const parts = fullName.trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return '';
        if (parts.length < 2) return normalizeNamePart(parts[0]);
        let lastStart = parts.length - 1;
        while (lastStart > 1 && NAME_PARTICLES.has(parts[lastStart - 1].toLowerCase())) lastStart--;
        const last = parts.slice(lastStart).map(w =>
            (NAME_PARTICLES.has(w.toLowerCase()) && w === w.toLowerCase()) ? w : normalizeNamePart(w)
        ).join(' ');
        const initials = formatInitials(parts.slice(0, lastStart));
        return style === 'apa' ? `${last}, ${initials}` : `${initials} ${last}`;
    }
    const ieeeName = fullName => formatPersonName(fullName, 'ieee');
    const apaName  = fullName => formatPersonName(fullName, 'apa');

    // Pemisah penulis: koma, "and", "dan", "&", atau titik koma.
    // Jika memakai titik koma, setiap penulis boleh ditulis "Keluarga, Nama".
    function parseAuthorList(str) {
        if (str.includes(';')) {
            return str.split(';').map(a => a.trim()).filter(Boolean).map(a => {
                const m = a.match(/^([^,]+),\s*(.+)$/);
                return m ? `${m[2]} ${m[1]}` : a;
            });
        }
        return str.split(/\s*,\s*|\s+(?:and|dan|&)\s+/).map(a => a.trim()).filter(Boolean);
    }

    function formatIEEEAuthors(str, isOrg) {
        if (isOrg) return str.trim();
        const list = parseAuthorList(str).map(ieeeName);
        if (list.length > 6) return `${list[0]} et al.`;
        if (list.length === 1) return list[0];
        if (list.length === 2) return `${list[0]} and ${list[1]}`;
        return list.slice(0, -1).join(', ') + ', and ' + list[list.length - 1];
    }

    function formatAPAAuthors(str, isOrg) {
        if (isOrg) return str.trim();
        const list = parseAuthorList(str).map(apaName);
        if (list.length === 1) return list[0];
        if (list.length === 2) return `${list[0]}, & ${list[1]}`;
        if (list.length <= 20) return list.slice(0, -1).join(', ') + ', & ' + list[list.length - 1];
        return list.slice(0, 19).join(', ') + ', . . . ' + list[list.length - 1];
    }

    /* ====================================================
       FORM DATA & VALIDASI
    ==================================================== */
    function getVal(id) {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
    }

    function getRaw() {
        return {
            author:       getVal('input-author'),
            isOrgAuthor:  document.getElementById('input-org-author')?.checked || false,
            title:        getVal('input-title'),
            year:         getVal('input-year'),
            source:       getVal('input-source'),
            volume:       getVal('input-volume'),
            issue:        getVal('input-issue'),
            pages:        getVal('input-pages'),
            url:          getVal('input-url'),
            city:         getVal('input-city'),
            edition:      getVal('input-edition'),
            confLocation: getVal('input-conf-location'),
            confPages:    getVal('input-conf-pages'),
            confUrl:      getVal('input-conf-url'),
            webUrl:       getVal('input-web-url'),
            accessDate:   getVal('input-access-date'),
            thesisType:   getVal('input-thesis-type') || 'Skripsi',
            thesisUrl:    getVal('input-thesis-url'),
        };
    }

    /* ====================================================
       VALIDASI INLINE (highlight field + pesan di bawahnya)
    ==================================================== */
    function fieldErrorEl(inputEl) {
        let msg = inputEl.parentElement.querySelector('.field-error-msg');
        if (!msg) {
            msg = document.createElement('div');
            msg.className = 'field-error-msg';
            inputEl.insertAdjacentElement('afterend', msg);
        }
        return msg;
    }

    function setFieldError(id, message) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.add('input-error');
        const msg = fieldErrorEl(el);
        msg.textContent = message;
        msg.classList.add('visible');
    }

    function clearFieldError(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('input-error');
        const msg = el.parentElement.querySelector('.field-error-msg');
        if (msg) msg.classList.remove('visible');
    }

    function clearAllFieldErrors() {
        ['input-author', 'input-title', 'input-year', 'input-source', 'input-web-url'].forEach(clearFieldError);
    }

    document.querySelectorAll('#citation-form input, #citation-form select').forEach(el => {
        el.addEventListener('input', () => clearFieldError(el.id));
    });

    function validate(raw) {
        clearAllFieldErrors();
        let firstInvalidId = null;
        const fail = (id, message) => {
            setFieldError(id, message);
            if (!firstInvalidId) firstInvalidId = id;
        };

        if (!raw.author) fail('input-author', 'Kolom Penulis wajib diisi.');
        if (!raw.title) fail('input-title', 'Kolom Judul wajib diisi.');
        if (!raw.year) {
            fail('input-year', 'Kolom Tahun wajib diisi.');
        } else {
            const y = parseInt(raw.year);
            if (isNaN(y) || y < 1900 || y > 2099) fail('input-year', 'Tahun harus antara 1900–2099.');
        }
        if (!raw.source && currentSourceType !== 'website') {
            fail('input-source', `Kolom "${sourceConfig[currentSourceType].label}" wajib diisi.`);
        }
        if (currentSourceType === 'website' && !raw.webUrl) {
            fail('input-web-url', 'URL wajib diisi untuk sumber jenis Website.');
        }

        if (firstInvalidId) {
            toast('Periksa kembali isian form', 'error', 4000, 'Ada kolom wajib yang belum lengkap atau tidak valid.');
            const el = document.getElementById(firstInvalidId);
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
            return false;
        }
        return true;
    }

    /* ====================================================
       CITATION BUILDERS
    ==================================================== */
    // "2" -> "2nd", "Second ed." -> "Second"
    function formatEdition(ed) {
        const e = String(ed || '').trim().replace(/\s*(ed\.?|edition|edisi)$/i, '').trim();
        if (/^\d+$/.test(e)) {
            const n = parseInt(e, 10), t = n % 100;
            const suffix = (t >= 11 && t <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
            return `${n}${suffix}`;
        }
        return e;
    }

    const startsWithProceedings = s => /^(proc\.|proceedings)/i.test(s.trim());

    function formatAccessDate(iso) {
        const d = new Date(iso + 'T00:00:00');
        if (isNaN(d.getTime())) return '';
        const mon = ['Jan.','Feb.','Mar.','Apr.','May','Jun.','Jul.','Aug.','Sep.','Oct.','Nov.','Dec.'][d.getMonth()];
        return `${d.getDate()} ${mon} ${d.getFullYear()}`;
    }

    function buildIEEE(raw, num, sourceType = currentSourceType) {
        const author = formatIEEEAuthors(raw.author || '', raw.isOrgAuthor);
        const source = toTitleCase(raw.source || '');
        const title  = raw.title || '';
        switch (sourceType) {
            case 'journal': {
                let c = `[${num}] ${author}, "${toSentenceCase(title)}," ${source}`;
                if (raw.volume) c += `, vol. ${raw.volume}`;
                if (raw.issue)  c += `, no. ${raw.issue}`;
                if (raw.pages)  c += `, ${pagesLabel(normalizePages(raw.pages))}`;
                c += `, ${raw.year}.`;
                if (raw.url)    c += ` Available: ${raw.url}`;
                return c;
            }
            case 'book': {
                let c = `[${num}] ${author}, ${toTitleCase(title)}`;
                const ed = formatEdition(raw.edition);
                c += ed ? `, ${ed} ed.` : '.';
                if (raw.city && source) c += ` ${raw.city}: ${source}`;
                else if (source)        c += ` ${source}`;
                c += `, ${raw.year}.`;
                return c;
            }
            case 'conference': {
                const proc = startsWithProceedings(source) ? source : `Proc. ${source}`;
                let c = `[${num}] ${author}, "${toSentenceCase(title)}," in ${proc}`;
                if (raw.confLocation) c += `, ${raw.confLocation}`;
                c += `, ${raw.year}`;
                if (raw.confPages) c += `, ${pagesLabel(normalizePages(raw.confPages))}`;
                c += `.`;
                if (raw.confUrl) c += ` Available: ${raw.confUrl}`;
                return c;
            }
            case 'website': {
                let c = `[${num}] ${author}, "${toSentenceCase(title)},"`;
                if (source) c += ` ${source},`;
                c += ` ${raw.year}. [Online]. Available: ${raw.webUrl}`;
                const accessed = raw.accessDate ? formatAccessDate(raw.accessDate) : '';
                if (accessed) c += ` [Accessed: ${accessed}]`;
                return c;
            }
            case 'thesis': {
                let c = `[${num}] ${author}, "${toSentenceCase(title)}," ${raw.thesisType || 'Skripsi'}, ${source}, ${raw.year}.`;
                if (raw.thesisUrl) c += ` Available: ${raw.thesisUrl}`;
                return c;
            }
        }
        return '';
    }

    function buildAPA(raw, sourceType = currentSourceType) {
        const author = withPeriod(formatAPAAuthors(raw.author || '', raw.isOrgAuthor));
        const source = toTitleCase(raw.source || '');
        const title  = withPeriod(toSentenceCase(raw.title || ''));
        switch (sourceType) {
            case 'journal': {
                let c = `${author} (${raw.year}). ${title} ${source}`;
                if (raw.volume && raw.issue) c += `, ${raw.volume}(${raw.issue})`;
                else if (raw.volume)         c += `, ${raw.volume}`;
                if (raw.pages) c += `, ${normalizePages(raw.pages)}`;
                c += `.`;
                if (raw.url) c += ` ${raw.url}`;
                return c;
            }
            case 'book': {
                const ed = formatEdition(raw.edition);
                const bookTitle = toSentenceCase(raw.title || '').replace(/[.]+$/, '');
                let c = `${author} (${raw.year}). ${bookTitle}`;
                if (ed) c += ` (${ed} ed.)`;
                c += `.`;
                if (source) c += ` ${source}.`;
                return c;
            }
            case 'conference': {
                const proc = startsWithProceedings(source) ? source : `Proceedings of ${source}`;
                let c = `${author} (${raw.year}). ${title} In ${proc}`;
                if (raw.confPages) c += ` (${raw.confPages.includes('-') || raw.confPages.includes('\u2013') ? 'pp.' : 'p.'} ${normalizePages(raw.confPages)})`;
                c += `.`;
                if (raw.confUrl) c += ` ${raw.confUrl}`;
                return c;
            }
            case 'website': {
                let c = `${author} (${raw.year}). ${title}`;
                if (source) c += ` ${withPeriod(source)}`;
                c += ` ${raw.webUrl}`;
                return c;
            }
            case 'thesis': {
                const thesisTitle = toSentenceCase(raw.title || '').replace(/[.]+$/, '');
                let c = `${author} (${raw.year}). ${thesisTitle} [${raw.thesisType || 'Skripsi'}, ${source}].`;
                if (raw.thesisUrl) c += ` ${raw.thesisUrl}`;
                return c;
            }
        }
        return '';
    }

    /* ====================================================
       GENERATE BUTTONS
    ==================================================== */
    function setBtnActiveFormat(activeBtn) {
        btnIEEE.classList.remove('active-format');
        btnAPA.classList.remove('active-format');
        activeBtn.classList.add('active-format');
    }

    btnIEEE.addEventListener('click', () => {
        const raw = getRaw();
        if (!validate(raw)) return;
        ieeeCounter++;
        store.set('ieee_counter', String(ieeeCounter));
        const text = buildIEEE(raw, ieeeCounter);
        displayResult(text, 'IEEE');
        saveHistory(text, 'IEEE', raw, currentSourceType, ieeeCounter);
        setBtnActiveFormat(btnIEEE);
    });

    btnAPA.addEventListener('click', () => {
        const raw = getRaw();
        if (!validate(raw)) return;
        const text = buildAPA(raw);
        displayResult(text, 'APA');
        saveHistory(text, 'APA', raw, currentSourceType, null);
        setBtnActiveFormat(btnAPA);
    });

    btnReset.addEventListener('click', () => {
        document.getElementById('citation-form').reset();
        if (doiInput) doiInput.value = '';
        sourceBtns.forEach(b => {
            b.classList.remove('active');
            if (b.dataset.type === 'journal') b.classList.add('active');
        });
        currentSourceType = 'journal';
        updateFormFields();
        clearAllFieldErrors();
        resultCard.classList.add('hidden');
        btnIEEE.classList.remove('active-format');
        btnAPA.classList.remove('active-format');
    });

    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            btnIEEE.click();
        }
    });

    /* ====================================================
       DOI AUTO-FETCH
    ==================================================== */
    btnDoiFetch.addEventListener('click', fetchDOI);
    doiInput.addEventListener('keydown', e => { if (e.key === 'Enter') fetchDOI(); });

    // Metadata CrossRef sering memuat tag (<i>, <sub>, jats:...) dan entitas HTML
    function cleanText(str) {
        return String(str || '')
            .replace(/<[^>]*>/g, '')
            .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
            .replace(/\s+/g, ' ')
            .trim();
    }

    function workAuthors(m) {
        const list = m.author || [];
        const names = list.map(a => a.name ? cleanText(a.name) : [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean);
        const allOrg = list.length > 0 && list.every(a => a.name && !a.family);
        return { text: names.join(', '), allOrg };
    }

    function workYear(m) {
        const parts = (m.issued || m.published || m['published-print'] || m['published-online'] || {})['date-parts']?.[0]?.[0];
        return parts || '';
    }

    function normalizeDoiUrl(url) {
        return String(url || '').replace(/^http:\/\/(dx\.)?doi\.org\//i, 'https://doi.org/');
    }

    function applyWorkToForm(m) {
        const { text: authors, allOrg } = workAuthors(m);
        const typeMap  = { 'journal-article':'journal','book':'book','monograph':'book','edited-book':'book','proceedings-article':'conference','dissertation':'thesis' };
        const detected = typeMap[m.type] || 'journal';
        const container = cleanText((m['container-title'] || [''])[0]);
        const source   = detected === 'book' ? cleanText(m.publisher || container)
                       : detected === 'thesis' ? cleanText(m.institution?.[0]?.name || m.publisher || container)
                       : container || cleanText(m.event?.name || '');
        const url = normalizeDoiUrl(m.URL);

        // Kosongkan field khusus tipe lain agar data lama tidak terbawa ke sitasi baru
        ['input-volume','input-issue','input-pages','input-url','input-city','input-edition',
         'input-conf-location','input-conf-pages','input-conf-url','input-thesis-url'].forEach(id => {
            const el = document.getElementById(id); if (el) el.value = '';
        });

        document.getElementById('input-author').value = authors;
        document.getElementById('input-title').value  = cleanText((m.title || [''])[0]);
        document.getElementById('input-year').value   = workYear(m);
        document.getElementById('input-source').value = source;
        const orgBox = document.getElementById('input-org-author');
        if (orgBox) orgBox.checked = allOrg;
        clearAllFieldErrors();

        sourceBtns.forEach(b => { b.classList.remove('active'); if (b.dataset.type === detected) b.classList.add('active'); });
        currentSourceType = detected;
        updateFormFields();

        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
        if (detected === 'conference') {
            setVal('input-conf-pages', m.page || '');
            setVal('input-conf-url', url);
            setVal('input-conf-location', cleanText(m.event?.location || ''));
        } else if (detected === 'thesis') {
            setVal('input-thesis-url', url);
        } else if (detected === 'book') {
            setVal('input-edition', m['edition-number'] ? String(m['edition-number']) : '');
        } else {
            setVal('input-volume', m.volume || '');
            setVal('input-issue',  m.issue  || '');
            setVal('input-pages',  m.page   || '');
            setVal('input-url',    url);
        }
    }

    async function fetchDOI() {
        let val = doiInput.value.trim();
        if (!val) {
            toast('Kolom DOI kosong!', 'warning', 3000, 'Tempel kode DOI terlebih dahulu lalu coba lagi.');
            doiInput.focus();
            return;
        }
        val = val.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').trim();

        btnDoiFetch.innerHTML = '<i class=\'bx bx-loader-alt bx-spin\'></i> Memuat...';
        btnDoiFetch.disabled  = true;

        try {
            const controller = new AbortController();
            const timeoutId  = setTimeout(() => controller.abort(), 10000);
            let res;
            try {
                res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(val)}`, { signal: controller.signal });
            } finally {
                clearTimeout(timeoutId);
            }
            if (res.status === 404) {
                toast('DOI tidak ditemukan', 'warning', 5000, 'Periksa lagi penulisan DOI. Contoh yang benar: 10.1109/ACCESS.2020.1234567');
                btnDoiFetch.innerHTML = '<i class=\'bx bx-bolt-circle\'></i> Auto-Fill';
                btnDoiFetch.disabled = false;
                return;
            }
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const { message: m } = await res.json();

            applyWorkToForm(m);

            btnDoiFetch.innerHTML = '<i class=\'bx bx-check\'></i> Berhasil!';
            toast('Data DOI berhasil dimuat!', 'success', 3000, `${cleanText((m.title || [''])[0]).slice(0, 60)}...`);
            setTimeout(() => { btnDoiFetch.innerHTML = '<i class=\'bx bx-bolt-circle\'></i> Auto-Fill'; }, 2500);

        } catch (err) {
            if (err.name === 'AbortError') {
                toast('Waktu permintaan habis', 'error', 5000, 'Server DOI tidak merespons dalam 10 detik. Coba lagi.');
            } else {
                toast('Gagal memuat data DOI', 'error', 5000, 'Pastikan DOI valid dan koneksi internet tersedia.');
            }
            btnDoiFetch.innerHTML = '<i class=\'bx bx-bolt-circle\'></i> Auto-Fill';
        }
        btnDoiFetch.disabled = false;
    }

    /* ====================================================
       PDF DROP ZONE — deteksi DOI otomatis dari file PDF
       Memuat pdf.js secara lazy (hanya saat dibutuhkan) dari CDN.
    ==================================================== */
    const DOI_REGEX = /\b10\.\d{4,9}\/[^\s"'<>]+/;
    let pdfjsLoadPromise = null;

    function loadPdfJs() {
        if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
        if (pdfjsLoadPromise) return pdfjsLoadPromise;
        pdfjsLoadPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js';
            script.onload = () => {
                if (!window.pdfjsLib) { reject(new Error('pdf.js gagal dimuat')); return; }
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
                resolve(window.pdfjsLib);
            };
            script.onerror = () => reject(new Error('pdf.js gagal dimuat dari CDN'));
            document.head.appendChild(script);
        });
        return pdfjsLoadPromise;
    }

    function cleanDoiMatch(raw) {
        // Buang tanda baca penutup yang biasa ikut ter-capture di akhir kalimat/PDF (.,);])
        return raw.replace(/[.,;:)\]]+$/, '');
    }

    async function extractDoiFromPdf(file) {
        const pdfjsLib = await loadPdfJs();
        const buf = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buf }).promise;

        try {
            const meta = await doc.getMetadata();
            const metaStr = JSON.stringify(meta?.info || {}) + JSON.stringify(meta?.metadata?.getAll?.() || {});
            const metaMatch = metaStr.match(DOI_REGEX);
            if (metaMatch) return cleanDoiMatch(metaMatch[0]);
        } catch { /* metadata tidak wajib ada; lanjut cek isi teks */ }

        const pagesToScan = Math.min(doc.numPages, 3);
        for (let p = 1; p <= pagesToScan; p++) {
            const page = await doc.getPage(p);
            const content = await page.getTextContent();
            const text = content.items.map(it => it.str).join(' ');
            const match = text.match(DOI_REGEX);
            if (match) return cleanDoiMatch(match[0]);
        }
        return null;
    }

    async function handlePdfFile(file) {
        if (!file || !(file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''))) {
            toast('File harus berformat PDF', 'warning', 3500, 'Coba seret file dengan ekstensi .pdf.');
            return;
        }
        pdfDropzone.classList.add('dropzone-loading');
        pdfDropzone.querySelector('span').textContent = 'Membaca PDF & mencari DOI...';
        try {
            const doi = await extractDoiFromPdf(file);
            if (!doi) {
                toast('DOI tidak ditemukan di PDF', 'warning', 5000, 'Coba salin DOI secara manual dari halaman pertama jurnal, lalu tempel di kolom Auto-Fill.');
                return;
            }
            doiInput.value = doi;
            toast('DOI ditemukan di PDF!', 'info', 3000, doi);
            await fetchDOI();
        } catch (err) {
            toast('Gagal membaca file PDF', 'error', 5000, 'File mungkin rusak, terenkripsi, atau berupa hasil scan (gambar) tanpa lapisan teks.');
        } finally {
            pdfDropzone.classList.remove('dropzone-loading');
            pdfDropzone.querySelector('span').innerHTML = 'Seret file PDF ke sini untuk deteksi DOI otomatis, atau <u>klik untuk memilih file</u>';
        }
    }

    pdfDropzone.addEventListener('click', () => inputPdfDoi.click());
    pdfDropzone.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputPdfDoi.click(); }
    });
    inputPdfDoi.addEventListener('change', () => {
        const file = inputPdfDoi.files[0];
        inputPdfDoi.value = '';
        if (file) handlePdfFile(file);
    });

    ['dragenter', 'dragover'].forEach(evt => {
        pdfDropzone.addEventListener(evt, e => {
            e.preventDefault(); e.stopPropagation();
            pdfDropzone.classList.add('dropzone-active');
        });
    });
    ['dragleave', 'dragend'].forEach(evt => {
        pdfDropzone.addEventListener(evt, e => {
            e.preventDefault(); e.stopPropagation();
            pdfDropzone.classList.remove('dropzone-active');
        });
    });
    pdfDropzone.addEventListener('drop', e => {
        e.preventDefault(); e.stopPropagation();
        pdfDropzone.classList.remove('dropzone-active');
        const file = e.dataTransfer?.files?.[0];
        if (file) handlePdfFile(file);
    });

    /* ====================================================
       TITLE / KEYWORD SEARCH (CrossRef)
    ==================================================== */
    let searchAbortController = null;
    let searchDebounceTimer   = null;
    let lastSearchResults     = [];

    function hideSearchResults() {
        searchResultsEl.innerHTML = '';
        searchResultsEl.classList.add('hidden');
    }

    function renderSearchState(state, payload) {
        if (state === 'loading') {
            searchResultsEl.innerHTML = `<div class="search-result-loading"><i class='bx bx-loader-alt bx-spin'></i> Mencari...</div>`;
        } else if (state === 'empty') {
            searchResultsEl.innerHTML = `<div class="search-result-empty">Tidak ada hasil ditemukan. Coba kata kunci lain.</div>`;
        } else if (state === 'error') {
            searchResultsEl.innerHTML = `<div class="search-result-empty">${escapeHtml(payload || 'Gagal memuat hasil pencarian.')}</div>`;
        } else if (state === 'results') {
            lastSearchResults = payload;
            searchResultsEl.innerHTML = payload.map((m, idx) => {
                const title   = cleanText((m.title || ['(Tanpa judul)'])[0]) || '(Tanpa judul)';
                const authors = (m.author || []).slice(0, 3).map(a => a.name ? cleanText(a.name) : [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean).join(', ');
                const authorsSuffix = (m.author || []).length > 3 ? ' et al.' : '';
                const year    = workYear(m) || 's.a.';
                const journal = cleanText((m['container-title'] || [''])[0]);
                const metaParts = [authors ? `${authors}${authorsSuffix}` : null, year, journal].filter(Boolean);
                return `
                    <button type="button" class="search-result-item" role="option" data-idx="${idx}">
                        <div class="search-result-title">${escapeHtml(title)}</div>
                        <div class="search-result-meta">${escapeHtml(metaParts.join(' · '))}</div>
                    </button>`;
            }).join('');
        }
        searchResultsEl.classList.remove('hidden');
    }

    async function fetchCrossrefWorks(query, signal) {
        const url = `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(query)}&rows=6`;
        const res = await fetch(url, { signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data?.message?.items || [];
    }

    function googleBookToWorkShape(gb) {
        const vi = gb.volumeInfo || {};
        const author = (vi.authors || []).map(full => {
            const parts  = full.trim().split(/\s+/);
            const family = parts.length > 1 ? parts.pop() : full.trim();
            const given  = parts.join(' ');
            return { given, family };
        });
        const yearMatch = (vi.publishedDate || '').match(/\d{4}/);
        return {
            title: [vi.subtitle ? `${vi.title || ''}: ${vi.subtitle}` : (vi.title || '')],
            author,
            published: { 'date-parts': [[yearMatch ? parseInt(yearMatch[0], 10) : '']] },
            'container-title': [vi.publisher || ''],
            type: 'book',
            URL: vi.infoLink || vi.canonicalVolumeLink || '',
        };
    }

    async function fetchGoogleBooks(query, signal) {
        const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=6`;
        const res = await fetch(url, { signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return (data.items || []).map(googleBookToWorkShape);
    }

    async function searchByTitle(query) {
        if (searchAbortController) searchAbortController.abort();
        const controller = new AbortController();
        searchAbortController = controller;
        let timedOut = false;
        const timeoutId = setTimeout(() => { timedOut = true; controller.abort(); }, 10000);

        renderSearchState('loading');

        try {
            const items = currentSourceType === 'book'
                ? await fetchGoogleBooks(query, controller.signal)
                : await fetchCrossrefWorks(query, controller.signal);
            if (controller !== searchAbortController) return;   // sudah digantikan pencarian yang lebih baru
            if (!items.length) renderSearchState('empty');
            else renderSearchState('results', items);
        } catch (err) {
            if (controller !== searchAbortController) return;   // dibatalkan oleh pencarian berikutnya
            if (err.name === 'AbortError' && timedOut) {
                renderSearchState('error', 'Waktu pencarian habis. Coba lagi beberapa saat.');
            } else {
                renderSearchState('error', 'Gagal memuat hasil. Periksa koneksi internet Anda.');
            }
        } finally {
            clearTimeout(timeoutId);
        }
    }

    function runTitleSearch() {
        const query = titleSearchInput.value.trim();
        if (!query) {
            toast('Kolom pencarian kosong!', 'warning', 3000, 'Masukkan judul atau kata kunci terlebih dahulu.');
            titleSearchInput.focus();
            return;
        }
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchByTitle(query);
    }

    btnTitleSearch.addEventListener('click', runTitleSearch);

    titleSearchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); runTitleSearch(); }
        if (e.key === 'Escape') hideSearchResults();
    });

    // Live search dengan debounce saat mengetik (min. 4 karakter)
    titleSearchInput.addEventListener('input', () => {
        const query = titleSearchInput.value.trim();
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        if (query.length < 4) { hideSearchResults(); return; }
        searchDebounceTimer = setTimeout(() => searchByTitle(query), 500);
    });

    searchResultsEl.addEventListener('click', e => {
        const btn = e.target.closest('.search-result-item');
        if (!btn) return;
        const item = lastSearchResults[Number(btn.dataset.idx)];
        if (!item) return;
        applyWorkToForm(item);
        hideSearchResults();
        titleSearchInput.value = cleanText((item.title || [''])[0]);
        toast('Data sitasi berhasil dimuat!', 'success', 3000, `${cleanText((item.title || [''])[0]).slice(0, 60)}...`);
    });

    document.addEventListener('click', e => {
        if (!searchResultsEl.classList.contains('hidden') &&
            !searchResultsEl.contains(e.target) &&
            e.target !== titleSearchInput && e.target !== btnTitleSearch) {
            hideSearchResults();
        }
    });

    /* ====================================================
       HISTORY MANAGEMENT
    ==================================================== */
    function saveHistory(text, type, rawData, sourceType, ieeeNum) {
        citationHistory.unshift({ id: Date.now(), text, type, rawData, sourceType, ieeeNum });
        persistHistory();
        renderHistory();
        updateHistoryCount();
    }

    function matchesHistoryFilter(item, needle) {
        if (!needle) return true;
        const haystack = [
            item.text,
            item.rawData?.author,
            item.rawData?.title,
            item.rawData?.year,
        ].filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(needle);
    }

    function renderHistory() {
        historyList.innerHTML = '';
        if (!citationHistory.length) {
            historyList.innerHTML = '<p class="text-muted" style="text-align:center;padding:20px;">Belum ada riwayat sitasi.</p>';
            if (historySearchEmpty) historySearchEmpty.classList.add('hidden');
            return;
        }

        const needle = historyFilterText.trim().toLowerCase();
        const visibleEntries = citationHistory
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => matchesHistoryFilter(item, needle));

        if (historySearchEmpty) historySearchEmpty.classList.toggle('hidden', visibleEntries.length > 0 || !needle);

        if (!visibleEntries.length) return;

        const rows = visibleEntries.map(({ item, idx }, pos) => {
            const isFirst = pos === 0, isLast = pos === visibleEntries.length - 1;
            const isIEEE   = item.type === 'IEEE';
            const badgeColor = isIEEE ? 'var(--color-info)' : 'var(--color-success)';
            const numLabel = isIEEE && item.ieeeNum
                ? `<span style="color:var(--color-success);font-size:0.9rem;font-weight:700;">[${escapeHtml(item.ieeeNum)}]</span>` : '';
            return `
                <div class="history-item" draggable="true" data-idx="${idx}">
                    <i class='bx bx-grid-vertical history-drag-handle' title="Seret untuk mengubah urutan" aria-hidden="true"></i>
                    <div style="flex:1;min-width:0;">
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                            <span class="history-badge" style="color:${badgeColor};border-color:${badgeColor};">${escapeHtml(item.type)}</span>
                            ${numLabel}
                            <span style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(getSourceTypeLabel(item.sourceType))}</span>
                        </div>
                        <p class="history-text" id="hist-text-${idx}">${escapeHtml(item.text)}</p>
                    </div>
                    <div class="history-actions">
                        <button class="btn icon-btn" onclick="moveHistory(${idx}, -1)" title="Naikkan" aria-label="Naikkan urutan"${isFirst ? ' disabled' : ''}><i class='bx bx-chevron-up'></i></button>
                        <button class="btn icon-btn" onclick="moveHistory(${idx}, 1)" title="Turunkan" aria-label="Turunkan urutan"${isLast ? ' disabled' : ''}><i class='bx bx-chevron-down'></i></button>
                        <button class="btn icon-btn" onclick="copyHistory(${idx})" title="Salin" aria-label="Salin sitasi"><i class='bx bx-copy'></i></button>
                        <button class="btn icon-btn" onclick="deleteHistory(${idx})" title="Hapus" aria-label="Hapus sitasi" style="color:var(--color-error);border-color:var(--color-error);"><i class='bx bx-trash'></i></button>
                    </div>
                </div>`;
        });
        historyList.innerHTML = rows.join('');
        attachHistoryDragEvents();
    }

    /* ====================================================
       DRAG-REORDER RIWAYAT
       Menukar posisi item di citationHistory, lalu menomori
       ulang nomor IEEE sesuai urutan baru.
    ==================================================== */
    function renumberIeee() {
        let n = 0;
        // Nomor IEEE mengikuti urutan tampil dari yang terlama ke terbaru,
        // konsisten dengan counter yang terus bertambah saat sitasi baru dibuat.
        [...citationHistory].reverse().forEach(item => {
            if (item.type === 'IEEE') {
                n++;
                item.ieeeNum = n;
                // Bangun ulang teks agar nomor [n] di dalam sitasi ikut berubah
                if (item.rawData) item.text = buildIEEE(item.rawData, n, item.sourceType);
            }
        });
        ieeeCounter = n;
        store.set('ieee_counter', String(ieeeCounter));
    }

    function attachHistoryDragEvents() {
        const items = historyList.querySelectorAll('.history-item');
        items.forEach(el => {
            el.addEventListener('dragstart', e => {
                dragSrcIdx = Number(el.dataset.idx);
                el.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });
            el.addEventListener('dragend', () => {
                el.classList.remove('dragging');
                historyList.querySelectorAll('.history-item').forEach(x => x.classList.remove('drag-over'));
            });
            el.addEventListener('dragover', e => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                el.classList.add('drag-over');
            });
            el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
            el.addEventListener('drop', e => {
                e.preventDefault();
                el.classList.remove('drag-over');
                const targetIdx = Number(el.dataset.idx);
                if (dragSrcIdx === null || targetIdx === dragSrcIdx) return;
                const [moved] = citationHistory.splice(dragSrcIdx, 1);
                citationHistory.splice(targetIdx, 0, moved);
                renumberIeee();
                persistHistory();
                dragSrcIdx = null;
                renderHistory();
                toast('Urutan riwayat diperbarui', 'info', 2000);
            });
        });
    }

    if (historySearchInput) {
        historySearchInput.addEventListener('input', () => {
            historyFilterText = historySearchInput.value;
            renderHistory();
        });
    }

    if (btnCopyAll) {
        btnCopyAll.addEventListener('click', () => {
            if (!citationHistory.length) {
                toast('Tidak ada sitasi untuk disalin!', 'warning', 3000, 'Generate minimal satu sitasi terlebih dahulu.');
                return;
            }
            const ieee = [...citationHistory].filter(i => i.type === 'IEEE').sort((a, b) => (a.ieeeNum || 0) - (b.ieeeNum || 0));
            const apa  = citationHistory.filter(i => i.type === 'APA');
            const parts = [];
            if (ieee.length) parts.push(ieee.map(i => i.text).join('\n\n'));
            if (apa.length)  parts.push(apa.map(i => i.text).join('\n\n'));
            copyText(parts.join('\n\n')).then(ok => ok
                ? toast('Semua sitasi disalin!', 'success', 3000, `${citationHistory.length} entri disalin ke clipboard.`)
                : toast('Gagal menyalin', 'error', 3000, 'Browser menolak akses clipboard.'));
        });
    }

    function getSourceTypeLabel(type) {
        const map = { journal:'📰 Jurnal', book:'📚 Buku', conference:'🎤 Konf.', website:'🌐 Web', thesis:'🎓 Tesis' };
        return map[type] || '📄';
    }

    function updateHistoryCount() {
        historyCount.textContent = citationHistory.length > 0 ? `(${citationHistory.length})` : '';
    }

    // Pindah satu posisi ke atas/bawah (alternatif drag untuk layar sentuh dan keyboard).
    // Saat filter aktif, item dipindahkan melewati tetangga yang terlihat.
    window.moveHistory = (idx, dir) => {
        const needle  = historyFilterText.trim().toLowerCase();
        const visible = citationHistory.map((item, i) => ({ item, i })).filter(({ item }) => matchesHistoryFilter(item, needle)).map(x => x.i);
        const pos = visible.indexOf(idx);
        const target = visible[pos + dir];
        if (pos < 0 || target === undefined) return;
        const [moved] = citationHistory.splice(idx, 1);
        citationHistory.splice(target, 0, moved);
        renumberIeee();
        persistHistory();
        renderHistory();
        // Pertahankan fokus pada tombol yang sama agar bisa ditekan berulang
        const btn = historyList.querySelector(`.history-item[data-idx="${target}"] .history-actions button[title="${dir < 0 ? 'Naikkan' : 'Turunkan'}"]:not([disabled])`);
        if (btn) btn.focus({ preventScroll: true });
    };

    window.copyHistory = idx => {
        const text = citationHistory[idx]?.text;
        if (!text) return;
        copyText(text).then(ok => ok
            ? toast('Sitasi disalin ke clipboard!', 'success', 2500)
            : toast('Gagal menyalin', 'error', 3000, 'Browser menolak akses clipboard.'));
    };

    window.deleteHistory = async idx => {
        const ok = await showConfirm(
            'Hapus sitasi ini?',
            'Sitasi akan dihapus dari riwayat. Tindakan ini tidak dapat dibatalkan.',
            'Hapus'
        );
        if (!ok) return;
        citationHistory.splice(idx, 1);
        persistHistory();
        renderHistory();
        updateHistoryCount();
        toast('Sitasi dihapus dari riwayat.', 'info', 2500);
    };

    btnClearHistory.addEventListener('click', async () => {
        const ok = await showConfirm(
            'Kosongkan semua riwayat?',
            'Seluruh sitasi yang tersimpan akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.',
            'Kosongkan'
        );
        if (!ok) return;
        citationHistory = [];
        ieeeCounter     = 0;
        store.remove('citation_history');
        store.remove('ieee_counter');
        renderHistory();
        updateHistoryCount();
        toast('Semua riwayat berhasil dihapus.', 'info', 3000);
    });

    /* ====================================================
       EXPORT
    ==================================================== */
    function escapeBibtex(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/\\/g, '\\textbackslash{}')
            .replace(/([{}])/g, '\\$1')
            .replace(/([%&#_$])/g, '\\$1');
    }

    btnExportBibtex.addEventListener('click', () => {
        if (!citationHistory.length) {
            toast('Tidak ada sitasi untuk diekspor!', 'warning', 3000, 'Generate minimal satu sitasi terlebih dahulu.');
            return;
        }
        let bib = '';
        let count = 0;
        citationHistory.forEach((item, i) => {
            const d = item.rawData;
            if (!d) return;
            count++;
            const st   = item.sourceType || 'journal';
            const first = parseAuthorList(d.author || 'unknown')[0] || 'unknown';
            const key  = (first.split(/\s+/).pop().normalize('NFD').replace(/[^a-zA-Z]/g, '') || 'ref') + (d.year || '0000');
            const isPhd = st === 'thesis' && /disertasi|ph\.?d|doktor/i.test(d.thesisType || '');
            const type = { journal:'@article', book:'@book', conference:'@inproceedings', website:'@misc', thesis: isPhd ? '@phdthesis' : '@mastersthesis' }[st] || '@misc';
            // Penulis BibTeX dipisah dengan "and"; nama organisasi dibungkus {} agar tidak dipecah
            const authors = d.isOrgAuthor ? `{${escapeBibtex(d.author)}}` : escapeBibtex(parseAuthorList(d.author || '').join(' and '));
            bib += `${type}{${key}_${i + 1},\n  author = {${authors}},\n  title  = {${escapeBibtex(d.title)}},\n  year   = {${escapeBibtex(d.year)}},\n`;
            if (st === 'book') {
                bib += `  publisher = {${escapeBibtex(d.source)}},\n`;
                if (d.city)    bib += `  address = {${escapeBibtex(d.city)}},\n`;
                if (d.edition) bib += `  edition = {${escapeBibtex(formatEdition(d.edition))}},\n`;
            } else if (st === 'conference') {
                bib += `  booktitle = {${escapeBibtex(d.source)}},\n`;
                if (d.confLocation) bib += `  address = {${escapeBibtex(d.confLocation)}},\n`;
                if (d.confPages)    bib += `  pages = {${escapeBibtex(normalizePages(d.confPages))}},\n`;
                if (d.confUrl)      bib += `  url = {${d.confUrl}},\n`;
            } else if (st === 'website') {
                bib += `  howpublished = {\\url{${d.webUrl || ''}}},\n`;
                if (d.source)     bib += `  organization = {${escapeBibtex(d.source)}},\n`;
                if (d.accessDate) bib += `  note = {Accessed: ${escapeBibtex(d.accessDate)}},\n`;
            } else if (st === 'thesis') {
                bib += `  school = {${escapeBibtex(d.source)}},\n  type = {${escapeBibtex(d.thesisType || 'Skripsi')}},\n`;
                if (d.thesisUrl) bib += `  url = {${d.thesisUrl}},\n`;
            } else {
                bib += `  journal = {${escapeBibtex(d.source)}},\n`;
                if (d.volume) bib += `  volume = {${escapeBibtex(d.volume)}},\n`;
                if (d.issue)  bib += `  number = {${escapeBibtex(d.issue)}},\n`;
                if (d.pages)  bib += `  pages  = {${escapeBibtex(normalizePages(d.pages))}},\n`;
                if (d.url)    bib += `  url = {${d.url}},\n`;
            }
            bib += `}\n\n`;
        });
        downloadFile(bib, `references_${Date.now()}.bib`);
        toast('File BibTeX berhasil diunduh!', 'success', 3000, `${count} entri referensi diekspor.`);
    });

    /* ====================================================
       IMPORT: BIBTEX (.bib)
       Parser best-effort: menangani entri @type{key, field={value}, ...}
       dengan tanda kurung kurawal/kutip bersarang secara wajar.
       Tidak mendukung @string macro atau cross-referencing.
    ==================================================== */
    function unescapeBibtex(str) {
        if (!str) return '';
        return String(str)
            .replace(/\\textbackslash\{\}/g, '\\')
            .replace(/\\([{}%&#_$])/g, '$1')
            .replace(/[{}]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function parseBibtexFields(str) {
        const fields = {};
        const re = /([A-Za-z][\w-]*)\s*=\s*/g;
        let m;
        while ((m = re.exec(str))) {
            const name = m[1].toLowerCase();
            let i = re.lastIndex;
            while (i < str.length && /\s/.test(str[i])) i++;
            let value = '';
            if (str[i] === '{') {
                let depth = 1; i++; const start = i;
                while (depth > 0 && i < str.length) {
                    if (str[i] === '{') depth++;
                    else if (str[i] === '}') depth--;
                    i++;
                }
                value = str.slice(start, i - 1);
            } else if (str[i] === '"') {
                i++; const start = i;
                while (i < str.length && str[i] !== '"') i++;
                value = str.slice(start, i);
                i++;
            } else {
                const start = i;
                while (i < str.length && str[i] !== ',') i++;
                value = str.slice(start, i).trim();
            }
            fields[name] = unescapeBibtex(value);
            re.lastIndex = i;
        }
        return fields;
    }

    function parseBibtex(content) {
        const entries = [];
        const re = /@([A-Za-z]+)\s*\{/g;
        let m;
        while ((m = re.exec(content))) {
            const type = m[1].toLowerCase();
            if (type === 'string' || type === 'comment' || type === 'preamble') continue;
            let i = re.lastIndex, depth = 1;
            const start = i;
            while (depth > 0 && i < content.length) {
                if (content[i] === '{') depth++;
                else if (content[i] === '}') depth--;
                i++;
            }
            const body = content.slice(start, i - 1);
            const commaIdx = body.indexOf(',');
            if (commaIdx === -1) { re.lastIndex = i; continue; }
            entries.push({ type, fields: parseBibtexFields(body.slice(commaIdx + 1)) });
            re.lastIndex = i;
        }
        return entries;
    }

    function bibtexAuthorsToRaw(bibAuthorStr) {
        if (!bibAuthorStr) return '';
        return bibAuthorStr.split(/\s+and\s+/i).map(a => {
            a = a.trim();
            if (a.includes(',')) {
                const [fam, given] = a.split(',').map(s => s.trim());
                return given ? `${given} ${fam}` : fam;
            }
            return a;
        }).filter(Boolean).join(', ');
    }

    const BIBTEX_TYPE_TO_SOURCE = {
        article: 'journal', techreport: 'journal',
        book: 'book', inbook: 'book',
        inproceedings: 'conference', conference: 'conference', proceedings: 'conference',
        mastersthesis: 'thesis', phdthesis: 'thesis',
        misc: 'website', online: 'website', webpage: 'website',
    };

    function bibtexEntryToRaw(entry) {
        const f = entry.fields;
        const sourceType = BIBTEX_TYPE_TO_SOURCE[entry.type] || 'journal';
        const urlFromHowpublished = (f.howpublished || '').match(/\\url\{([^}]+)\}/)?.[1] || f.howpublished || '';
        const raw = {
            author: bibtexAuthorsToRaw(f.author),
            isOrgAuthor: false,
            title: f.title || '',
            year: (f.year || '').match(/\d{4}/)?.[0] || f.year || '',
            source: f.journal || f.publisher || f.booktitle || f.school || '',
            volume: f.volume || '',
            issue: f.number || '',
            pages: f.pages || '',
            url: f.url || urlFromHowpublished || '',
            city: f.address || '',
            edition: f.edition || '',
            confLocation: '',
            confPages: f.pages || '',
            confUrl: f.url || '',
            webUrl: f.url || urlFromHowpublished || '',
            accessDate: '',
            thesisType: f.type ? toTitleCase(f.type) : (entry.type === 'phdthesis' ? 'Disertasi' : entry.type === 'mastersthesis' ? 'Tesis' : 'Skripsi'),
            thesisUrl: f.url || '',
        };
        return { raw, sourceType };
    }

    function importBibtexEntries(entries) {
        let success = 0, skipped = 0;
        entries.forEach(entry => {
            const { raw, sourceType } = bibtexEntryToRaw(entry);
            if (!raw.author || !raw.title) { skipped++; return; }
            try {
                ieeeCounter++;
                store.set('ieee_counter', String(ieeeCounter));
                const text = buildIEEE(raw, ieeeCounter, sourceType);
                citationHistory.unshift({ id: Date.now() + success, text, type: 'IEEE', rawData: raw, sourceType, ieeeNum: ieeeCounter });
                success++;
            } catch { skipped++; }
        });
        persistHistory();
        renderHistory();
        updateHistoryCount();
        return { success, skipped };
    }

    btnImportBibtex.addEventListener('click', () => inputImportBibtex.click());
    inputImportBibtex.addEventListener('change', async () => {
        const file = inputImportBibtex.files[0];
        inputImportBibtex.value = '';
        if (!file) return;
        try {
            const content = await file.text();
            const entries = parseBibtex(content);
            if (!entries.length) {
                toast('Tidak ada entri valid ditemukan', 'warning', 4000, 'Pastikan file .bib berisi entri @article, @book, dsb.');
                return;
            }
            const { success, skipped } = importBibtexEntries(entries);
            if (success) {
                toast('Import BibTeX selesai!', 'success', 4000, `${success} entri diimpor sebagai IEEE${skipped ? `, ${skipped} dilewati (data tidak lengkap)` : ''}. Hasil bersifat best-effort, cek kembali sebelum dipakai.`);
            } else {
                toast('Tidak ada entri yang berhasil diimpor', 'error', 4000, 'Field penulis/judul mungkin kosong di semua entri.');
            }
        } catch (err) {
            toast('Gagal membaca file .bib', 'error', 4000, 'Pastikan file tidak rusak dan berformat teks biasa.');
        }
    });

    /* ====================================================
       EXPORT / IMPORT: PROJECT BUNDLE (.json)
       Untuk berbagi riwayat sitasi antar anggota kelompok
       tanpa server — cukup kirim file .json ke teman.
    ==================================================== */
    btnExportBundle.addEventListener('click', () => {
        if (!citationHistory.length) {
            toast('Tidak ada sitasi untuk diekspor!', 'warning', 3000, 'Generate minimal satu sitasi terlebih dahulu.');
            return;
        }
        const bundle = {
            bundleType: 'generator-sitasi-project-bundle',
            version: 1,
            exportedAt: new Date().toISOString(),
            citationHistory,
        };
        downloadFile(JSON.stringify(bundle, null, 2), `sitasi-bundle_${Date.now()}.json`);
        toast('Project Bundle berhasil diunduh!', 'success', 3000, `${citationHistory.length} entri. Kirim file ini ke anggota kelompok untuk digabungkan.`);
    });

    btnImportBundle.addEventListener('click', () => inputImportBundle.click());
    inputImportBundle.addEventListener('change', async () => {
        const file = inputImportBundle.files[0];
        inputImportBundle.value = '';
        if (!file) return;
        try {
            const content = await file.text();
            const bundle = JSON.parse(content);
            if (!bundle || !Array.isArray(bundle.citationHistory)) {
                toast('File bundle tidak valid', 'error', 4000, 'Pastikan file berasal dari fitur Export Bundle di aplikasi ini.');
                return;
            }
            const ok = await showConfirm(
                'Gabungkan Project Bundle?',
                `Bundle ini berisi ${bundle.citationHistory.length} entri sitasi. Entri akan ditambahkan ke riwayat kamu saat ini (tidak menimpa/menghapus yang sudah ada).`,
                'Gabungkan', 'warn'
            );
            if (!ok) return;

            let merged = 0, skipped = 0;
            // Bundle disimpan terbaru-dulu; proses dari yang terlama agar urutan dan nomor IEEE tetap kronologis
            [...bundle.citationHistory].reverse().forEach(item => {
                if (!item || typeof item.text !== 'string' || !item.rawData || typeof item.rawData !== 'object'
                    || (item.type !== 'IEEE' && item.type !== 'APA')) { skipped++; return; }
                try {
                    const entry = {
                        id: Date.now() + merged,
                        text: item.text,
                        type: item.type,
                        rawData: item.rawData,
                        sourceType: item.sourceType || 'journal',
                        ieeeNum: null,
                    };
                    if (entry.type === 'IEEE') {
                        entry.text = buildIEEE(entry.rawData, ieeeCounter + 1, entry.sourceType);
                        ieeeCounter++;
                        entry.ieeeNum = ieeeCounter;
                    } else {
                        entry.text = buildAPA(entry.rawData, entry.sourceType);
                    }
                    citationHistory.unshift(entry);
                    merged++;
                } catch { skipped++; }
            });
            store.set('ieee_counter', String(ieeeCounter));
            persistHistory();
            renderHistory();
            updateHistoryCount();
            toast('Bundle berhasil digabungkan!', 'success', 4000, `${merged} entri ditambahkan, nomor IEEE disesuaikan otomatis${skipped ? `. ${skipped} entri dilewati karena formatnya tidak valid` : ''}.`);
        } catch (err) {
            toast('Gagal membaca file bundle', 'error', 4000, 'Pastikan file JSON tidak rusak.');
        }
    });

    btnExportTxt.addEventListener('click', () => {
        if (!citationHistory.length) {
            toast('Tidak ada sitasi untuk diekspor!', 'warning', 3000, 'Generate minimal satu sitasi terlebih dahulu.');
            return;
        }
        const ieee = [...citationHistory].filter(i => i.type === 'IEEE').sort((a, b) => (a.ieeeNum || 0) - (b.ieeeNum || 0));
        const apa  = citationHistory.filter(i => i.type === 'APA');
        let txt    = '';
        if (ieee.length) { txt += '=== DAFTAR PUSTAKA (IEEE) ===\n\n'; ieee.forEach(i => { txt += i.text + '\n\n'; }); }
        if (apa.length)  { txt += '\n=== DAFTAR PUSTAKA (APA) ===\n\n'; apa.forEach(i => { txt += i.text + '\n\n'; }); }
        downloadFile(txt, `references_${Date.now()}.txt`);
        toast('File TXT berhasil diunduh!', 'success', 3000, `${ieee.length} IEEE + ${apa.length} APA sitasi diekspor.`);
    });

    function downloadFile(content, filename) {
        const url  = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
        const a    = document.createElement('a');
        a.href     = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /* ====================================================
       DISPLAY & COPY HASIL SITASI
    ==================================================== */
    function displayResult(text, type) {
        outputText.innerText   = text;
        citTypeLabel.innerText = type;
        resultCard.classList.remove('hidden');
        btnCopy.innerHTML = "<i class='bx bx-copy'></i>";
        btnCopy.classList.remove('success');
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    btnCopy.addEventListener('click', () => {
        copyText(outputText.innerText).then(ok => {
            if (!ok) { toast('Gagal menyalin', 'error', 3000, 'Browser menolak akses clipboard. Blok teks lalu salin manual.'); return; }
            btnCopy.innerHTML = "<i class='bx bx-check'></i>";
            btnCopy.classList.add('success');
            setTimeout(() => {
                btnCopy.innerHTML = "<i class='bx bx-copy'></i>";
                btnCopy.classList.remove('success');
            }, 2000);
        });
    });

    /* ====================================================
       INISIALISASI
    ==================================================== */
    // Migrasi satu kali: teks sitasi lama (dibuat versi aplikasi sebelumnya) dibangun ulang dari data
    // mentahnya agar perbaikan format (mis. titik ganda APA) ikut berlaku pada riwayat yang sudah ada.
    function migrateHistory() {
        if (store.get('history_format') === '2') return;
        citationHistory.forEach(item => {
            if (!item.rawData || typeof item.rawData !== 'object') return;
            try {
                item.text = item.type === 'IEEE'
                    ? buildIEEE(item.rawData, item.ieeeNum || 1, item.sourceType || 'journal')
                    : buildAPA(item.rawData, item.sourceType || 'journal');
            } catch { /* biarkan teks lama */ }
        });
        persistHistory();
        store.set('history_format', '2');
    }

    migrateHistory();
    renderHistory();
    updateHistoryCount();
    updateFormFields();

});
