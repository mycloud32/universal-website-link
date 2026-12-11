import { MODULE_REGISTRY } from '../modules/registry.js';

const STORAGE_KEY = 'universal_links_db_v1';
const PIN_KEY = 'universal_vault_pin_v1';

const defaultLinks = [
    { id: '1', title: 'GitHub', url: 'https://github.com', category: 'Dev', sector: 'general' },
    { id: '2', title: 'Vercel Dashboard', url: 'https://vercel.com', category: 'Cloud', sector: 'general' }
];

let linksData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultLinks;
let activeCategory = 'ALL';
let isVaultUnlocked = false;

function saveLinks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(linksData));
}

function getPin() {
    return localStorage.getItem(PIN_KEY) || '1234';
}

function renderCategories() {
    const bar = document.getElementById('categoryFilterBar');
    const generalLinks = linksData.filter(l => l.sector === 'general');
    const categories = ['ALL', ...new Set(generalLinks.map(l => l.category.toUpperCase()))];
    
    bar.innerHTML = categories.map(cat => `
        <button class="cat-chip ${activeCategory === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>
    `).join('');

    bar.querySelectorAll('.cat-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            activeCategory = btn.dataset.cat;
            renderCategories();
            renderLinks();
        });
    });
}

function createCardHTML(item) {
    const isAdult = item.sector === 'adult';
    return `
        <div class="link-card ${isAdult ? 'adult-card' : ''}">
            <div>
                <div class="card-top">
                    <div class="card-title">${item.title}</div>
                    <span class="card-cat">${item.category}</span>
                </div>
                <div class="card-url">${item.url}</div>
            </div>
            <div class="card-actions">
                <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="visit-btn">LAUNCH LINK ↗</a>
                <button class="del-btn" data-id="${item.id}" title="Delete">✕</button>
            </div>
        </div>
    `;
}

function renderLinks() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    
    const generalGrid = document.getElementById('generalLinksGrid');
    const filteredGeneral = linksData.filter(item => {
        if (item.sector !== 'general') return false;
        const matchesCat = activeCategory === 'ALL' || item.category.toUpperCase() === activeCategory;
        const matchesQuery = item.title.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
        return matchesCat && matchesQuery;
    });
    generalGrid.innerHTML = filteredGeneral.map(createCardHTML).join('');

    const adultGrid = document.getElementById('adultLinksGrid');
    const filteredAdult = linksData.filter(item => {
        if (item.sector !== 'adult') return false;
        return item.title.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
    });
    adultGrid.innerHTML = filteredAdult.map(createCardHTML).join('');

    document.querySelectorAll('.del-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            linksData = linksData.filter(l => l.id !== btn.dataset.id);
            saveLinks();
            renderCategories();
            renderLinks();
        });
    });
}

function setupNavigation() {
    const tabNav = document.getElementById('tabNav');
    tabNav.addEventListener('click', (e) => {
        if (!e.target.classList.contains('tab-btn')) return;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.module-view').forEach(v => v.classList.remove('active'));
        
        e.target.classList.add('active');
        const targetId = e.target.dataset.tab;
        const targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.classList.add('active');
    });
}

function setupModalAndVault() {
    const modal = document.getElementById('addLinkModal');
    document.getElementById('openAddModalBtn').addEventListener('click', () => modal.classList.remove('hidden'));
    document.getElementById('closeModalBtn').addEventListener('click', () => modal.classList.add('hidden'));

    document.getElementById('addLinkForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const newLink = {
            id: Date.now().toString(),
            title: document.getElementById('siteTitle').value.trim(),
            url: document.getElementById('siteUrl').value.trim(),
            category: document.getElementById('siteCategory').value.trim(),
            sector: document.getElementById('siteSector').value
        };
        linksData.unshift(newLink);
        saveLinks();
        renderCategories();
        renderLinks();
        e.target.reset();
        modal.classList.add('hidden');
    });

    document.getElementById('searchInput').addEventListener('input', renderLinks);

    document.getElementById('unlockVaultBtn').addEventListener('click', () => {
        const entered = document.getElementById('vaultPinInput').value;
        const err = document.getElementById('pinErrorMsg');
        if (entered === getPin()) {
            isVaultUnlocked = true;
            err.textContent = '';
            document.getElementById('vaultPinInput').value = '';
            document.getElementById('vaultLockScreen').classList.add('hidden');
            document.getElementById('vaultUnlockedContent').classList.remove('hidden');
            document.getElementById('vaultStatusBadge').textContent = 'UNLOCKED';
        } else {
            err.textContent = 'ACCESS DENIED // INVALID PIN';
        }
    });

    document.getElementById('lockVaultBtn').addEventListener('click', () => {
        isVaultUnlocked = false;
        document.getElementById('vaultLockScreen').classList.remove('hidden');
        document.getElementById('vaultUnlockedContent').classList.add('hidden');
        document.getElementById('vaultStatusBadge').textContent = 'LOCKED';
    });

    document.getElementById('changePinBtn').addEventListener('click', () => {
        const current = prompt('Enter current PIN (Default is 1234):');
        if (current === getPin()) {
            const nextPin = prompt('Enter new 4-8 digit PIN:');
            if (nextPin && nextPin.length >= 4) {
                localStorage.setItem(PIN_KEY, nextPin);
                alert('Security PIN updated successfully.');
            }
        } else {
            alert('Incorrect current PIN.');
        }
    });
}

async function loadPlugAndPlayModules() {
    const tabNav = document.getElementById('tabNav');
    const mainViewport = document.getElementById('mainViewport');

    for (const mod of MODULE_REGISTRY) {
        if (!mod.enabled) continue;
        try {
            const moduleCode = await import(`../modules/${mod.file}`);
            
            const btn = document.createElement('button');
            btn.className = 'tab-btn';
            btn.dataset.tab = `mod-${mod.id}`;
            btn.textContent = mod.name.toUpperCase();
            tabNav.appendChild(btn);

            const section = document.createElement('section');
            section.id = `mod-${mod.id}`;
            section.className = 'module-view';
            mainViewport.appendChild(section);

            if (typeof moduleCode.init === 'function') {
                moduleCode.init(section, { linksData, saveLinks, renderLinks });
            }
        } catch (err) {
            console.error(`Failed to load module: ${mod.id}`, err);
        }
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    renderCategories();
    renderLinks();
    setupNavigation();
    setupModalAndVault();
    await loadPlugAndPlayModules();
});
