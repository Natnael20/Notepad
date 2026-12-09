document.addEventListener('DOMContentLoaded', () => {
    const toolbar        = document.getElementById('toolbar');
    const editor         = document.getElementById('editor');
    const fontNameSelect = document.getElementById('fontName');
    const fontSizeSelect = document.getElementById('fontSize');

    const STORAGE_KEY = 'notepad_saved_content';

    // ─────────────────────────────────────────────────────────
    // LOAD saved note
    // ─────────────────────────────────────────────────────────
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) editor.innerHTML = saved;
        console.log('📂 Loaded. Saved length:', saved ? saved.length : 0);
    } catch (err) {
        console.error('❌ localStorage read failed:', err.message);
    }

    // ─────────────────────────────────────────────────────────
    // SAVE helper (writes to localStorage every time)
    // ─────────────────────────────────────────────────────────
    function saveNow() {
        try {
            localStorage.setItem(STORAGE_KEY, editor.innerHTML);
            console.log('💾 Saved:', editor.innerHTML.length, 'chars');
        } catch (err) {
            console.error('❌ Save failed:', err.message);
        }
    }

    // Debounced save on input
    let saveTimer;
    editor.addEventListener('input', () => {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveNow, 200);
    });

    // Save on tab hide (Electron close / tab switch)
    window.addEventListener('beforeunload', saveNow);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') saveNow();
    });

    // ─────────────────────────────────────────────────────────
    // TOOLBAR — save current selection, restore after execCommand
    // ─────────────────────────────────────────────────────────
    let savedRange = null;

    function saveSelection() {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
            savedRange = sel.getRangeAt(0).cloneRange();
        }
    }

    function restoreSelection() {
        if (savedRange) {
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(savedRange);
        }
    }

    // Save selection whenever the user clicks in the editor
    editor.addEventListener('mouseup', saveSelection);
    editor.addEventListener('keyup', saveSelection);
    editor.addEventListener('selectionchange', () => {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
            savedRange = sel.getRangeAt(0).cloneRange();
        }
    });

    // Prevent toolbar buttons from stealing focus (but allow selects)
    toolbar.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) {
            e.preventDefault();
        }
    });

    // Handle toolbar button clicks
    toolbar.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const command = btn.dataset.command;
        const value   = btn.dataset.value || null;

        // Focus editor first, restore saved selection
        editor.focus();
        restoreSelection();

        try {
            if (command === 'createLink') {
                const url = prompt('Enter link URL:', 'https://');
                if (url) document.execCommand('createLink', false, url);
            } else if (command === 'insertImage') {
                const url = prompt('Enter image URL:', 'https://');
                if (url) document.execCommand('insertImage', false, url);
            } else if (command === 'foreColor' || command === 'hiliteColor') {
                document.execCommand(command, false, value);
            } else if (command === 'formatBlock') {
                // execCommand wants <blockquote> / <pre> with angle brackets
                document.execCommand('formatBlock', false, '<' + value + '>');
            } else if (command === 'insertHTML') {
                document.execCommand('insertHTML', false, value);
            } else {
                document.execCommand(command, false, value);
            }
        } catch (err) {
            console.error('❌ execCommand "' + command + '" failed:', err);
        }

        // Save after formatting
        editor.focus();
        saveNow();
    });

    // Font name
    fontNameSelect.addEventListener('change', (e) => {
        editor.focus();
        restoreSelection();
        document.execCommand('fontName', false, e.target.value);
        saveNow();
    });

    // Font size
    fontSizeSelect.addEventListener('change', (e) => {
        editor.focus();
        restoreSelection();
        document.execCommand('fontSize', false, e.target.value);
        saveNow();
    });

    console.log('✅ Toolbar wired up. Editor ready.');
});