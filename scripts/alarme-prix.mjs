#!/usr/bin/env node
/**
 * Alarme prix et disponibilité — Amazon Creators API (amazon.fr).
 *
 * CE SCRIPT NE STOCKE ET NE PUBLIE AUCUN PRIX.
 * La licence Amazon (partenaires.amazon.fr/help/operating/license, art. 2 (c) viii)
 * interdit de garder un contenu issu de l'API plus de 24 h. Les fourchettes de gamme
 * du site (src/lib/prix.ts) restent donc un relevé éditorial, fait à la main.
 * Ici, l'API ne sert que d'ALARME : pour chaque produit, le script compare ce que
 * l'API renvoie à la gamme affichée sur le site, puis ne retient qu'un verdict
 * (« ok », « gamme à revoir », « sans offre »). Le montant lu n'est ni écrit sur
 * disque, ni affiché dans les journaux, ni placé dans le ticket.
 *
 * Usage :
 *   node scripts/alarme-prix.mjs                       identifiants dans l'environnement
 *   node scripts/alarme-prix.mjs --csv <fichier.csv>   essai local (CSV téléchargé chez Amazon)
 *   ... --issue                                        ouvre/met à jour un ticket GitHub (CI)
 *
 * Variables d'environnement : CREATORS_CREDENTIAL_ID, CREATORS_CREDENTIAL_SECRET,
 * CREATORS_VERSION (3.2 = Europe). Ne JAMAIS les écrire dans le dépôt.
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PARTNER_TAG = 'jrgrowth-21';
const MARKETPLACE = 'www.amazon.fr';
const TOKEN_ENDPOINTS = {
  '3.1': 'https://api.amazon.com/auth/o2/token',
  '3.2': 'https://api.amazon.co.uk/auth/o2/token',
  '3.3': 'https://api.amazon.co.jp/auth/o2/token',
};
/** Marge autour des bornes de la gamme avant de lever l'alarme (évite le bruit près d'une borne). */
const TOLERANCE = 0.07;
/** Bornes de gamme : recopiées de src/lib/prix.ts (PRICE_BANDS) et contrôlées plus bas. */
const BANDS = [
  { key: 'entree', label: 'Entrée de gamme', low: 30, high: 80 },
  { key: 'milieu', label: 'Milieu de gamme', low: 80, high: 200 },
  { key: 'haut', label: 'Haut de gamme', low: 200, high: 450 },
];
const bandOf = (price) => BANDS.find((b) => price < b.high) ?? BANDS[BANDS.length - 1];

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

/* ---------- 1. Les produits du site (lecture du fichier de données, sans l'exécuter) ---------- */

function readSoundbars() {
  const src = readFileSync(join(ROOT, 'src/data/soundbars.ts'), 'utf8').replace(/\r\n/g, '\n');
  const pricesTs = readFileSync(join(ROOT, 'src/lib/prix.ts'), 'utf8');
  for (const b of BANDS) {
    const re = new RegExp(`key: '${b.key}'[^}]*low: ${b.low}, high: ${b.high}`);
    if (!re.test(pricesTs)) fail(`Les gammes de src/lib/prix.ts ont changé : mettre à jour BANDS dans ce script (${b.key}).`);
  }
  const starts = [...src.matchAll(/^    slug: '([^']+)'/gm)];
  return starts.map((m, i) => {
    const block = src.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : src.length);
    const pick = (re) => block.match(re)?.[1];
    return {
      slug: m[1],
      name: pick(/^    name: ['"](.+?)['"],$/m) ?? m[1],
      asin: pick(/^    amazonAsin: '([^']+)'/m),
      price: Number(pick(/^    price: (\d+(?:\.\d+)?)/m)),
      availability: pick(/^    availability: '([^']+)'/m),
    };
  });
}

/* ---------- 2. Identifiants ---------- */

function readCredentials() {
  const csv = option('--csv');
  if (csv) {
    const lines = readFileSync(csv, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
    const cells = lines[1].match(/("([^"]*)"|[^,]+)/g).map((c) => c.replace(/^"|"$/g, ''));
    // Colonnes : Application, Application Id, Credential Id, Secret, Version
    return { id: cells[2], secret: cells[3], version: cells[4] };
  }
  const { CREATORS_CREDENTIAL_ID: id, CREATORS_CREDENTIAL_SECRET: secret, CREATORS_VERSION: version } = process.env;
  if (!id || !secret || !version) fail('Identifiants absents (CREATORS_CREDENTIAL_ID / _SECRET / CREATORS_VERSION).');
  return { id, secret, version };
}

/* ---------- 3. Appels Creators API ---------- */

async function getToken({ id, secret, version }) {
  const endpoint = TOKEN_ENDPOINTS[version];
  if (!endpoint) fail(`Version d'identifiants inconnue : ${version}`);
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_type: 'client_credentials', client_id: id, client_secret: secret, scope: 'creatorsapi::default' }),
  });
  if (!res.ok) {
    const body = await res.text();
    fail(`Jeton refusé (HTTP ${res.status}). ${body.replace(/"client_secret"\s*:\s*"[^"]*"/g, '').slice(0, 200)}`);
  }
  return (await res.json()).access_token;
}

async function getItems(token, asins) {
  const res = await fetch('https://creatorsapi.amazon/catalog/v1/getItems', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'x-marketplace': MARKETPLACE,
    },
    body: JSON.stringify({
      itemIds: asins,
      itemIdType: 'ASIN',
      marketplace: MARKETPLACE,
      partnerTag: PARTNER_TAG,
      resources: [
        'itemInfo.title',
        'offersV2.listings.price',
        'offersV2.listings.availability',
        'offersV2.listings.isBuyBoxWinner',
        'offersV2.listings.condition',
      ],
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    let code = '';
    try {
      const j = JSON.parse(text);
      code = j.__type ?? j.type ?? j.code ?? j.errors?.[0]?.code ?? '';
    } catch {}
    fail(`GetItems refusé (HTTP ${res.status}${code ? `, ${code}` : ''}). ${text.slice(0, 200)}`);
  }
  return JSON.parse(text);
}

/* ---------- 4. Verdict par produit (aucun montant n'en sort) ---------- */

function verdict(product, item) {
  const listings = item?.offersV2?.listings ?? [];
  const neufs = listings.filter((l) => (l.condition?.value ?? 'New') === 'New');
  const offre = neufs.find((l) => l.isBuyBoxWinner) ?? neufs[0];
  const dispo = offre?.availability?.type;
  if (!offre || ['OUT_OF_STOCK', 'OUTOFSTOCK', 'UNAVAILABLE'].includes(dispo)) {
    return { statut: 'sans-offre', motif: "aucune offre neuve en stock chez Amazon.fr (à vérifier : produit arrêté ou rupture ?)" };
  }
  const observe = offre.price?.money?.amount;
  if (typeof observe !== 'number') {
    return { statut: 'inconnu', motif: "l'API n'a renvoyé aucun prix exploitable" };
  }
  const affichee = bandOf(product.price);
  if (observe < affichee.low * (1 - TOLERANCE) || observe > affichee.high * (1 + TOLERANCE)) {
    return { statut: 'gamme-a-revoir', motif: `le prix constaté chez Amazon.fr sort de la gamme affichée sur le site (« ${affichee.label} »)` };
  }
  return { statut: 'ok', motif: '' };
}

/* ---------- 5. Exécution ---------- */

const produits = readSoundbars().filter((p) => p.asin && p.availability !== 'fin-de-commercialisation');
if (produits.length === 0) fail('Aucun produit avec ASIN trouvé : le format de soundbars.ts a-t-il changé ?');

if (flag('--liste')) {
  // Essai à blanc : montre ce que le script contrôlerait, sans appeler Amazon.
  for (const p of produits) console.log(`${p.slug}  ${p.asin}  gamme affichée : ${bandOf(p.price).label}`);
  process.exit(0);
}

const token = await getToken(readCredentials());
const results = [];
for (let i = 0; i < produits.length; i += 10) {
  const lot = produits.slice(i, i + 10);
  const data = await getItems(token, lot.map((p) => p.asin));
  const items = new Map((data.itemsResult?.items ?? []).map((it) => [it.asin, it]));
  for (const p of lot) results.push({ p, ...verdict(p, items.get(p.asin)) });
  if (i + 10 < produits.length) await new Promise((r) => setTimeout(r, 1500));
}

const alertes = results.filter((r) => r.statut !== 'ok');
console.log(`Alarme prix — ${results.length} produit(s) contrôlé(s), ${alertes.length} à revoir.`);
for (const r of results) console.log(`${r.statut === 'ok' ? '✓' : '⚠'} ${r.p.slug}${r.motif ? ` — ${r.motif}` : ''}`);

/* ---------- 6. Ticket GitHub (sans aucun montant) ---------- */

if (flag('--issue')) {
  const LABEL = 'alarme-prix';
  const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8' }).trim();
  const jour = new Date().toISOString().slice(0, 10);
  try { gh('label', 'create', LABEL, '--color', 'fbca04', '--description', "Alarme prix et disponibilité (Creators API)"); } catch {}
  const ouverts = JSON.parse(gh('issue', 'list', '--label', LABEL, '--state', 'open', '--json', 'number'));
  if (alertes.length === 0) {
    for (const t of ouverts) gh('issue', 'close', String(t.number), '--comment', `Plus d'alerte au ${jour} : tout est dans les gammes affichées.`);
  } else {
    const corps = [
      `Contrôle du ${jour} : ${alertes.length} produit(s) à revoir sur ${results.length}.`,
      '',
      ...alertes.map((r) => `- **${r.p.name}** (\`${r.p.slug}\`) : ${r.motif}.`),
      '',
      "Aucun prix n'est copié ici (licence Amazon : 24 h maximum). Vérifier sur Amazon.fr, puis corriger `price` et `priceCheckedAt` dans `src/data/soundbars.ts` ou passer `availability` à `fin-de-commercialisation`.",
    ].join('\n');
    const titre = `Alarme prix : ${alertes.length} produit(s) à revoir`;
    if (ouverts.length > 0) gh('issue', 'edit', String(ouverts[0].number), '--title', titre, '--body', corps);
    else gh('issue', 'create', '--title', titre, '--body', corps, '--label', LABEL);
  }
}
