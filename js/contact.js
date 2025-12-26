// js/contact.js

// Configuration
const API_URL = 'http://192.168.2.5:3000/api';

// Fonction pour afficher les toasts
function showToast(message, type = 'info', duration = 5000) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        // Créer le conteneur de toasts s'il n'existe pas
        const container = document.createElement('div');
        container.id = 'toastContainer';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '';
    switch(type) {
        case 'success':
            icon = '✅';
            break;
        case 'error':
            icon = '❌';
            break;
        case 'info':
            icon = '💡';
            break;
        default:
            icon = '💡';
    }
    
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 1.2em;">${icon}</span>
            <span>${message}</span>
        </div>
    `;
    
    document.getElementById('toastContainer').appendChild(toast);
    
    // Animation d'entrée
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Suppression après la durée
    setTimeout(() => {
        toast.classList.remove('show');
        toast.classList.add('hide');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, duration);
}

// Fonction de validation d'email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initialisation de la page Contact...');
    
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formLoading = document.getElementById('formLoading');
    const charCount = document.getElementById('charCount');
    const messageTextarea = document.getElementById('message');
    
    // Vérifier que les éléments existent
    if (!contactForm) {
        console.error('❌ Formulaire de contact non trouvé');
        return;
    }
    
    if (!submitBtn) {
        console.error('❌ Bouton d\'envoi non trouvé');
        return;
    }
    
    console.log('✅ Formulaire de contact trouvé');

    // Compteur de caractères pour le message
    if (messageTextarea && charCount) {
        messageTextarea.addEventListener('input', function() {
            const length = this.value.length;
            charCount.textContent = length;
            
            if (length > 900) {
                charCount.style.color = '#ef4444';
            } else if (length > 700) {
                charCount.style.color = '#f59e0b';
            } else {
                charCount.style.color = '#6b7280';
            }
        });
        
        // Initialiser le compteur
        charCount.textContent = messageTextarea.value.length;
    }
    
    // Soumission du formulaire
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('📨 Soumission du formulaire...');
        
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        
        // Validation côté client
        if (!fullName || !email || !message) {
            showToast('Please fill in all required fields', 'error');
            return;
        }
        
        if (fullName.length < 2) {
            showToast('Please enter a valid name', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }
        
        if (message.length < 10) {
            showToast('Please write a more detailed message (at least 10 characters)', 'error');
            return;
        }
        
        // Désactiver le bouton et afficher le loading
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        if (formLoading) formLoading.classList.add('show');
        
        try {
            console.log('📤 Envoi du message à l\'API...');
            const response = await fetch(`${API_URL}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName: fullName,
                    email: email,
                    message: message
                })
            });
            
            console.log('📥 Réponse reçue:', response.status);
            
            if (response.ok) {
                const result = await response.json();
                console.log('✅ Message envoyé avec succès:', result);
                showToast('🎉 Message sent successfully! We\'ll get back to you soon.', 'success', 6000);
                contactForm.reset();
                if (charCount) {
                    charCount.textContent = '0';
                    charCount.style.color = '#6b7280';
                }
            } else {
                const error = await response.json();
                console.error('❌ Erreur API:', error);
                showToast('Error: ' + error.error, 'error');
            }
        } catch (error) {
            console.error('❌ Erreur réseau:', error);
            showToast('Network error: Unable to send message. Please check your connection and try again.', 'error');
        } finally {
            // Réactiver le bouton et cacher le loading
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            if (formLoading) formLoading.classList.remove('show');
        }
    });
    
    // Gestion du formulaire modal de réservation
    const reservationModal = document.getElementById('reservationFormContainer');
    const closeFormBtn = document.getElementById('closeForm');
    const heroBookNow = document.getElementById('heroBookNow');
    
    if (heroBookNow && reservationModal) {
        heroBookNow.addEventListener('click', (e) => {
            e.preventDefault();
            reservationModal.style.display = 'flex';
        });
    }
    
    if (closeFormBtn && reservationModal) {
        closeFormBtn.addEventListener('click', () => {
            reservationModal.style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === reservationModal) {
                reservationModal.style.display = 'none';
            }
        });
    }
    
    // Menu mobile
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const burgerIcon = document.getElementById('burgerIcon');
    const closeIcon = document.getElementById('closeIcon');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navMenu.style.display === 'block';
            navMenu.style.display = isOpen ? 'none' : 'block';
            if (burgerIcon) burgerIcon.style.display = isOpen ? 'block' : 'none';
            if (closeIcon) closeIcon.style.display = isOpen ? 'none' : 'block';
        });
    }
    
    // Language dropdown
    const languageDropdown = document.getElementById('languageDropdown');
    if (languageDropdown) {
        languageDropdown.addEventListener('click', (e) => {
            if (e.target.tagName === 'LI') {
                const lang = e.target.getAttribute('data-lang');
                showToast(`Language changed to ${e.target.textContent}`, 'info', 3000);
                // Ici vous pouvez implémenter le changement de langue
            }
        });
    }
    
    console.log('✅ Page Contact initialisée avec succès');
});

// Gestion des erreurs globales
window.addEventListener('error', function(e) {
    console.error('Erreur globale:', e.error);
});