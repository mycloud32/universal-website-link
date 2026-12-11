export function init(container, appContext) {
    container.innerHTML = `
        <div class="lock-box" style="max-width: 600px; margin: 20px auto; border-color: var(--cyan); box-shadow: var(--border-glow);">
            <h2 style="color: var(--cyan);">DATA BACKUP & PORTABILITY</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem;">
                Export all your saved links (General & 18+ Vault) as a JSON file, or restore them on any device.
            </p>
            <div class="vault-actions">
                <button id="exportJsonBtn" class="sci-btn primary">DOWNLOAD BACKUP (.JSON)</button>
                <label class="sci-btn secondary" style="cursor:pointer;">
                    RESTORE BACKUP
                    <input type="file" id="importJsonInput" accept=".json" style="display:none;">
                </label>
            </div>
        </div>
    `;

    container.querySelector('#exportJsonBtn').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(appContext.linksData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'universal-links-backup.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    container.querySelector('#importJsonInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                if (Array.isArray(imported)) {
                    appContext.linksData.length = 0;
                    appContext.linksData.push(...imported);
                    appContext.saveLinks();
                    appContext.renderLinks();
                    alert('Backup restored successfully!');
                }
            } catch (err) {
                alert('Invalid JSON backup file.');
            }
        };
        reader.readAsText(file);
    });
}
