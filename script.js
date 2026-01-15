/* ========================================
   TISSOT INTRANET - JAVASCRIPT COMPLET
   Actualités, visites et calendrier dynamique
   ======================================== */

let newsData = [];
let visitsData = [];
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let editingVisitId = null;

// ========================================
// INITIALISATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
    loadNewsFromStorage();
    loadVisitsFromStorage();
    cleanOldNews();
    displayNews();
    displayVisits();
    updateCalendar();
    initEventListeners();
});

// ========================================
// THEME
// ========================================
function loadTheme() {
    const savedTheme = localStorage.getItem('tissotTheme') || 'dark';
    const themeToggleInput = document.getElementById('themeToggle');
    const switchBall = document.querySelector('.switch-ball');

    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeToggleInput.checked = true;
        switchBall.textContent = '☀️';
    } else {
        document.body.classList.remove('light-theme');
        themeToggleInput.checked = false;
        switchBall.textContent = '🌙';
    }
}

function toggleTheme(isChecked) {
    const switchBall = document.querySelector('.switch-ball');
    if (isChecked) {
        document.body.classList.add('light-theme');
        switchBall.textContent = '☀️';
        localStorage.setItem('tissotTheme', 'light');
        showNotification('Thème clair activé', 'info');
    } else {
        document.body.classList.remove('light-theme');
        switchBall.textContent = '🌙';
        localStorage.setItem('tissotTheme', 'dark');
        showNotification('Thème sombre activé', 'info');
    }
}

// ========================================
// EVENT LISTENERS
// ========================================
function initEventListeners() {
    document.getElementById('themeToggle').addEventListener('change', e => toggleTheme(e.target.checked));
    document.getElementById('newsForm').addEventListener('submit', handleNewsSubmit);
    document.getElementById('visitForm').addEventListener('submit', handleVisitSubmit);

    document.getElementById('prevMonth').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) { currentMonth = 11; currentYear--; }
        updateCalendar();
    });
    document.getElementById('nextMonth').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) { currentMonth = 0; currentYear++; }
        updateCalendar();
    });

    const visitDateInput = document.getElementById('visitDate');
    const now = new Date();
    visitDateInput.min = now.toISOString().slice(0,16);
    
    const newsDateInput = document.getElementById('newsDate');
    newsDateInput.min = now.toISOString().slice(0,16);
}

// ========================================
// Téléchargement des PDFs
// ========================================
const pdfFiles = [
    "./Documents/Regle_Parking.pdf",
    "./Documents/Regle_Cafeteria.pdf",
    "./Documents/Demande_Conger.dotx"
];

const pdfButtons = document.querySelectorAll('#rh .document-card .btn');

pdfButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        const link = document.createElement('a');
        link.href = pdfFiles[index];
        link.download = pdfFiles[index].split('/').pop();
        link.click();
    });
});

// ========================================
// ACTUALITES
// ========================================
function handleNewsSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('newsTitle').value;
    const content = document.getElementById('newsContent').value;
    const dateInput = document.getElementById('newsDate').value;

    if (!dateInput) { 
        alert("⚠️ Veuillez sélectionner une date et heure pour l'actualité !"); 
        return; 
    }

    const newsDate = new Date(dateInput);

    const news = {
        id: Date.now(),
        title,
        content,
        date: newsDate
    };

    newsData.push(news);
    saveNewsToStorage();
    displayNews();
    e.target.reset();
    showNotification('Actualité ajoutée avec succès !', 'success');
}

function displayNews() {
    const newsList = document.getElementById('newsList');
    cleanOldNews();

    // Trier par date croissante
    const sortedNews = newsData.sort((a,b) => a.date - b.date);
    const toDisplay = sortedNews.slice(0,3); // maximum 3 actualités

    if(toDisplay.length === 0) {
        newsList.innerHTML = '<p style="text-align:center; padding:2rem; color: var(--tissot-pink);">Aucune actualité pour le moment.</p>';
        return;
    }

    newsList.innerHTML = toDisplay.map(news => {
        const dateStr = news.date.toLocaleDateString('fr-FR', {
            day: 'numeric', 
            month: 'long', 
            year: 'numeric'
        });
        const timeStr = news.date.toLocaleTimeString('fr-FR', {
            hour: '2-digit', 
            minute: '2-digit'
        });
        
        return `
            <div class="news-item" data-id="${news.id}">
                <h4>${news.title}</h4>
                <div class="date">${dateStr} à ${timeStr}</div>
                <p>${news.content}</p>
                <button class="btn-delete" onclick="deleteNews(${news.id})">Supprimer</button>
            </div>
        `;
    }).join('');
}

function deleteNews(id) {
    newsData = newsData.filter(n => n.id !== id);
    saveNewsToStorage();
    displayNews();
    showNotification('Actualité supprimée', 'info');
}

function saveNewsToStorage() {
    localStorage.setItem('tissotNewsData', JSON.stringify(newsData));
}

function loadNewsFromStorage() {
    const stored = localStorage.getItem('tissotNewsData');
    if (stored) {
        newsData = JSON.parse(stored).map(n => ({ ...n, date: new Date(n.date) }));
    } else {
        // Actualités par défaut avec heure
        const now = new Date();
        newsData = [
            { 
                id: 1, 
                title: "Lancement PRX PowerMatic 80", 
                content: "Nouvelle collection avec boîtier en titane.", 
                date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0)
            },
            { 
                id: 2, 
                title: "Portes ouvertes manufacture", 
                content: "Découvrez notre manufacture le 20 janvier 2026.", 
                date: new Date(2026, 0, 20, 14, 0)
            },
            { 
                id: 3, 
                title: "Partenariat MotoGP™", 
                content: "Renouvellement du partenariat pour 5 ans.", 
                date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 11, 30)
            }
        ];
        saveNewsToStorage();
    }
}

// Supprimer les actualités passées automatiquement
function cleanOldNews() {
    const now = new Date();
    newsData = newsData.filter(n => n.date >= now);
}

// ========================================
// VISITES
// ========================================
function handleVisitSubmit(e) {
    e.preventDefault();
    const company = document.getElementById('visitCompany').value;
    const reason = document.getElementById('visitReason').value;
    const dateTimeInput = document.getElementById('visitDate').value;
    const selectedDate = new Date(dateTimeInput);
    const now = new Date();
    
    if (selectedDate < now) { 
        alert("⚠️ Vous ne pouvez pas ajouter une visite dans le passé !"); 
        return; 
    }

    if(editingVisitId) {
        const idx = visitsData.findIndex(v => v.id === editingVisitId);
        if(idx !== -1) {
            visitsData[idx] = { 
                ...visitsData[idx], 
                company, 
                reason, 
                dateTime: selectedDate 
            };
        }
        editingVisitId = null;
        showNotification('Visite modifiée avec succès !', 'success');
    } else {
        visitsData.push({ 
            id: Date.now(), 
            company, 
            reason, 
            dateTime: selectedDate 
        });
        showNotification('Visite ajoutée !', 'success');
    }

    visitsData.sort((a,b) => a.dateTime - b.dateTime);
    saveVisitsToStorage();
    displayVisits();
    updateCalendar();
    e.target.reset();
}

function displayVisits() {
    const visitsList = document.getElementById('visitsList');
    const container = document.querySelector('.visits-list');

    const upcoming = visitsData.filter(v => v.dateTime >= new Date()).sort((a,b) => a.dateTime - b.dateTime);
    
    if(upcoming.length === 0) { 
        visitsList.innerHTML = '<p style="text-align:center; padding:2rem; color: var(--tissot-pink);">Aucune visite prévue.</p>';
        container.classList.remove('has-scroll');
        return;
    }

    if(upcoming.length > 6) container.classList.add('has-scroll');
    else container.classList.remove('has-scroll');

    visitsList.innerHTML = upcoming.map(v => {
        const date = v.dateTime.toLocaleDateString('fr-FR', {
            day: 'numeric', 
            month: 'long', 
            year: 'numeric'
        });
        const time = v.dateTime.toLocaleTimeString('fr-FR', {
            hour: '2-digit', 
            minute: '2-digit'
        });
        return `
            <div class="visit-item" data-id="${v.id}">
                <div class="visit-info">
                    <h4>${v.reason}</h4>
                    <div class="date">${date} à ${time}</div>
                    <div>${v.company}</div>
                </div>
                <div class="visit-actions">
                    <button class="btn-edit" onclick="editVisit(${v.id})">✏️ Modifier</button>
                    <button class="btn-delete" onclick="deleteVisit(${v.id})">Supprimer</button>
                </div>
            </div>
        `;
    }).join('');
}

function editVisit(id) {
    const v = visitsData.find(v => v.id === id);
    if(!v) return;
    
    document.getElementById('visitCompany').value = v.company;
    document.getElementById('visitReason').value = v.reason;
    document.getElementById('visitDate').value = v.dateTime.toISOString().slice(0,16);
    editingVisitId = id;
    document.getElementById('visitForm').scrollIntoView({behavior: 'smooth', block: 'center'});
    showNotification('Mode modification activé', 'info');
}

function deleteVisit(id) {
    visitsData = visitsData.filter(v => v.id !== id);
    saveVisitsToStorage();
    displayVisits();
    updateCalendar();
    showNotification('Visite supprimée', 'info');
}

function saveVisitsToStorage() {
    localStorage.setItem('tissotVisitsData', JSON.stringify(
        visitsData.map(v => ({...v, dateTime: v.dateTime.toISOString()}))
    ));
}

function loadVisitsFromStorage() {
    const stored = localStorage.getItem('tissotVisitsData');
    if(stored) {
        visitsData = JSON.parse(stored).map(v => ({
            ...v, 
            dateTime: new Date(v.dateTime)
        }));
    } else {
        // 3 visites par défaut
        visitsData = [
            {
                id: 1, 
                company: "Swatch Group Holding", 
                reason: "Réunion Conseil", 
                dateTime: new Date(2026, 2, 10, 9, 0)
            },
            {
                id: 2, 
                company: "Bureau Veritas", 
                reason: "Audit ISO", 
                dateTime: new Date(2026, 2, 15, 14, 0)
            },
            {
                id: 3, 
                company: "ETA SA", 
                reason: "Présentation mouvements", 
                dateTime: new Date(2026, 2, 22, 10, 30)
            }
        ];
        saveVisitsToStorage();
    }
}

// ========================================
// CALENDRIER
// ========================================
function updateCalendar() {
    const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
    document.getElementById('currentMonthYear').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';

    ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].forEach(d => {
        const el = document.createElement('div'); 
        el.className = 'calendar-day-header'; 
        el.textContent = d; 
        grid.appendChild(el);
    });

    const firstDay = new Date(currentYear, currentMonth, 1);
    let startDay = firstDay.getDay(); 
    startDay = startDay === 0 ? 6 : startDay - 1;
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for(let i = 0; i < startDay; i++) {
        const e = document.createElement('div'); 
        e.className = 'calendar-day empty'; 
        grid.appendChild(e);
    }

    const today = new Date(); 
    today.setHours(0,0,0,0);

    for(let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        const d = new Date(currentYear, currentMonth, day); 
        d.setHours(0,0,0,0);

        if(d.getTime() === today.getTime()) dayEl.classList.add('today');

        const hasVisit = visitsData.some(v => { 
            const vd = new Date(v.dateTime); 
            vd.setHours(0,0,0,0); 
            return vd.getTime() === d.getTime(); 
        });
        
        if(hasVisit) dayEl.classList.add('has-visit');

        if(d >= today) dayEl.addEventListener('click', () => showVisitsPopup(d));
        
        grid.appendChild(dayEl);
        dayEl.textContent = day;
    }
}

// ========================================
// VISITES POPUP
// ========================================
function showVisitsPopup(date) {
    const existing = document.getElementById('visitsPopup');
    if(existing) existing.remove();

    const popup = document.createElement('div');
    popup.id = 'visitsPopup';
    popup.style.position = 'fixed';
    popup.style.background = 'var(--bg-card)';
    popup.style.color = 'var(--text-primary)';
    popup.style.padding = '1.5rem 2rem';
    popup.style.borderRadius = '12px';
    popup.style.border = '2px solid var(--tissot-red)';
    popup.style.zIndex = '1000';
    popup.style.top = '50%';
    popup.style.left = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    popup.style.minWidth = '350px';
    popup.style.maxWidth = '500px';
    popup.style.boxShadow = '0 8px 32px var(--shadow-color)';

    const dayVisits = visitsData.filter(v => {
        const vd = new Date(v.dateTime); 
        vd.setHours(0,0,0,0);
        return vd.getTime() === date.getTime();
    });

    popup.innerHTML = `<h4 style="color: var(--tissot-red); margin-bottom: 1rem;">Visites du ${date.toLocaleDateString('fr-FR')}</h4>`;
    
    if(dayVisits.length === 0) {
        popup.innerHTML += '<p>Aucune visite prévue ce jour.</p>';
    } else {
        popup.innerHTML += dayVisits.map(v => `
            <p style="margin-bottom: 0.75rem; padding: 0.5rem; background: var(--bg-input); border-radius: 8px;">
                <strong style="color: var(--tissot-red);">${v.reason}</strong><br>
                ${v.company}<br>
                <span style="color: var(--tissot-pink);">${v.dateTime.toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'})}</span>
            </p>
        `).join('');
    }

    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Fermer';
    closeBtn.className = 'btn';
    closeBtn.style.marginTop = '1rem';
    closeBtn.style.width = '100%';
    closeBtn.onclick = () => popup.remove();
    popup.appendChild(closeBtn);

    document.body.appendChild(popup);
}

// ========================================
// NOTIFICATIONS
// ========================================
function showNotification(message, type = 'info') {
    const n = document.createElement('div'); 
    n.className = `notification notification-${type}`; 
    n.textContent = message;
    document.body.appendChild(n);
    setTimeout(() => n.classList.add('show'), 10);
    setTimeout(() => { 
        n.classList.remove('show'); 
        setTimeout(() => n.remove(), 300); 
    }, 3000);
}