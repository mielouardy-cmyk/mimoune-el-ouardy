{
const $ = id => document.getElementById(id);
const fr = document.documentElement.lang === 'fr';
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const racine = document.documentElement;
racine.classList.add('js');

/* ---------- Rubriques : une seule est affichée à la fois, selon l'adresse (#stages, #projets...) ---------- */
const vues = [...document.querySelectorAll('.vue')];
const liens = [...document.querySelectorAll('#liens a')];
const menu = o => { $('liens').classList.toggle('ouvert', o); $('menu').setAttribute('aria-expanded', o); };
const ouvrir = () => {
  const cible = document.getElementById(location.hash.slice(1)) || vues[0];
  if (cible.id === 'contenu') { cible.tabIndex = -1; cible.focus(); return; }
  const vue = cible.closest('.vue') || vues[0];
  vues.forEach(v => v.classList.toggle('actif', v === vue));
  const rubrique = vue.classList.contains('sous-stages') ? 'stages' : vue.id;
  liens.forEach(a => { const ici = a.hash === '#' + rubrique; a.classList.toggle('ici', ici); ici ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.title = (vue.dataset.titre ? vue.dataset.titre + ' | ' : '') + 'Mimoune El-Ouardy';
  menu(false);
  cible === vue ? scrollTo(0, 0) : cible.scrollIntoView();
  if (calme) dessiner(4000);
};
$('menu').onclick = () => menu(!$('liens').classList.contains('ouvert'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* ---------- Filtres des projets ---------- */
const filtres = [...document.querySelectorAll('.filtres button')];
filtres.forEach(b => b.onclick = () => {
  filtres.forEach(x => x.setAttribute('aria-pressed', x === b));
  [...$('liste-projets').children].forEach(p => { p.hidden = !!b.dataset.cat && p.dataset.cat !== b.dataset.cat; });
});

/* ---------- Contact ---------- */
const adresse = 'mi.elouardy@edu.umi.ac.ma';
$('copier').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(adresse); b.textContent = fr ? 'Adresse copiée' : 'Address copied'; } catch { b.textContent = adresse; } };
$('ecrire').onsubmit = e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  const corps = v.msg + '\n\n' + v.nom + (v.org ? '\n' + v.org : '');
  location.href = 'mailto:' + adresse + '?subject=' + encodeURIComponent(v.objet) + '&body=' + encodeURIComponent(corps);
  $('f-info').textContent = (fr ? "Si rien ne s'ouvre, écrivez directement à " : "If nothing opens, write directly to ") + adresse + '.';
};

/* ---------- Dessins animés ---------- */
let C = {};
const couleurs = () => { const s = getComputedStyle(racine); for (const n of ['bg','ink','doux','trait','eau','cuivre']) C[n] = s.getPropertyValue('--' + n).trim(); };
couleurs();
const themeObs = new MutationObserver(() => { couleurs(); if (calme) dessiner(4000); });
themeObs.observe(racine, {attributes:true, attributeFilter:['data-theme']});
const toile = c => { const x = c.getContext('2d'), r = Math.min(devicePixelRatio || 1, 2), l = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(l*r) || c.height !== Math.round(h*r)) { c.width = Math.round(l*r); c.height = Math.round(h*r); }
  x.setTransform(r,0,0,r,0,0); x.clearRect(0,0,l,h); return [x,l,h]; };
const rond = (x,a,b,r,c) => { x.fillStyle = c; x.beginPath(); x.arc(a,b,Math.max(r,0),0,7); x.fill(); };
const trait = (x,pts,c,w=2) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); pts.forEach((p,i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };
const alea = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };

const scenes = {
  flottation: (x,l,h,t) => {
    const w = Math.min(l*.78, 380), a = (l-w)/2, b = a + w, haut = 48, bas = h - 14, m = l/2;
    x.globalAlpha = .28; x.fillStyle = C.eau; x.fillRect(a, haut+34, w, bas-haut-34); x.globalAlpha = 1;
    for (let i = 0; i < 46; i++) { const v = (alea(i) + t*(.07 + alea(i+50)*.08)) % 1, y = bas - 38 - v*(bas-haut-72), e = 14 + v*w*.42, xx = m + (alea(i+90)*2-1)*e, r = 3 + alea(i+20)*5;
      x.strokeStyle = C.eau; x.lineWidth = 1.6; x.beginPath(); x.arc(xx,y,r,0,7); x.stroke(); if (i%2) rond(x, xx+r, y, 2.8, C.cuivre); }
    for (let i = 0; i < 44; i++) { const xx = a + 8 + (i%22)*(w-16)/21; rond(x, xx, haut + 12 + (i>21 ? 13 : 0) + Math.sin(t*1.4 + i*2)*2, 9, i%2 ? C.eau : C.doux); rond(x, xx+3, haut + 11 + (i>21 ? 13 : 0), 2.6, C.cuivre); }
    trait(x, [[m,6],[m,bas-30]], C.ink, 5); const q = Math.abs(Math.cos(t*3))*34 + 6; x.fillStyle = C.ink; x.fillRect(m-q, bas-38, q*2, 14);
    trait(x, [[a-26,haut+14],[a,haut],[a,bas],[b,bas],[b,haut],[b+26,haut+14]], C.ink, 3);
  },
  plan: (x,l,h,t) => {
    const g = t*.35 + .6, s = Math.min(l,h)*.27;
    const P = (i,j,k) => { const a = i-1, b = j-1, c = k-1, u = a*Math.cos(g) - c*Math.sin(g), v = a*Math.sin(g) + c*Math.cos(g), z = 1 + v*.12; return [l/2 + u*s*z, h/2 + (b*.93 + v*.3)*s*z, v]; };
    for (const u of [0,2]) for (const v of [0,2]) for (const q of [[[0,u,v],[2,u,v]],[[u,0,v],[u,2,v]],[[u,v,0],[u,v,2]]]) trait(x, q.map(n => P(...n).slice(0,2)), C.trait, 2);
    const pts = []; for (let i=0;i<3;i++) for (let j=0;j<3;j++) for (let k=0;k<3;k++) pts.push([...P(i,j,k), (i+j)%3 === k]);
    pts.sort((a,b) => a[2]-b[2]).forEach(p => p[3] ? rond(x,p[0],p[1],10+p[2]*2,C.cuivre) : rond(x,p[0],p[1],4,C.doux));
  }
};
const dessins = [...document.querySelectorAll('canvas[data-scene]')];
function dessiner(ms) { dessins.forEach(c => { if (!c.clientWidth) return; const y = c.getBoundingClientRect(); if (!calme && (y.bottom < 0 || y.top > innerHeight)) return; const [x,l,h] = toile(c); scenes[c.dataset.scene](x, l, h, ms / 1000); }); }
addEventListener('hashchange', ouvrir);
ouvrir();
if (calme) addEventListener('resize', () => dessiner(4000));
else { let dernier = 0; const boucle = ms => { if (ms - dernier > 30) { dernier = ms; dessiner(ms); } requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }
}
