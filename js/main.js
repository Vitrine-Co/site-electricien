/* Voltora : interrupteurs, prix par commune, horaires, formulaire de démonstration */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Interrupteurs : chaque bouton commande un calque de lumière ; tout éteint = site de nuit ---- */
  const ou = $('#ou'), trajet = () => +ou.selectedOptions[0].dataset.d;
  const nb = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + '\u00a0€';
  const boutons = $$('.commande .inter'), general = $('#general');
  const allume = b => b.getAttribute('aria-checked') === 'true';
  const regler = (b, on) => { b.setAttribute('aria-checked', on); $(`.lum[data-l=${b.dataset.l}]`).classList.toggle('on', on); $(`.plaque [data-l=${b.dataset.l}]`).classList.toggle('vu', on); };
  const maj = () => {
    const n = boutons.filter(allume).length;
    document.documentElement.classList.toggle('nuit', n === 0);
    $('.pleine').classList.toggle('on', n === 3); // photo d'un seul tenant, plus fine que la somme des calques
    $('meta[name=theme-color]').content = n ? '#e9bf4d' : '#1b2338';
    general.setAttribute('aria-checked', n > 0);
    $('.i-nom', general).textContent = n ? 'Pensez à éteindre en partant.' : 'Merci. Bonne nuit.';
    $$('#titre span').forEach((e, i) => { e.textContent = (n ? ['Électricien', 'à Soual'] : ['Plus de', 'courant\u00a0?'])[i]; });
    $('#mot').textContent = n === 0 ? document.documentElement.classList.contains('ouvert') ? 'Vos voisins ont du courant ? Appelez-moi.' : 'Laissez un message, je vous rappelle.' : n === 3 ? `Une lumière en plus${ou.value && ou.value !== 'Une autre commune' ? ' à ' + ou.value : ''} : dès ${nb(180 + trajet())}.` : n === 2 ? `Essayez : ${{ plafond: 'allumez le plafond', suspensions: 'allumez les suspensions', plan: 'éclairez les meubles' }[boutons.find(b => !allume(b)).dataset.l]}.` : 'Une seule lampe allumée. Essayez les autres.';
    const a = $('#action');
    a.textContent = n ? 'Demander un devis' : 'Appeler le 06 39 98 41 27';
    a.href = n ? '#devis' : 'tel:+33639984127';
  };
  /* Les états cachés se chargent après le premier affichage, ou dès le premier appui */
  const charger = () => $$('img[data-srcset]').forEach(i => { i.srcset = i.dataset.srcset; i.removeAttribute('data-srcset'); });
  if (document.readyState === 'complete') charger(); else addEventListener('load', () => setTimeout(charger, 300));
  $('.commande').addEventListener('pointerdown', charger);
  boutons.forEach(b => regler(b, allume(b)));
  boutons.forEach(b => b.addEventListener('click', () => { charger(); regler(b, !allume(b)); maj(); }));
  general.addEventListener('click', () => { charger(); const on = !allume(general); boutons.forEach(b => regler(b, on)); maj(); });

  /* ---- Prix : départ + déplacement ---- */
  const calculer = () => {
    const d = trajet(), c = ou.value, chez = c === 'Une autre commune' ? 'dans les autres communes proches' : `à ${c}`;
    $$('.tarif[data-p]').forEach(t => {
      const s = $('.prix', t), v = nb(+t.dataset.p + d);
      if ($('b', s).textContent === v) return;
      $('b', s).textContent = v; s.classList.remove('change'); void s.offsetWidth; s.classList.add('change');
    });
    $('#trajet').textContent = !c ? 'Pour l’instant, les prix sont hors déplacement.' : d ? `Ces prix comprennent ${nb(d)} de déplacement ${chez}.` : `Le déplacement est offert ${chez}.`;
  };
  ou.addEventListener('change', () => { calculer(); maj(); $('#commune').value = ou.value; signaler($('#commune'), ''); });
  addEventListener('pageshow', calculer);
  $$('[data-besoin]').forEach(a => a.addEventListener('click', () => {
    if ($('#merci')) $('#merci button').click();
    $('#besoin').value = a.dataset.besoin; signaler($('#besoin'), '');
    if (ou.value) { $('#commune').value = ou.value; signaler($('#commune'), ''); }
  }));

  /* ---- Menu ---- */
  const menu = $('.menu');
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });

  /* ---- Horaires, à l'heure française, jours fériés compris ---- */
  const semaine = [450, 1110], heures = [null, semaine, semaine, semaine, semaine, semaine, [480, 720]];
  const jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const ferie = d => {
    const a = d.getUTCFullYear();
    if (['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'].includes(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`)) return true;
    const c = Math.floor(a / 100), g = a % 19, h = (c - (c >> 2) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const l = i - (a + (a >> 2) + i + 2 - c + (c >> 2)) % 7, m = 3 + Math.floor((l + 40) / 44);
    const paques = Date.UTC(a, m - 1, l + 28 - 31 * (m >> 2));
    return [1, 39, 50].some(n => paques + n * 864e5 === d.getTime());
  };
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
  const jour0 = Date.UTC(p.year, p.month - 1, p.day), minute = p.hour * 60 + p.minute;
  const horaire = n => { const d = new Date(jour0 + n * 864e5); return ferie(d) ? null : heures[d.getUTCDay()]; };
  const dit = m => `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 : ''}`;
  const auj = horaire(0);
  if (auj && minute >= auj[0] && minute < auj[1]) document.documentElement.classList.add('ouvert'), $('#statut').textContent = `Joignable aujourd’hui jusqu’à ${dit(auj[1])}`;
  else {
    let n = auj && minute < auj[0] ? 0 : 1;
    while (!horaire(n)) n++;
    $('#statut').textContent = `Joignable ${n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : jours[new Date(jour0 + n * 864e5).getUTCDay()]} dès ${dit(horaire(n)[0])}`;
  }
  const ligne = $$('[data-j]').find(l => l.dataset.j.split(' ').includes(String(new Date(jour0).getUTCDay())));
  ligne.classList.add('jour');
  if (ferie(new Date(jour0))) $('td', ligne).textContent = 'fermé aujourd’hui (férié)';

  /* ---- Formulaire : démonstration, rien n'est envoyé ----
     Vrai site : action="https://formspree.io/f/…" method="POST" enctype="multipart/form-data" et un champ caché _gotcha. */
  const form = $('#form');
  $('[type=submit]', form).disabled = false;
  function signaler(champ, msg) {
    const id = 'e-' + champ.id;
    let e = document.getElementById(id);
    if (!msg) { if (e) e.remove(); champ.removeAttribute('aria-invalid'); champ.removeAttribute('aria-describedby'); return; }
    if (!e) { e = document.createElement('p'); e.id = id; e.className = 'erreur'; champ.after(e); }
    e.textContent = msg; champ.setAttribute('aria-invalid', 'true'); champ.setAttribute('aria-describedby', id);
  }
  const regles = {
    besoin: v => v ? '' : 'Choisissez un besoin, ou « Autre chose ».',
    commune: v => v ? '' : 'Choisissez votre commune.',
    nom: v => v.trim() ? '' : 'Indiquez votre nom.',
    tel: v => /^(?:\+33|0033|0)[1-9]\d{8}$/.test(v.replace(/[\s.()-]/g, '')) ? '' : 'Indiquez un numéro à 10 chiffres.',
    mail: v => !v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Vérifiez l’adresse e-mail.'
  };
  Object.keys(regles).forEach(id => $('#' + id).addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid') && !regles[id](e.target.value)) signaler(e.target, ''); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const faux = Object.keys(regles).filter(id => { const c = $('#' + id), m = regles[id](c.value); signaler(c, m); return m; });
    if (faux.length) { $('#' + faux[0]).focus(); return; }
    const merci = document.createElement('div');
    merci.className = 'merci'; merci.tabIndex = -1; merci.id = 'merci';
    merci.innerHTML = '<h3>Démonstration : rien n’a été envoyé</h3><p></p><p>Sur le vrai site, votre demande arriverait directement chez Julien. Il vous rappellerait sous deux heures, du lundi au samedi midi, puis passerait voir. Le devis suivrait sous 48 heures.</p><button class="bouton" type="button">Faire une autre demande</button>';
    $('p', merci).textContent = `${$('#besoin').value}, ${$('#commune').value}. ${$('#nom').value.trim()}, ${$('#tel').value.trim()}.`;
    $('button', merci).addEventListener('click', () => { merci.remove(); form.hidden = $('.d-form h2+p').hidden = false; form.reset(); $('#besoin').focus(); });
    form.hidden = $('.d-form h2+p').hidden = true; form.after(merci); merci.focus({ preventScroll: true }); merci.scrollIntoView({ block: 'center' });
  });
})();
