---
title: "Bluetooth LE Audio sur PC : Windows 11 teste le son stéréo avec le micro actif"
metaTitle: "Windows 11 LE Audio : stéréo Bluetooth sans perdre le micro"
description: "Windows 11 teste la stéréo LE Audio avec le micro actif. Ce que cela change pour une barre de son ou un casque Bluetooth sur un bureau PC."
publishedAt: 2026-12-01
updatedAt: 2026-12-01
tags: ["windows", "bluetooth", "technique"]
readingMinutes: 5
faq:
  - question: "Le Bluetooth LE Audio est-il disponible dans Windows 11 en version stable ?"
    answer: "Non à ce jour. La fonctionnalité est testée dans la build 26340.10032 du canal Insider Experimental, publiée le 20 novembre 2026. Elle n'est pas encore disponible dans Windows 11 en version stable."
  - question: "Pourquoi le son se dégrade-t-il quand j'active mon micro Bluetooth sous Windows ?"
    answer: "Windows bascule du profil A2DP (stéréo, qualité élevée) vers le profil HFP (Handsfree Profile), conçu pour la voix. Ce profil limite la bande passante audio à 8 ou 16 kHz en mono. LE Audio vise à éliminer ce compromis."
  - question: "Une barre de son Bluetooth classique sera-t-elle concernée par cette amélioration ?"
    answer: "Non. Il faut un appareil Bluetooth LE Audio (Bluetooth 5.2 ou supérieur avec profil LC3) et un PC dont le pilote annonce la compatibilité Super Wideband Stereo. Les barres de son PC actuelles du marché n'embarquent pas encore LE Audio."
sources:
  - title: "Windows 11 Insider Experimental Preview Build 26340.10032"
    url: "https://learn.microsoft.com/en-us/windows-insider/release-notes/experimental/preview-build-26340-10032"
    publisher: "Microsoft"
  - title: "New Windows 11 Experimental builds bring better Bluetooth LE Audio support"
    url: "https://www.neowin.net/news/new-windows-11-experimental-builds-bring-better-bluetooth-le-audio-support/"
    publisher: "Neowin"
  - title: "Windows 11 Build 26340.10032 Tests 48 kHz Bluetooth LE Audio Stereo During Calls"
    url: "https://windowsforum.com/news/windows-11-build-26340-10032-tests-48-khz-bluetooth-le-audio-stereo-during-calls.453486/"
    publisher: "Windows Forum"
cover: "/images/blog/windows-11-le-audio-bluetooth-stereo-micro.webp"
coverAlt: "Gros plan sur une main atteignant un haut-parleur sans fil sur un bureau à côté d'un ordinateur portable."
---

Sur un bureau PC, le Bluetooth a un défaut bien documenté : dès qu'un micro s'active, la qualité sonore se dégrade. Windows 11 teste une réponse via le Bluetooth LE Audio, capable de maintenir la stéréo pleine résolution même pendant un appel.

## Le problème du Bluetooth classique : mono dès que le micro s'active

Sous Windows, activer un micro Bluetooth fait basculer le système du profil A2DP (stéréo, qualité correcte) vers le profil HFP (Handsfree Profile), limité à un flux mono 8–16 kHz. La qualité sonore se dégrade nettement dès l'ouverture d'un Teams, d'un Discord ou d'une réunion Zoom.

Ce comportement n'est pas un bug Windows : c'est l'architecture du Bluetooth classique. Les profils A2DP (lecture) et HFP (micro + écoute) ne peuvent pas coexister simultanément sur la même connexion. Dès que la capture audio s'active, l'un prend la main sur l'autre et impose ses contraintes de bande passante.

Pour un bureau PC équipé d'un casque Bluetooth qui sert à la fois à écouter de la musique entre deux réunions et à participer à ces mêmes réunions, ce compromis est quotidien. Les modèles Bluetooth de [notre sélection des meilleures barres de son PC sans fil](/classements/meilleures-barres-de-son-pc-sans-fil/) sont tous concernés par cette limite architecturale du Bluetooth classique.

## Ce que teste la build 26340.10032

Microsoft a publié le 20 novembre 2026 la build expérimentale 26340.10032 dans le canal Insider (Experimental). Cette build introduit une option permettant à un appareil Bluetooth LE Audio de maintenir un flux stéréo 48 kHz, même quand le microphone est simultanément actif.

La fonctionnalité apparaît dans Paramètres > Système > Son > Format lors de l'utilisation du microphone, avec l'option « 2 canaux, 16 bits, 48 000 Hz ». Elle repose sur le profil LC3 du Bluetooth LE Audio, qui gère lecture et capture dans des voies indépendantes. Ces voies ne se disputent plus la bande passante, contrairement à l'architecture HFP/A2DP classique.

Le profil LC3 (Low Complexity Communication Codec) est la pierre angulaire du Bluetooth LE Audio. D'après les notes de publication Microsoft, les appareils LE Audio peuvent maintenir des flux audio distincts pour la lecture et la capture, sans réduire la qualité de l'un pour préserver l'autre. L'article sur les [codecs Bluetooth sur PC](/blog/codecs-bluetooth-pc-sbc-aptx-ldac/) détaille l'état de ce que Windows gère aujourd'hui en version stable (SBC, aptX, LDAC) et les codecs sur lesquels comparer les modèles actuels.

## Exigences et limites de cette build Insider

Deux conditions sont requises pour bénéficier du LE Audio sur Windows : un appareil Bluetooth LE Audio certifié et un PC dont le pilote annonce la prise en charge du Super Wideband Stereo. Les barres de son PC actuellement disponibles ne remplissent pas encore ces critères.

| Scénario | Bluetooth classique | LE Audio (build 26340) |
|---|---|---|
| Lecture seule (musique, film) | Stéréo via profil A2DP | Stéréo 48 kHz via LC3 |
| Micro actif (Teams, Discord) | Mono (bascule HFP, 8–16 kHz) | Stéréo 48 kHz maintenu |
| Qualité audio pendant un appel | Dégradée (NB ou WB) | Super Wideband (SWB, 48 kHz) |
| Disponibilité Windows 11 | Depuis Windows 10 | Insider Experimental uniquement |
| Matériel requis côté PC | Bluetooth 2.1 ou supérieur | Bluetooth 5.2 LE Audio + pilote SWB |

> **Focus** — La build 26340.10032 appartient au canal Insider Experimental, le plus en amont du cycle Windows. Les fonctionnalités qui y sont testées peuvent être modifiées, retardées ou abandonnées avant d'atteindre Windows 11 stable. Microsoft n'a pas communiqué de calendrier de déploiement général.

Exigences à réunir pour activer l'option :

- **Côté PC** : pilote Bluetooth déclarant la prise en charge du Super Wideband Stereo (SWB).
- **Côté appareil** : certification LE Audio et prise en charge du profil LC3 à 48 kHz.
- **Côté Windows** : build 26340.10032 ou ultérieure du canal Insider Experimental.

## Ce que ça change concrètement sur un bureau PC

Pour un bureau PC, l'intérêt est immédiat dès que LE Audio sera disponible en version stable : plus besoin de choisir entre stéréo de qualité pour écouter de la musique et activation du micro pour une réunion Teams ou Discord.

Du côté des barres de son avec micro intégré, l'Edifier MG300 est le seul modèle de notre catalogue à embarquer un micro reconnu par Windows comme périphérique d'entrée — mais en Bluetooth 5.3 classique, pas en LE Audio. Les futures barres de son PC qui adopteront le LE Audio n'auront plus à imposer ce choix entre qualité d'écoute et capture micro.

[Notre guide sur les barres de son pour le télétravail et la visio](/guides/barre-de-son-pc-teletravail-visio/) revient sur les critères à examiner pour l'usage visioconférence d'aujourd'hui, avec les configurations qui fonctionnent en version stable de Windows.

La question posée par cette build est surtout celle du calendrier : quand LE Audio arrivera-t-il dans Windows 11 stable, et quels fabricants de barres de son PC l'adopteront en premier ? C'est une évolution à surveiller dans [notre classement des meilleures barres de son PC](/classements/meilleures-barres-de-son-pc/), qui sera mis à jour au fil des nouvelles certifications.
