/* VOLTORA — scripts du site (vanilla, sans dépendance) */
document.documentElement.classList.add('js');

/* ---------- Menu mobile ---------- */
(() => {
  const btn = document.querySelector('.burger');
  const nav = document.getElementById('menu');
  const voile = document.querySelector('.voile');
  if (!btn || !nav) return;
  const basculer = (ouvrir) => {
    btn.setAttribute('aria-expanded', String(ouvrir));
    btn.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');
    nav.classList.toggle('ouvert', ouvrir);
    voile && voile.classList.toggle('ouvert', ouvrir);
    document.documentElement.style.overflow = ouvrir ? 'hidden' : '';
  };
  btn.addEventListener('click', () => basculer(btn.getAttribute('aria-expanded') !== 'true'));
  voile && voile.addEventListener('click', () => basculer(false));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => basculer(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('ouvert')) { basculer(false); btn.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches) basculer(false); });
})();

/* ---------- Défilement doux pour les ancres internes ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const cible = document.querySelector(id);
    if (!cible) return;
    e.preventDefault();
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cible.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  });
});

/* ---------- Apparition douce au défilement ---------- */
(() => {
  const els = document.querySelectorAll('.apparait');
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('vu')); return; }
  const io = new IntersectionObserver((entrees) => {
    entrees.forEach(en => { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
})();

/* ---------- Comparateur avant / après ---------- */
document.querySelectorAll('.compare').forEach(c => {
  const r = c.querySelector('input[type="range"]');
  if (!r) return;
  const maj = () => c.style.setProperty('--pos', r.value + '%');
  r.addEventListener('input', maj); maj();
});

/* ---------- Estimation indicative (page devis) ---------- */
(() => {
  const form = document.getElementById('form-devis');
  const sortie = document.getElementById('estimation');
  if (!form || !sortie) return;
  const calc = () => {
    const t = form.querySelector('input[name="intervention"]:checked');
    const z = form.querySelector('select[name="commune"]');
    if (!t) { sortie.textContent = '—'; return; }
    const base = Number(t.dataset.base || 0);
    const depl = z && z.value ? Number(z.selectedOptions[0].dataset.depl || 0) : 0;
    if (!base) { sortie.textContent = 'Sur devis'; return; }
    sortie.textContent = 'dès ' + (base + depl).toLocaleString('fr-FR') + ' € TTC';
  };
  form.addEventListener('change', calc); calc();
})();

/* ---------- Validation + envoi Formspree ---------- */
(() => {
  const form = document.getElementById('form-devis');
  if (!form) return;
  const retour = form.querySelector('.retour');
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const telOk = v => v.replace(/[\s.\-]/g, '').match(/^(\+33|0)[1-9]\d{8}$/);

  const verifier = (champ) => {
    const bloc = champ.closest('.champ'); if (!bloc) return true;
    const msg = bloc.querySelector('.erreur');
    let err = '';
    const v = champ.value.trim();
    if (champ.required && !v) err = 'Ce champ est nécessaire.';
    else if (champ.type === 'email' && v && !emailOk(v)) err = 'Adresse e-mail incomplète (ex. nom@domaine.fr).';
    else if (champ.type === 'tel' && v && !telOk(v)) err = 'Numéro à 10 chiffres (ex. 06 12 34 56 78).';
    bloc.classList.toggle('invalide', !!err);
    champ.setAttribute('aria-invalid', err ? 'true' : 'false');
    if (msg) msg.textContent = err;
    return !err;
  };

  form.querySelectorAll('input, select, textarea').forEach(ch => {
    ch.addEventListener('blur', () => { if (ch.closest('.champ')) verifier(ch); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    retour.className = 'retour';
    const champs = [...form.querySelectorAll('.champ input, .champ select, .champ textarea')];
    const ok = champs.map(verifier).every(Boolean);
    if (!ok) { const premier = form.querySelector('[aria-invalid="true"]'); premier && premier.focus(); return; }

    const bouton = form.querySelector('button[type="submit"]');
    // Site de démonstration : tant que l'identifiant Formspree n'est pas renseigné, on n'envoie rien.
    if (form.action.includes('VOTRE_ID')) {
      retour.className = 'retour ok';
      retour.textContent = 'Démonstration : la demande n\u2019a pas été envoyée. Sur le site réel, elle arrive directement dans la boîte mail de l\u2019électricien.';
      return;
    }
    bouton.disabled = true; bouton.textContent = 'Envoi…';
    try {
      const rep = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!rep.ok) throw new Error();
      form.reset();
      retour.className = 'retour ok';
      retour.textContent = 'Demande bien reçue. Je vous rappelle sous 24 h ouvrées (dans la journée pour une panne).';
    } catch {
      retour.className = 'retour ko';
      retour.textContent = 'L\u2019envoi n\u2019a pas abouti. Appelez-moi directement au 06 39 98 41 27.';
    } finally {
      bouton.disabled = false; bouton.textContent = 'Envoyer ma demande';
    }
  });
})();

/* ---------- Tableau électrique animé (hero) ----------
   1. les fils se tracent  2. le courant arrive, le DG s'enclenche
   3. l'impulsion longe le peigne, chaque disjoncteur passe sous tension
   4. ensuite : une impulsion discrète de temps en temps, et le visiteur peut couper/réarmer */
(() => {
  const svg = document.querySelector('.tableau');
  if (!svg) return;
  const hero = svg.closest('.hero');
  const dg = svg.querySelector('.dg');
  const brks = [...svg.querySelectorAll('.brk')];
  const etat = svg.querySelector('.etat');
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = ms => new Promise(r => setTimeout(r, ms));
  let pret = false;

  const impulsion = (chemin, duree) => {
    if (!chemin || reduit) return;
    chemin.style.setProperty('--d', duree + 'ms');
    chemin.classList.remove('passe'); void chemin.getBoundingClientRect(); chemin.classList.add('passe');
  };
  const flash = (g) => {
    if (reduit) return;
    const a = g.querySelector('.arc'); a.classList.remove('flash'); void a.getBoundingClientRect(); a.classList.add('flash');
  };
  const majEtat = () => {
    const alim = dg.classList.contains('on');
    const n = brks.filter(b => b.classList.contains('on')).length;
    svg.classList.toggle('alim', alim);
    svg.classList.toggle('vivant', alim && n > 0);
    hero && hero.classList.toggle('coupe', pret && !alim);
    etat.textContent = !alim ? 'hors tension' : `${n}/${brks.length} circuits sous tension`;
    dg.setAttribute('aria-checked', String(alim));
    brks.forEach(b => b.setAttribute('aria-checked', String(b.classList.contains('on'))));
  };
  const enclencher = (g, on) => { g.classList.toggle('on', on); if (on) flash(g); majEtat(); };

  // Clic / clavier : couper ou réarmer
  const basculer = (g) => {
    if (!pret) return;
    const on = !g.classList.contains('on');
    enclencher(g, on);
    if (g === dg && on) impulsion(svg.querySelector('.flux-bus'), 700);
    if (g !== dg && on && dg.classList.contains('on')) impulsion(g.querySelector('.flux-out'), 380);
  };
  [dg, ...brks].forEach(g => {
    g.addEventListener('click', () => basculer(g));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(g); } });
  });

  // Mise sous tension d'ouverture
  const demarrer = async () => {
    if (reduit) { dg.classList.add('on'); brks.forEach(b => b.classList.add('on')); svg.classList.add('trace'); pret = true; majEtat(); return; }
    await pause(80); svg.classList.add('trace');
    await pause(900);
    impulsion(svg.querySelector('.flux-in'), 380); await pause(380);
    enclencher(dg, true);
    await pause(260);
    const bus = svg.querySelector('.flux-bus');
    const total = 900; impulsion(bus, total);
    // le peigne part de x=96 et finit à x=470 (après 26 px de descente) : on enclenche chaque circuit quand l'impulsion passe
    const long = 26 + 374;
    brks.forEach((b, i) => {
      const x = 174 + i * 58 + 6;
      setTimeout(() => { enclencher(b, true); impulsion(b.querySelector('.flux-out'), 380); }, total * (26 + x - 96) / long);
    });
    await pause(total + 400); pret = true; majEtat();
    // ensuite, une impulsion discrète de temps en temps tant que le tableau est visible
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(svg);
    setInterval(() => {
      if (!visible || document.hidden || !dg.classList.contains('on')) return;
      impulsion(bus, 1100);
      const actifs = brks.filter(b => b.classList.contains('on'));
      const b = actifs[Math.floor(Math.random() * actifs.length)];
      if (b) setTimeout(() => impulsion(b.querySelector('.flux-out'), 420), 700);
    }, 4200);
  };
  majEtat();
  // la mise sous tension démarre quand le tableau est réellement à l'écran (utile sur mobile)
  if ('IntersectionObserver' in window && !reduit) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); demarrer(); } }, { threshold: 0.45 });
    io.observe(svg);
  } else demarrer();
})();

/* ---------- Année du pied de page ---------- */
document.querySelectorAll('[data-annee]').forEach(el => { el.textContent = new Date().getFullYear(); });
