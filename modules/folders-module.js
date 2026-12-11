export function init(container, appContext) {
    const FOLDERS_KEY = 'universal_custom_folders_v1';
    let folders = JSON.parse(localStorage.getItem(FOLDERS_KEY)) || [
        {
            id: 'f-default',
            name: 'Online Downloaders',
            links: [
                { id: 'fl-1', title: 'Cobalt Tools', url: 'https://cobalt.tools' }
            ]
        }
    ];
    let activeFolderId = folders.length > 0 ? folders[0].id : null;

    function saveFolders() {
        localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
    }

    function render() {
        if (folders.length > 0 && !folders.find(f => f.id === activeFolderId)) {
            activeFolderId = folders[0].id;
        }
        const activeFolder = folders.find(f => f.id === activeFolderId);

        container.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:18px;">
                <div style="background:var(--panel-bg); border:1px solid var(--cyan); padding:16px; border-radius:6px; box-shadow:var(--border-glow);">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
                        <h3 style="color:var(--cyan); letter-spacing:1.5px; font-size:1rem;">UNLIMITED FOLDERS MATRIX</h3>
                        <button id="createNewFolderBtn" class="sci-btn primary">+ NEW FOLDER</button>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:8px;" id="folderTabsList">
                        ${folders.length === 0 ? '<span style="color:var(--text-muted); font-size:0.85rem;">No folders created yet. Click + NEW FOLDER to start.</span>' : ''}
                        ${folders.map(f => `
                            <button class="cat-chip ${f.id === activeFolderId ? 'active' : ''}" data-fid="${f.id}" style="display:flex; align-items:center; gap:6px; padding:8px 14px;">
                                <span>📁 ${f.name}</span>
                                <span style="opacity:0.7; font-size:0.72rem;">(${f.links.length})</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                ${activeFolder ? `
                <div style="background:var(--panel-bg); border:1px solid rgba(0,243,255,0.35); padding:18px; border-radius:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:1px solid rgba(0,243,255,0.2); padding-bottom:12px; margin-bottom:16px;">
                        <div>
                            <span style="font-size:0.72rem; color:var(--text-muted); display:block;">ACTIVE DIRECTORY</span>
                            <h2 style="color:#fff; font-size:1.2rem;">📁 ${activeFolder.name}</h2>
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button id="renameActiveFolderBtn" class="sci-btn secondary">RENAME</button>
                            <button id="deleteActiveFolderBtn" class="sci-btn danger">DELETE FOLDER</button>
                        </div>
                    </div>

                    <form id="addFolderLinkForm" style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:20px;">
                        <input type="text" id="fLinkTitle" class="sci-input" placeholder="Site Name (e.g. Video Downloader)" required style="flex:1; min-width:180px;">
                        <input type="url" id="fLinkUrl" class="sci-input" placeholder="https://..." required style="flex:2; min-width:220px;">
                        <button type="submit" class="sci-btn primary">+ SAVE IN FOLDER</button>
                    </form>

                    <div class="cards-grid">
                        ${activeFolder.links.length === 0 ? '<p style="color:var(--text-muted); font-size:0.9rem;">This folder is empty. Add your favorite links above.</p>' : ''}
                        ${activeFolder.links.map(link => `
                            <div class="link-card">
                                <div>
                                    <div class="card-top">
                                        <div class="card-title">${link.title}</div>
                                        <span class="card-cat">${activeFolder.name}</span>
                                    </div>
                                    <div class="card-url">${link.url}</div>
                                </div>
                                <div class="card-actions">
                                    <a href="${link.url}" target="_blank" rel="noopener noreferrer" class="visit-btn">OPEN LINK ↗</a>
                                    <button class="del-btn f-del-link" data-lid="${link.id}" title="Remove">✕</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        `;

        container.querySelector('#createNewFolderBtn').addEventListener('click', () => {
            const name = prompt('Enter new folder name (e.g. Downloader Sites, AI Tools):');
            if (name && name.trim()) {
                const newFolder = {
                    id: 'f-' + Date.now(),
                    name: name.trim(),
                    links: []
                };
                folders.push(newFolder);
                activeFolderId = newFolder.id;
                saveFolders();
                render();
            }
        });

        container.querySelectorAll('[data-fid]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeFolderId = btn.dataset.fid;
                render();
            });
        });

        if (activeFolder) {
            container.querySelector('#renameActiveFolderBtn').addEventListener('click', () => {
                const newName = prompt('Rename folder:', activeFolder.name);
                if (newName && newName.trim()) {
                    activeFolder.name = newName.trim();
                    saveFolders();
                    render();
                }
            });

            container.querySelector('#deleteActiveFolderBtn').addEventListener('click', () => {
                if (confirm(`Delete folder "${activeFolder.name}" and all links inside it?`)) {
                    folders = folders.filter(f => f.id !== activeFolder.id);
                    activeFolderId = folders.length > 0 ? folders[0].id : null;
                    saveFolders();
                    render();
                }
            });

            container.querySelector('#addFolderLinkForm').addEventListener('submit', (e) => {
                e.preventDefault();
                const title = container.querySelector('#fLinkTitle').value.trim();
                const url = container.querySelector('#fLinkUrl').value.trim();
                activeFolder.links.unshift({
                    id: 'fl-' + Date.now(),
                    title,
                    url
                });
                saveFolders();
                render();
            });

            container.querySelectorAll('.f-del-link').forEach(btn => {
                btn.addEventListener('click', () => {
                    activeFolder.links = activeFolder.links.filter(l => l.id !== btn.dataset.lid);
                    saveFolders();
                    render();
                });
            });
        }
    }

    render();
}
