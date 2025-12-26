// NAVBAR TOGGLE

const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const burgerIcon = document.getElementById('burgerIcon');
const closeIcon = document.getElementById('closeIcon');

menuToggle.addEventListener('click', () => {
  const isActive = navMenu.classList.toggle('active');
  burgerIcon.style.display = isActive ? 'none' : 'inline';
  closeIcon.style.display = isActive ? 'inline' : 'none';
});

// Fermer menu au clic sur un lien
document.querySelectorAll('#navMenu a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');
    burgerIcon.style.display = 'inline';
    closeIcon.style.display = 'none';
  });
});

// ==========================
// FORMULAIRE MODAL (STATIC + DYNAMIC)
// ==========================
const reserveBtns = document.querySelectorAll('.reserve-btn, #heroBookNow, .btn-reservation');
const reservationContainer = document.getElementById('reservationFormContainer');

let formContainer = document.querySelector('.reservation-form-container');
if (!formContainer) {
  formContainer = document.createElement('div');
  formContainer.classList.add('reservation-form-container');
  formContainer.innerHTML = `
    <div class="reservation-form">
      <span id="dynamicCloseForm">✖</span>
      <h2>Book Your Tour</h2>
      <form>
        <label for="name">Full Name:</label>
        <input type="text" id="name" required>

        <label for="email">Email:</label>
        <input type="email" id="email" required>

        <label for="tour">Choose Tour:</label>
        <select id="tour" required>
          <option value="">Select Tour</option>
          <option value="Andasibe-Mantadia">Andasibe-Mantadia</option>
          <option value="Andringitra">Andringitra</option>
          <option value="Ranomafana">Ranomafana</option>
          <option value="Marojejy">Marojejy</option>
          <option value="Isalo">Isalo</option>
          <option value="Tsingy">Tsingy de Bemaraha</option>
        </select>

        <label for="date">Preferred Date:</label>
        <input type="date" id="date" required>

        <button type="submit">Reserve Now</button>
      </form>
    </div>
  `;
  document.body.appendChild(formContainer);
  formContainer.style.display = 'none';
}

// Styles rapides (pour s’assurer que le modal fonctionne même sans CSS)
Object.assign(formContainer.style, {
  position: 'fixed',
  top: '0',
  left: '0',
  width: '100%',
  height: '100%',
  background: 'rgba(0,0,0,0.7)',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: '2000',
  display: 'none'
});
Object.assign(formContainer.querySelector('.reservation-form').style, {
  background: '#fff',
  padding: '30px',
  borderRadius: '15px',
  width: '90%',
  maxWidth: '500px',
  position: 'relative',
  boxShadow: '0 6px 20px rgba(0,0,0,0.3)'
});

// Bouton ✖ du formulaire
const dynamicCloseForm = formContainer.querySelector('#dynamicCloseForm');
Object.assign(dynamicCloseForm.style, {
  position: 'absolute',
  top: '10px',
  right: '15px',
  cursor: 'pointer',
  fontSize: '1.5rem',
  color: '#004d40'
});

// Ouvrir formulaire au clic
reserveBtns.forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    formContainer.style.display = 'flex';
  });
});

// Fermer via le ✖
dynamicCloseForm.addEventListener('click', () => {
  formContainer.style.display = 'none';
});

// Fermer si clic à l’extérieur
window.addEventListener('click', e => {
  if (e.target === formContainer) {
    formContainer.style.display = 'none';
  }
});

// Soumission du formulaire
formContainer.querySelector('form').addEventListener('submit', e => {
  e.preventDefault();
  alert('✅ Thank you! Your reservation has been submitted.');
  formContainer.style.display = 'none';
  e.target.reset();
});

// ==========================
// GALLERY SLIDER AUTO
// ==========================
document.querySelectorAll('.gallery-slider').forEach(slider => {
  const images = slider.querySelectorAll('img');
  let current = 0;
  setInterval(() => {
    images.forEach((img, index) => {
      img.style.display = index === current ? 'block' : 'none';
    });
    current = (current + 1) % images.length;
  }, 2500);
});

document.querySelectorAll('.park-card').forEach(card => {
  const gallery = card.querySelector('.gallery');
  if (!gallery) return;
  
  let current = 0;
  const images = gallery.querySelectorAll('img');

  card.addEventListener('mouseenter', () => {
    images.forEach((img, i) => img.style.display = i === 0 ? 'block' : 'none');
    current = 0;
    card.sliderInterval = setInterval(() => {
      images.forEach((img, i) => img.style.display = i === current ? 'block' : 'none');
      current = (current + 1) % images.length;
    }, 2000); // change toutes les 2 secondes
  });

  card.addEventListener('mouseleave', () => {
    clearInterval(card.sliderInterval);
    images.forEach(img => img.style.display = 'none'); // cache la galerie
  });
});

// Formulaire de contact
const contactForm = document.querySelector('.contact form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('✅ Thank you! Your message has been sent.');
    contactForm.reset();
  });
}


// Création dynamique du modal de confirmation
const contactModal = document.createElement('div');
contactModal.classList.add('contact-modal');
contactModal.innerHTML = `
  <div class="contact-modal-content">
    <span id="closeContactModal">&times;</span>
    <h2>Merci !</h2>
    <p>Votre message a été envoyé avec succès. Nous vous répondrons bientôt.</p>
  </div>
`;
document.body.appendChild(contactModal);
contactModal.style.display = 'none';

// Styles dynamiques (optionnel si tu veux tout gérer en CSS)
Object.assign(contactModal.style, {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: 'rgba(0,0,0,0.7)',
  justifyContent: 'center',
  alignItems: 'center',
  display: 'flex',
  zIndex: '3000'
});

const contactModalContent = contactModal.querySelector('.contact-modal-content');
contactModalContent.style.cssText = `
  background: #fff;
  padding: 30px 40px;
  border-radius: 15px;
  text-align: center;
  max-width: 400px;
  animation: popIn 0.4s ease;
  position: relative;
`;

const closeContactModal = document.getElementById('closeContactModal');
closeContactModal.style.cssText = `
  position: absolute;
  top: 10px;
  right: 15px;
  cursor: pointer;
  font-size: 1.5rem;
  color: #004d40;
`;

// Animation CSS
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes popIn {
    0% { transform: scale(0.5); opacity: 0; }
    100% { transform: scale(1); opacity: 1; }
  }
`;
document.head.appendChild(styleSheet);

// Formulaire contact submit
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    contactModal.style.display = 'flex';
    contactForm.reset();
  });
}

// Fermer modal de confirmation
closeContactModal.addEventListener('click', () => {
  contactModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
  if (e.target === contactModal) {
    contactModal.style.display = 'none';
  }
});

// ==========================
// ANIMATION PARK-CARDS
// ==========================
const parkCards = document.querySelectorAll('.park-card');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

parkCards.forEach(card => observer.observe(card));

document.addEventListener("DOMContentLoaded", () => {
    const cards = document.querySelectorAll(".park-card");

    const revealCards = () => {
      const triggerBottom = window.innerHeight * 0.85;

      cards.forEach(card => {
        const cardTop = card.getBoundingClientRect().top;

        if (cardTop < triggerBottom) {
          card.classList.add("show");
        } else {
          card.classList.remove("show");
        }
      });
    };

    window.addEventListener("scroll", revealCards);
    revealCards(); 
  });






