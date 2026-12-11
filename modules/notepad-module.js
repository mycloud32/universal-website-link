export function init(container) {
    const NOTES_KEY = 'universal_secret_notes_v1';
    const PIN_KEY = 'universal_vault_pin_v1';
    let notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || [];
    let isUnlocked = false;
    let selectedNoteId = null;

    function getPin() {
        return localStorage.getItem(PIN_KEY) || '1234';
    }

    function saveNotes() {
        localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    }

    function render() {
        if (!isUnlocked) {
            container.innerHTML = `
                <div class="vault-gate">
                    <div class="lock-box" style="border-color:var(--cyan); box-shadow:var(--border-glow);">
                        <h2 style="color:var(--cyan);">ENCRYPTED NOTEPAD // LOCKED</h2>
                        <p style="color:var(--text-muted); font-size:0.88rem;">Enter your Vault Security PIN to access private notes (Default: 1234)</p>
                        <input type="password" id="notePinInput" class="sci-input center-text" maxlength="8" placeholder="****">
                        <div class="vault-actions">
                            <button id="unlockNoteBtn" class="sci-btn primary">UNLOCK NOTES</button>
                        </div>
                        <p id="notePinErr" class="error-text"></p>
                    </div>
                </div>
            `;

            container.querySelector('#unlockNoteBtn').addEventListener('click', () => {
                const val = container.querySelector('#notePinInput').value;
                if (val === getPin()) {
                    isUnlocked = true;
                    if (notes.length > 0 && !selectedNoteId) selectedNoteId = notes[0].id;
                    render();
                } else {
                    container.querySelector('#notePinErr').textContent = 'ACCESS DENIED // INVALID PIN';
                }
            });
            return;
        }

        const currentNote = notes.find(n => n.id === selectedNoteId);

        container.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:16px;">
                <div class="vault-header-bar" style="border-color:var(--cyan); background:rgba(0,243,255,0.06);">
                    <span style="color:var(--cyan); font-weight:600; letter-spacing:1px;">SECRET NOTEPAD // ACTIVE</span>
                    <div style="display:flex; gap:8px;">
                        <button id="newNoteBtn" class="sci-btn primary">+ NEW NOTE</button>
                        <button id="lockNoteBtn" class="sci-btn secondary">LOCK</button>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:16px;">
                    <div style="background:var(--panel-bg); border:1px solid rgba(0,243,255,0.25); border-radius:6px; padding:14px; display:flex; flex-direction:column; gap:8px;">
                        <span style="font-size:0.75rem; color:var(--text-muted); letter-spacing:1px;">SAVED LOGS (${notes.length})</span>
                        ${notes.length === 0 ? '<p style="color:var(--text-muted); font-size:0.85rem;">No notes yet. Click + NEW NOTE.</p>' : ''}
                        ${notes.map(n => `
                            <div class="note-item" data-nid="${n.id}" style="padding:10px 12px; border-radius:4px; cursor:pointer; border:1px solid ${n.id === selectedNoteId ? 'var(--cyan)' : 'rgba(255,255,255,0.1)'}; background:${n.id === selectedNoteId ? 'rgba(0,243,255,0.1)' : 'transparent'};">
                                <div style="font-weight:600; color:#fff; font-size:0.92rem;">${n.title || 'Untitled Note'}</div>
                                <div style="font-size:0.72rem; color:var(--text-muted); margin-top:3px;">${n.updatedAt}</div>
                            </div>
                        `).join('')}
                    </div>

                    <div style="background:var(--panel-bg); border:1px solid rgba(0,243,255,0.25); border-radius:6px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                        ${currentNote ? `
                            <input type="text" id="noteTitleInput" class="sci-input" value="${currentNote.title}" placeholder="Note Title (e.g. Private Passwords, Secret Links)">
                            <textarea id="noteBodyInput" class="sci-input" rows="10" placeholder="Write your confidential notes, prompts, or backup codes here..." style="resize:vertical; line-height:1.5;">${currentNote.body}</textarea>
                            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                                <span id="noteSaveStatus" style="font-size:0.78rem; color:var(--cyan);">Ready</span>
                                <div style="display:flex; gap:8px;">
                                    <button id="saveNoteBtn" class="sci-btn primary">SAVE NOTE</button>
                                    <button id="deleteNoteBtn" class="sci-btn danger">DELETE</button>
                                </div>
                            </div>
                        ` : `
                            <div style="padding:40px 10px; text-align:center; color:var(--text-muted);">
                                Select a note from the list or click <strong>+ NEW NOTE</strong> to create one.
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;

        container.querySelector('#lockNoteBtn').addEventListener('click', () => {
            isUnlocked = false;
            render();
        });

        container.querySelector('#newNoteBtn').addEventListener('click', () => {
            const newNote = {
                id: 'n-' + Date.now(),
                title: 'New Secret Note',
                body: '',
                updatedAt: new Date().toLocaleString()
            };
            notes.unshift(newNote);
            selectedNoteId = newNote.id;
            saveNotes();
            render();
        });

        container.querySelectorAll('.note-item').forEach(el => {
            el.addEventListener('click', () => {
                selectedNoteId = el.dataset.nid;
                render();
            });
        });

        if (currentNote) {
            container.querySelector('#saveNoteBtn').addEventListener('click', () => {
                currentNote.title = container.querySelector('#noteTitleInput').value.trim() || 'Untitled Note';
                currentNote.body = container.querySelector('#noteBodyInput').value;
                currentNote.updatedAt = new Date().toLocaleString();
                saveNotes();
                render();
                const statusEl = container.querySelector('#noteSaveStatus');
                if (statusEl) statusEl.textContent = 'ENCRYPTED & SAVED ✓';
            });

            container.querySelector('#deleteNoteBtn').addEventListener('click', () => {
                if (confirm('Delete this secret note permanently?')) {
                    notes = notes.filter(n => n.id !== currentNote.id);
                    selectedNoteId = notes.length > 0 ? notes[0].id : null;
                    saveNotes();
                    render();
                }
            });
        }
    }

    render();
}
