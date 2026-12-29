document.addEventListener('DOMContentLoaded', () => {
  const cfg = window.SITE_CONFIG || {};

  document.querySelectorAll('[data-config="company-name"]').forEach((el) => {
    if (cfg.companyName) el.textContent = cfg.companyName;
  });
  document.querySelectorAll('[data-config="contact-email"]').forEach((el) => {
    if (!cfg.contactEmail) return;
    el.textContent = cfg.contactEmail;
    if (el.tagName === 'A') el.href = `mailto:${cfg.contactEmail}`;
  });
  document.querySelectorAll('[data-config="contact-phone"]').forEach((el) => {
    if (!cfg.contactPhoneDisplay) return;
    el.textContent = cfg.contactPhoneDisplay;
    if (el.tagName === 'A' && cfg.contactPhoneHref) el.href = cfg.contactPhoneHref;
  });

  // Navigation mobile
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      mainNav.classList.toggle('is-open');
      navToggle.textContent = isExpanded ? 'Menu' : 'Fermer';
    });
  }

  // Formulaire devis via Web3Forms (avec bascule mailto en secours)
  const form = document.getElementById('quoteForm');
  const feedback = document.getElementById('formFeedback');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contactName')?.value.trim();
    const phone = document.getElementById('contactPhone')?.value.trim();
    const postal = document.getElementById('contactPostal')?.value.trim();

    if (!name || !phone || !postal) {
      if (feedback) {
        feedback.textContent = 'Merci de renseigner votre nom, votre téléphone et la commune du chantier.';
        feedback.classList.add('is-visible');
      }
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Envoi en cours...';

    const formData = new FormData(form);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const json = await response.json();
      if (response.status === 200 && json.success) {
        form.reset();
        if (feedback) {
          feedback.textContent = 'Votre demande a bien été envoyée. Nous vous recontactons sous 48h ouvrées.';
          feedback.classList.add('is-visible');
        }
      } else {
        throw new Error(json.message || 'Erreur Web3Forms');
      }
    } catch (err) {
      const subject = `[Devis Plâtrerie - ${postal}] ${formData.get('prestation') || 'Travaux plâtrerie'}`;
      const body = [
        `Nom : ${name}`,
        `Téléphone : ${phone}`,
        `E-mail : ${formData.get('email') || 'Non renseigné'}`,
        `Commune : ${postal}`,
        `Prestation : ${formData.get('prestation') || ''}`,
        `Surface : ${formData.get('surface_m2') || 'À estimer'} m²`,
        `État des murs : ${formData.get('etat_murs') || ''}`,
        ``,
        `Précisions : ${formData.get('message') || ''}`
      ].join('\n');
      if (feedback) {
        feedback.innerHTML = `Envoi direct indisponible. <a href="mailto:${cfg.contactEmail || 'tps.toulouse31@gmail.com'}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}" style="text-decoration:underline;font-weight:700;">Cliquez ici pour envoyer par e-mail</a>.`;
        feedback.classList.add('is-visible');
      }
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  });
});
