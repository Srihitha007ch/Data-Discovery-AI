// API Base URL - Robust detection
let API_BASE = "https://data-discovery-ai.onrender.com/api";
   

// Global Instances
let previewChart = null;
let detailedChart = null;
let detailedMap = null;
let dashboardMap = null;

// Startup Health Check
async function checkBackend() {
    try {
        const res = await fetch(`${API_BASE}/health`);
        const data = await res.json();
        console.log("Backend Health Check:", data);
    } catch (e) {
        console.error("Backend unreachable. Please run: uvicorn main:app --reload --port 8060");
    }
}
checkBackend();

// Initialize Icons
lucide.createIcons();

// --- ROUTING / SPA NAVIGATION ---
function navigateTo(pageId) {
    // Update active logic
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`page-${pageId}`).classList.add('active');

    // Update active nav button light indicator
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-target') === pageId) {
            btn.classList.add('active');
        }
    });

    // Handle maps invalidation
    if (pageId === 'dataset' && detailedMap) {
        setTimeout(() => detailedMap.invalidateSize(), 200);
    }
    if (pageId === 'dashboard') {
        if (!dashboardMap) {
            initDashboardMap();
        } else {
            setTimeout(() => dashboardMap.invalidateSize(), 200);
        }
    }
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Render disasters if navigating to disasters page
    if (pageId === 'disasters') {
        renderDisasters();
    }
}

// Add event listeners for navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const target = e.currentTarget.getAttribute('data-target');
        navigateTo(target);
    });
});

// --- PREMIUM EXPLORE PAGE LOGIC ---
async function analyzeEvent() {
    const query = document.getElementById('explore-query').value;
    const btn = document.querySelector('.btn-analyze-premium');
    const hub = document.getElementById('agent-convo-hub');
    const datasetGrid = document.getElementById('dataset-grid-premium');
    
    if (!query.trim()) return;

    // Reset UI
    hub.innerHTML = '';
    datasetGrid.innerHTML = '';
    document.getElementById('persona-hub').classList.remove('hidden');
    
    btn.innerHTML = `<i data-lucide="loader" class="spin" style="width:18px;"></i> Simulating Agents...`;
    lucide.createIcons();
    
    try {
        const response = await fetch(`${API_BASE}/smart-recommend`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query })
        });
        
        if (!response.ok) throw new Error(`Server responded with ${response.status}`);
        
        const data = await response.json();
        const agents = data.agents;

        // SEQUENTIAL AGENT REVEAL
        for (let i = 0; i < agents.length; i++) {
            const agent = agents[i];
            await renderAgentBubble(agent, i);
            await new Promise(r => setTimeout(r, 800)); // Delay between agents for "thinking" effect
        }
        
        // Show datasets if not invalid
        if (!data.is_invalid) {
            renderPremiumCards(data.datasets);
        }
        
    } catch (error) {
        console.error("Error analyzing query:", error);
        alert("Failed to connect to Agentic Engine. Ensure backend is running.");
    } finally {
        btn.innerHTML = `Analyze Event 🚀`;
    }
}

async function renderAgentBubble(agent, index) {
    const hub = document.getElementById('agent-convo-hub');
    const bubble = document.createElement('div');
    bubble.className = 'agent-bubble';
    
    const avatarClass = agent.name.toLowerCase().replace(/\s+/g, '');
    
    bubble.innerHTML = `
        <div class="agent-avatar-wrapper">
            <div class="agent-avatar ${avatarClass}">
                <i data-lucide="${agent.icon}"></i>
            </div>
        </div>
        <div class="agent-msg-content">
            <div class="agent-meta">
                <span class="agent-name">${agent.name}</span>
                <span class="agent-role">${agent.role}</span>
            </div>
            <div class="agent-text">${agent.message}</div>
        </div>
    `;
    
    hub.appendChild(bubble);
    lucide.createIcons();
    
    // Auto-scroll to latest bubble if needed
    bubble.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

const SOURCE_URLS = {
    "NASA Earthdata": "https://earthdata.nasa.gov",
    "NASA Open Data": "https://data.nasa.gov",
    "NASA POWER": "https://power.larc.nasa.gov",
    "NASA FIRMS": "https://firms.modaps.eosdis.nasa.gov"
};

function renderPremiumCards(datasets) {
    const grid = document.getElementById('dataset-grid-premium');
    grid.innerHTML = '';
    
    datasets.forEach((ds, index) => {
        const tagsHtml = ds.parameters.map(p => `<span class="tag">${p}</span>`).join('');
        const sourceUrl = SOURCE_URLS[ds.source] || "#";
        
        const card = document.createElement('div');
        card.className = 'dataset-card-premium glass-panel animate-fade-in';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <h3>${ds.title}</h3>
            <a href="${sourceUrl}" target="_blank" class="card-source" style="text-decoration:none; display:inline-flex; align-items:center; gap:5px;">
                ${ds.source} <i data-lucide="external-link" style="width:12px; height:12px;"></i>
            </a>
            <p class="card-desc">${ds.description}</p>
            <div class="card-tags">${tagsHtml}</div>
            <div class="card-actions">
                <button class="btn-card btn-preview" onclick="openPreview('${ds.id}', '${ds.title}', '${ds.source}')">
                    Preview 📊
                </button>
                <button class="btn-card btn-explore-ds" onclick="exploreDetailedDataset(${JSON.stringify(ds).replace(/"/g, '&quot;')})">
                    Explore Dataset 🔍
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
    lucide.createIcons();
}

// --- PREVIEW MODAL LOGIC ---
async function openPreview(id, title, source) {
    const modal = document.getElementById('preview-modal');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Lock scroll
    
    document.getElementById('modal-title').textContent = title;
    
    const sourceUrl = SOURCE_URLS[source] || "#";
    const modalSource = document.getElementById('modal-source');
    modalSource.innerHTML = `${source} <i data-lucide="external-link" style="width:12px; height:12px; margin-left:4px;"></i>`;
    modalSource.onclick = () => window.open(sourceUrl, '_blank');
    modalSource.style.cursor = 'pointer';

    try {
        const res = await fetch(`${API_BASE}/preview/${id}`);
        const data = await res.json();
        
        renderPreviewChart(data.labels, data.values);
        document.getElementById('modal-insight').textContent = "Neural baseline suggests anomalous variance in this telemetry feed.";
        
    } catch (e) {
        console.error(e);
    }
    lucide.createIcons();
}

function closePreview() {
    document.getElementById('preview-modal').classList.add('hidden');
    document.body.style.overflow = 'auto'; // Unlock scroll
}

function renderPreviewChart(labels, values) {
    const ctx = document.getElementById('previewChart').getContext('2d');
    if (previewChart) previewChart.destroy();
    
    previewChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Metric Value',
                data: values,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}

// --- DETAILED PAGE LOGIC ---
async function exploreDetailedDataset(dataset) {
    navigateTo('dataset');
    
    document.getElementById('detailed-ds-title').textContent = dataset.title;
    
    const sourceUrl = SOURCE_URLS[dataset.source] || "#";
    const detailedSource = document.getElementById('detailed-ds-source');
    detailedSource.innerHTML = `${dataset.source} <i data-lucide="external-link" style="width:12px; height:12px; margin-left:4px;"></i>`;
    detailedSource.onclick = () => window.open(sourceUrl, '_blank');
    detailedSource.style.cursor = 'pointer';

    document.getElementById('detailed-ds-desc').textContent = dataset.description;
    
    const tagGrid = document.getElementById('detailed-ds-tags');
    tagGrid.innerHTML = dataset.parameters.map(p => `<span class="tag">${p}</span>`).join('');

    try {
        const res = await fetch(`${API_BASE}/preview/${dataset.id}`);
        const data = await res.json();
        
        renderDetailedChart(data.labels, data.values);
        renderDetailedMap(data.map_center);
        
    } catch (e) {
        console.error(e);
    }
}

function renderDetailedChart(labels, values) {
    const ctx = document.getElementById('detailedChart').getContext('2d');
    if (detailedChart) detailedChart.destroy();
    
    detailedChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Sensor Reading',
                data: values,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: '#94a3b8' } },
                y: { ticks: { color: '#94a3b8' } }
            }
        }
    });
}

function renderDetailedMap(center) {
    if (detailedMap) detailedMap.remove();
    detailedMap = L.map('detailedMap').setView(center, 5);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(detailedMap);
    L.circleMarker(center, { radius: 10, color: '#10b981', fillColor: '#10b981', fillOpacity: 0.6 }).addTo(detailedMap);
}

// --- GLOBAL DASHBOARD LOGIC ---
function initDashboardMap() {
    dashboardMap = L.map('globalMap').setView([20, 0], 2);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(dashboardMap);
}

// --- PAST DISASTERS LOGIC ---
const DISASTERS_DATA = [
    {
        id: 'dist-001',
        name: 'Indian Ocean Tsunami',
        year: '2004',
        loc: 'Sumatra, Indonesia (Regional)',
        deaths: '227,898',
        loss: '$14.0 Billion',
        area: '5,000+ Miles of coastline',
        desc: 'One of the deadliest natural disasters in history, triggered by a 9.1 magnitude earthquake.'
    },
    {
        id: 'dist-002',
        name: 'Hurricane Katrina',
        year: '2005',
        loc: 'USA (Gulf Coast)',
        deaths: '1,833',
        loss: '$125.0 Billion',
        area: '90,000 Sq Miles',
        desc: 'The costliest tropical cyclone on record, causing catastrophic flooding in New Orleans.'
    },
    {
        id: 'dist-003',
        name: 'Haiti Earthquake',
        year: '2010',
        loc: 'Port-au-Prince, Haiti',
        deaths: '222,570',
        loss: '$8.5 Billion',
        area: 'High-density urban core',
        desc: 'A devastating 7.0 magnitude earthquake that crippled the nations infrastructure.'
    },
    {
        id: 'dist-004',
        name: 'Tohoku Tsunami',
        year: '2011',
        loc: 'Japan (Pacific Coast)',
        deaths: '15,894',
        loss: '$235.0 Billion',
        area: '217 Sq Miles (Flooded)',
        desc: 'Triggered by a 9.0 quake, causing the Fukushima nuclear crisis and massive debris surge.'
    },
    {
        id: 'dist-005',
        name: 'Pakistan Floods',
        year: '2022',
        loc: 'Pakistan (National)',
        deaths: '1,739',
        loss: '$30.0 Billion',
        area: '1/3 of the Country',
        desc: 'Unprecedented monsoon rains led to the worst flooding in the nations history.'
    },
    {
        id: 'dist-006',
        name: 'Turkey-Syria Earthquake',
        year: '2023',
        loc: 'Turkey & Syria',
        deaths: '59,259',
        loss: '$104 Billion',
        area: '135,000 Sq Miles',
        desc: 'A catastrophic series of earthquakes causing massive structural collapse across two nations.'
    }
];

function renderDisasters() {
    const grid = document.getElementById('disaster-grid');
    if (!grid) return;
    grid.innerHTML = '';

    DISASTERS_DATA.forEach((d, index) => {
        const card = document.createElement('div');
        card.className = 'disaster-card glass-panel animate-fade-in';
        card.style.animationDelay = `${index * 0.1}s`;
        card.onclick = () => showDisasterDetail(d.id);

        card.innerHTML = `
            <div class="year-badge">${d.year}</div>
            <h3>${d.name}</h3>
            <div class="loc"><i data-lucide="map-pin" style="width:14px;"></i> ${d.loc}</div>
            <div class="stat-row-mini">
                <div class="mini-stat">
                    <span class="label">Deaths</span>
                    <span class="val">${d.deaths}</span>
                </div>
                <div class="mini-stat">
                    <span class="label">Loss</span>
                    <span class="val">${d.loss.split(' ')[0]}B</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    lucide.createIcons();
}

function showDisasterDetail(id) {
    const d = DISASTERS_DATA.find(item => item.id === id);
    if (!d) return;

    const modal = document.getElementById('preview-modal');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-title').textContent = d.name;
    
    const modalSource = document.getElementById('modal-source');
    modalSource.innerHTML = `<i data-lucide="calendar" style="width:14px;"></i> Year: ${d.year}`;
    modalSource.style.cursor = 'default';
    modalSource.onclick = null;

    // Custom Stats Body for Disasters
    const modalBody = document.querySelector('.modal-body');
    modalBody.innerHTML = `
        <div class="disaster-detail-overlay animate-fade-in">
            <div class="detail-stat-card">
                <div class="label">Total Deaths</div>
                <div class="val">${d.deaths}</div>
            </div>
            <div class="detail-stat-card">
                <div class="label">Economic Loss</div>
                <div class="val">${d.loss}</div>
            </div>
            <div class="detail-stat-card">
                <div class="label">Affected Area</div>
                <div class="val">${d.area}</div>
            </div>
            <div class="detail-stat-card">
                <div class="label">Location</div>
                <div class="val" style="font-size:1.1rem;">${d.loc}</div>
            </div>
        </div>
        <div class="glass-panel" style="margin-top:20px; padding:20px;">
            <p style="color:var(--text-muted); line-height:1.6;">${d.desc}</p>
        </div>
    `;

    document.getElementById('modal-insight').textContent = "Visualizing historical impact metrics for Earth science recurrence analysis.";
    lucide.createIcons();
}
