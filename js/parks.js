// parks.js

const socket = io("http://192.168.2.5:3000"); // Connexion Socket.IO
const API_URL = "http://192.168.2.5:3000/api/parcs";
const RESERVATION_API_URL = "http://192.168.2.5:3000/api/reservations";
const parkGridContainer = document.getElementById('parkGridContainer');
const parkSelectOptions = document.getElementById('parkSelectOptions');
const defaultPlaceholderImage = 'assets/images/placeholder.jpg'; 
let allParcsData = []; 
const toastContainer = document.getElementById('toastContainer');

// ===========================================
// FONCTION DE NOTIFICATION TOAST
// ===========================================
function showToast(message, type = 'info', duration = 4000) {
    if (!toastContainer) {
        console.warn('Toast Container non trouvé.', message);
        return;
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = '';
    if (type === 'success') icon = '✅';
    if (type === 'info') icon = '🚀';
    if (type === 'danger') icon = '❌';
    
    toast.innerHTML = `${icon} ${message}`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10); 

    setTimeout(() => {
        toast.classList.remove('show');
        toast.classList.add('hide'); 
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ===========================================
// FONCTIONS D'AFFICHAGE DES PARCS
// ===========================================
function createParkCardHTML(parc) {
    const allUrls = [
        parc.photo_url_1 || defaultPlaceholderImage,
        parc.photo_url_2 || defaultPlaceholderImage,
        parc.photo_url_3 || defaultPlaceholderImage
    ];
    
    const mainImageUrl = allUrls[0];
    const onErrorHtml = `this.onerror=null; this.src='${defaultPlaceholderImage}';`;

    const galleryHtml = allUrls.map((url, index) => 
        `<img src="${url}" alt="${parc.nom} view ${index + 1}" data-main-src="${url}">`
    ).join('');

    return `
      <div class="park-card" data-id="${parc.id}">
        <img src="${mainImageUrl}" alt="${parc.nom}" class="main-img" id="main-img-${parc.id}" 
             onerror="${onErrorHtml}">
        
        <div class="gallery" data-park-id="${parc.id}">
            ${galleryHtml}
        </div> 

        <div class="park-info">
          <h3>${parc.nom}</h3>
          <p>${parc.description}</p>
          <a href="#" class="btn-reservation reserve-btn">Book Now</a>
        </div>
      </div>
    `;
}

function attachGalleryListeners() {
    document.querySelectorAll('.park-card .gallery img').forEach(thumbnail => {
        thumbnail.onmouseover = function() {
            const parkId = this.closest('.gallery').getAttribute('data-park-id');
            const mainImage = document.getElementById(`main-img-${parkId}`);
            if (mainImage) {
                mainImage.src = this.getAttribute('data-main-src');
            }
        };
    });
    
    document.querySelectorAll('.park-card .gallery').forEach(galleryContainer => {
        galleryContainer.onmouseleave = function() {
            const parkId = this.getAttribute('data-park-id');
            const mainImage = document.getElementById(`main-img-${parkId}`);
            const firstThumbnailSrc = this.querySelector('img').getAttribute('data-main-src');
            if (mainImage && firstThumbnailSrc) {
                mainImage.src = firstThumbnailSrc;
            }
        };
    });
}

function updateReservationSelect(parcs) {
    if (!parkSelectOptions) return;

    parkSelectOptions.innerHTML = '';
    
    const defaultOption = document.createElement('option');
    defaultOption.value = "";
    defaultOption.textContent = "Sélectionnez un parc...";
    defaultOption.disabled = true;
    defaultOption.selected = true;
    parkSelectOptions.appendChild(defaultOption);

    parcs.forEach(parc => {
        const option = document.createElement('option');
        option.value = parc.nom; 
        option.textContent = parc.nom;
        parkSelectOptions.appendChild(option);
    });
}

function renderParkGrid() {
    if (allParcsData.length === 0) {
        parkGridContainer.innerHTML = '<div class="loading-message">Aucun parc n\'est disponible.</div>';
    } else {
        const htmlContent = allParcsData.map(createParkCardHTML).join('');
        parkGridContainer.innerHTML = htmlContent;
        attachGalleryListeners();
    }
    updateReservationSelect(allParcsData);
}

// ===========================================
// CHARGEMENT INITIAL DES PARCS
// ===========================================
async function loadParks() {
    const displayMessage = (message, isError = false) => {
        if (!parkGridContainer) return;
        parkGridContainer.innerHTML = `<div class="${isError ? 'error-message' : 'loading-message'}">${message}</div>`;
    };
    
    displayMessage('Chargement des parcs...');
    if (parkSelectOptions) parkSelectOptions.innerHTML = '<option value="" disabled selected>Chargement des options...</option>';

    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Erreur de connexion à l'API. Le serveur est-il actif?");
        
        allParcsData = await response.json();
        
        // AFFICHER IMMÉDIATEMENT les données chargées
        renderParkGrid();
        showToast(`✅ ${allParcsData.length} parcs chargés avec succès`, 'success');

    } catch (error) {
        console.error("Erreur de chargement de l'API:", error);
        displayMessage(`❌ Erreur: ${error.message}. L'affichage dynamique a échoué.`, true);
        showToast(`❌ Erreur de chargement: ${error.message}`, 'danger');
    }
}

// ===========================================
// GESTION DES ÉVÉNEMENTS SOCKET.IO
// ===========================================
socket.on('connect', () => {
    console.log('✅ Connecté au serveur Socket.IO');
    showToast('🔗 Connexion en temps réel activée', 'info', 2000);
});

socket.on('disconnect', () => {
    console.log('❌ Déconnecté du serveur Socket.IO');
    showToast('⚠️ Connexion perdue - Rechargement automatique', 'danger', 3000);
});

// Mises à jour en temps réel
socket.on('parc_added', (newParc) => {
    // Vérifier si le parc existe déjà
    const existingIndex = allParcsData.findIndex(p => p.id === newParc.id);
    if (existingIndex === -1) {
        allParcsData.push(newParc);
        renderParkGrid();
        showToast(`✅ NOUVEL ajout: Parc "${newParc.nom}" !`, 'success');
    }
});

socket.on('parc_updated', (updatedParc) => {
    const existingIndex = allParcsData.findIndex(p => p.id === updatedParc.id);
    if (existingIndex !== -1) {
        allParcsData[existingIndex] = updatedParc;
        renderParkGrid();
        showToast(`🔄 MISE À JOUR: Le parc "${updatedParc.nom}" a été modifié.`, 'info');
    }
});

socket.on('parc_deleted', (data) => {
    const deletedParc = allParcsData.find(p => p.id === data.id);
    const parcName = deletedParc ? deletedParc.nom : 'ID ' + data.id;

    allParcsData = allParcsData.filter(p => p.id !== data.id);
    renderParkGrid();
    showToast(`🗑️ SUPPRESSION: Le parc "${parcName}" a été supprimé.`, 'danger');
});

// ===========================================
// GESTION DU FORMULAIRE DE RÉSERVATION
// ===========================================
document.addEventListener('DOMContentLoaded', () => {
    // Charger les parcs immédiatement au chargement de la page
    loadParks(); 

    const reservationFormContainer = document.querySelector('.reservation-form');
    const reservationForm = reservationFormContainer ? reservationFormContainer.querySelector('form') : null;
    const reservationModal = document.getElementById('reservationFormContainer');

    if (reservationForm) {
        reservationForm.addEventListener('submit', async function(e) {
            e.preventDefault(); 

            const fullNameInput = this.querySelector('input[type="text"]');
            const emailInput = this.querySelector('input[type="email"]');
            const parkSelect = document.getElementById('parkSelectOptions');
            const dateInput = this.querySelector('input[type="date"]');

            const parkName = parkSelect.value;
            const fullName = fullNameInput.value;
            const email = emailInput.value;
            const visitDate = dateInput.value;

            // Validation basique
            if (!fullName || !email || !parkName || !visitDate) {
                showToast('❌ Veuillez remplir tous les champs', 'danger');
                return;
            }

            showToast(`🚀 Soumission de votre réservation pour ${parkName}...`, 'info', 2000);

            try {
                const response = await fetch(RESERVATION_API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ 
                        fullName: fullName, 
                        email: email, 
                        parkName: parkName, 
                        visitDate: visitDate 
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || "Échec de l'enregistrement de la réservation.");
                }
                
                const result = await response.json();
                
                // Fermer la modale
                if (reservationModal) {
                    reservationModal.style.display = 'none';
                }
                
                // Réinitialiser le formulaire
                reservationForm.reset();

                // Afficher le toast de succès
                showToast(`🎉 Merci ${fullName}! Votre réservation pour ${parkName} a été enregistrée.`, 'success', 5000);

            } catch (error) {
                console.error("Erreur lors de la soumission de la réservation:", error);
                showToast(`❌ Erreur: ${error.message}`, 'danger', 6000);
            }
        });
    }
});

// ===========================================
// GESTION DES ERREURS SOCKET
// ===========================================
socket.on('connect_error', (error) => {
    console.error('❌ Erreur de connexion Socket.IO:', error);
    // Continuer à fonctionner même sans Socket.IO
    showToast('⚠️ Mode hors ligne activé - Mises à jour limitées', 'danger', 3000);
});

socket.on('error', (error) => {
    console.error('❌ Erreur Socket.IO:', error);
});