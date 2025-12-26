// URLs des APIs (Assurez-vous que l'IP correspond à celle de votre serveur Node.js)
const API_ITINERAIRES_URL = "http://192.168.2.5:3000/api/itineraires";
const API_RESERVATIONS_URL = "http://192.168.2.5:3000/api/itinerary-bookings";

const itineraryGrid = document.querySelector('.itinerary-grid');
const tourSelectReservation = document.getElementById('tour-select-reservation');

// Fonction utilitaire pour échapper les caractères spéciaux HTML
function escapeHtml(text) {
    if (typeof text !== 'string') return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Génère le HTML pour une carte d'itinéraire à partir des données de l'API.
 */
function createItineraryCard(itineraire) {
    const { 
        id, 
        nom_tour, 
        points_interet, 
        route_possible_1, 
        route_possible_2, 
        route_possible_3 
    } = itineraire;
    
    // Gère les points d'intérêt (qui est un tableau de chaînes depuis le backend)
    const pointsListHtml = Array.isArray(points_interet) 
        ? points_interet.map(point => `<li>- ${escapeHtml(point)}</li>`).join('') 
        : `<li>- ${escapeHtml(String(points_interet))}</li>`;

    // ID unique pour le groupe de boutons/contenus
    const tourSlug = `tour-${id}`; 
    
    let buttonHtml = `<div class="itinerary-buttons">`;
    let contentHtml = '';
    
    const routes = [
        { key: 1, name: 'Possible One', route: route_possible_1 },
        { key: 2, name: 'Possible Two', route: route_possible_2 },
        { key: 3, name: 'Possible Three', route: route_possible_3 }
    ];

    routes.forEach(routeObj => {
        if (routeObj.route) {
            const isActive = routeObj.key === 1 ? ' active' : '';
            const contentId = `${tourSlug}-${routeObj.key}`;
            
            // Bouton
            buttonHtml += `<button class="btn-itinerary${isActive}" data-itinerary="${contentId}" data-tour-group="${tourSlug}"> ${routeObj.name}</button>`;
            
            // Contenu (ajoute <br> pour une meilleure lisibilité)
            const formattedRoute = escapeHtml(routeObj.route).replace(/ → /g, ' → <br>');

            contentHtml += `
                <div class="itinerary-content${isActive}" id="itinerary-${contentId}">     
                    ${formattedRoute}
                </div>
            `;
        }
    });

    buttonHtml += `</div>`;

    // Création de la carte complète
    return `
        <div class="itinerary-card" data-id="${id}" data-tour-name="${escapeHtml(nom_tour)}">
            <h3>${escapeHtml(nom_tour)}</h3>
            <ul>${pointsListHtml}</ul>
            
            ${buttonHtml}
            
            ${contentHtml}
            
            <a href="#" class="btn-reserve-itineraire">Reserve</a>
        </div>
    `;
}

// Fonction pour ré-attacher les écouteurs de bouton d'itinéraire
function attachItineraryListeners() {
    const buttons = document.querySelectorAll('.btn-itinerary');
    const contents = document.querySelectorAll('.itinerary-content');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const itineraryId = btn.getAttribute('data-itinerary'); // Ex: tour-1-1
            const tourGroup = btn.getAttribute('data-tour-group'); // Ex: tour-1

            // 1. Désactiver les boutons et contenus du même groupe
            document.querySelectorAll(`.btn-itinerary[data-tour-group="${tourGroup}"]`).forEach(b => {
                b.classList.remove('active');
            });
            document.querySelectorAll(`.itinerary-content[id^="itinerary-${tourGroup}"]`).forEach(c => {
                c.classList.remove('active');
            });

            // 2. Activer le bouton et le contenu cliqué
            btn.classList.add('active');
            document.getElementById(`itinerary-${itineraryId}`).classList.add('active');
        });
    });
}

// Fonction pour attacher les écouteurs de réservation
function attachReservationListeners(allItineraries) {
    const reserveButtons = document.querySelectorAll('.btn-reserve-itineraire');
    const headerReserveBtn = document.querySelector('.actions .btn-reservation');
    const reservationModal = document.getElementById('reservationFormContainer');
    const closeFormBtn = document.getElementById('closeForm');

    // Pré-remplir la liste déroulante du modal
    if (tourSelectReservation.options.length === 1) { // Seulement l'option '-- Select --'
        allItineraries.forEach(itin => {
            const option = document.createElement('option');
            option.value = itin.nom_tour;
            option.textContent = itin.nom_tour;
            tourSelectReservation.appendChild(option);
        });
    }
    
    // Écouteur pour ouvrir le modal depuis les cartes d'itinéraire
    reserveButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            
            const card = btn.closest('.itinerary-card');
            const tourName = card ? card.getAttribute('data-tour-name') : null;
            
            // Si le bouton est cliqué depuis une carte spécifique, présélectionner le tour
            if (tourName) {
                tourSelectReservation.value = tourName;
            } else {
                 tourSelectReservation.value = ""; // Remet à '-- Select --' si c'est le bouton du header
            }
            
            reservationModal.style.display = 'flex';
        });
    });

    // Écouteur pour le bouton de réservation du header
    if (headerReserveBtn) {
        headerReserveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            tourSelectReservation.value = ""; // Réinitialiser la sélection
            reservationModal.style.display = 'flex';
        });
    }

    // Écouteurs pour fermer le modal (croix et clic extérieur)
    closeFormBtn.addEventListener('click', () => {
        reservationModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === reservationModal) {
            reservationModal.style.display = 'none';
        }
    });
}

// Fonction principale pour le chargement des données des itinéraires
async function loadItineraries() {
    itineraryGrid.innerHTML = '<p class="loading-message">Chargement des itinéraires...</p>';
    try {
        const response = await fetch(API_ITINERAIRES_URL);
        
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }
        const itineraries = await response.json();

        if (itineraries.length === 0) {
            itineraryGrid.innerHTML = '<p class="no-data-message">Aucun itinéraire disponible pour le moment.</p>';
            return;
        }

        // Générer le HTML
        let allCardsHtml = '';
        itineraries.forEach(itineraire => {
            allCardsHtml += createItineraryCard(itineraire);
        });
        
        // Afficher le HTML dans la grille
        itineraryGrid.innerHTML = allCardsHtml;
        
        // Attacher les écouteurs aux nouveaux éléments
        attachItineraryListeners();
        attachReservationListeners(itineraries);
        
    } catch (error) {
        console.error("Erreur lors du chargement des itinéraires:", error);
        itineraryGrid.innerHTML = `<p class="error-message">❌ Impossible de charger les itinéraires. Veuillez vérifier la connexion au backend (${API_ITINERAIRES_URL}).</p>`;
    }
}

// Gestion de la soumission du formulaire de réservation
document.getElementById('itineraryBookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitButton = e.target.querySelector('.btn-submit');
    const originalText = submitButton.textContent;
    
    // Désactiver le bouton pendant l'envoi
    submitButton.disabled = true;
    submitButton.textContent = 'Envoi en cours...';
    
    try {
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        
        console.log('Données envoyées:', data);
        
        const response = await fetch(API_RESERVATIONS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Afficher un message de succès
            showToast(result.message, 'success');
            e.target.reset(); // Réinitialiser le formulaire
            document.getElementById('reservationFormContainer').style.display = 'none';
        } else {
            showToast(result.message, 'error');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showToast('Erreur de connexion au serveur. Veuillez réessayer.', 'error');
    } finally {
        // Réactiver le bouton
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
});

// Fonction pour afficher les notifications
function showToast(message, type = 'info') {
    // Créer un conteneur toast s'il n'existe pas
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
        `;
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    toast.style.cssText = `
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 12px 20px;
        margin-bottom: 10px;
        border-radius: 4px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// Ajouter les styles CSS pour les animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Gestion du menu mobile
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        document.getElementById('burgerIcon').classList.toggle('hidden');
        document.getElementById('closeIcon').classList.toggle('hidden');
    });
}

// Lancer le chargement des itinéraires au démarrage
document.addEventListener('DOMContentLoaded', function() {
    loadItineraries();
});