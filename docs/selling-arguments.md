# Tivela — hiérarchie des arguments

Document de travail, 31 décembre 2026. Base : `origin/main` après la relecture live, et le site public `https://tivela.ma`. La relecture classe les arguments qui peuvent battre un portail : preuve de zone, coût total, parcours MRE, comparaison des deux pays, stock honnête. Ces arguments ouvrent l’accueil. Le catalogue vide ne mène plus le premier clic.

Règle : un argument n’entre dans l’interface que s’il est démontrable avec une fonction qui existe et des chiffres réels. Les médianes de zone sont indicatives. Les frais citent une source officielle. Aucun volume, témoignage, logo ou prix inventé.

## Ce qui est vrai aujourd’hui

Vérifié le 31 décembre 2026 sur `GET https://tivela.ma/api/market-zones` et sur les pages publiques.

| Fait | Preuve | Limite à dire |
|---|---|---|
| 56 zones publiées : 47 au Maroc, 9 à Dubaï | `/api/market-zones` | Abu Dhabi, Charjah, Ajman, Umm Al Quwain, Ras Al Khaimah et Fujaïrah n’ont pas de médiane publiée. La carte permet de s’y rendre. |
| Chaque zone porte médiane, P25, P75, rendement brut, échantillon, confiance, variation annuelle | même API | Le champ `source` des 56 lignes est identique : `BAM-ANCFCC IPAI / DLD — agrégats anonymisés`. Ce n’est pas une source par zone. L’IPAI mesure un mouvement de prix, pas un niveau en MAD/m². |
| Villes marocaines couvertes | Casablanca, Marrakech, Rabat, Tanger, Agadir, Mohammedia, El Jadida, Fès, Kénitra, Meknès, Oujda | Certaines villes n’ont qu’une zone. Oujda et Cap Spartel ont un échantillon court. |
| Site en FR, EN, AR avec RTL | routes `/fr`, `/en`, `/ar` | — |
| Simulateur de coût | `/simulateur`, onglets notaire, crédit, EAU, coût | Les honoraires d’agence ne sont pas un tarif officiel. Ils restent une hypothèse éditable. |
| Match | `/match` | Le score est une lecture des médianes publiées, avec les raisons affichées. Ce n’est pas une recommandation d’achat. |
| Carte 3D | `/carte`, MapLibre, bâtiments en `fill-extrusion` | Pas une carte du monde. Les sept émirats sont navigables même sans médiane. |
| Golden Visa | `/golden-visa`, seuil 2 000 000 AED | Tivela ne délivre aucun visa. L’autorité décide. |
| Conseiller | pastille « Conseiller Tivela » | Utile, pas un argument d’ouverture tant que le catalogue de biens est vide. |
| Catalogue de biens, programmes, agences vérifiées, off-market | pages publiques | Au 31 décembre 2026 : aucun bien publié, aucun programme publié, aucune agence vérifiée publiée. L’off-market existe comme parcours NDA, sans dossier public à montrer. |

## Utilisateurs, par priorité

1. Marocains résidant à l’étranger (MRE)
2. Étrangers non résidents
3. Cadres Casablanca–Rabat
4. Investisseurs
5. Agences et promoteurs

## Arguments évalués

Notes d’impact sur 100, pour l’utilisateur prioritaire concerné. « Retenu » signifie : démontrable maintenant.

| Argument | Vrai ? | MRE | Étranger | Cadre Casa–Rabat | Investisseur | Pro | Décision |
|---|---|---:|---:|---:|---:|---:|---|
| Ce que le budget achète, zone par zone, Maroc et Dubaï | Oui, médiane publiée ÷ budget, avant frais | 96 | 94 | 90 | 93 | 70 | **Héros** |
| Coût réel d’acquisition avant la visite, frais officiels cités | Oui, simulateur + sources DGI, ANCFCC, DLD | 95 | 92 | 88 | 86 | 62 | **Héros** |
| Données de zone publiques, échantillon et provenance dits | Oui, avec la limite de source générique | 88 | 90 | 84 | 91 | 74 | **Héros** |
| Acheter depuis l’étranger, parcours lisible | Oui comme parcours d’outils publics. Pas comme service notarial fermé | 94 | 86 | 40 | 72 | 50 | **Héros** |
| Match avec score expliqué | Oui | 80 | 78 | 82 | 88 | 55 | **Héros** |
| Un lieu, Maroc et Dubaï, FR/EN/AR | Oui pour les zones publiées. Les sept émirats sont sur la carte, pas encore en médianes | 84 | 90 | 60 | 85 | 68 | Secondaire, dit dans le héros et la carte |
| Seuil Golden Visa | Oui, 2 000 000 AED, Dubaï | 58 | 80 | 30 | 82 | 48 | Secondaire. Module sur `/golden-visa`, `/programmes`, `/simulateur` |
| Carte 3D | Oui | 70 | 74 | 86 | 76 | 60 | Secondaire. Déjà la page `/carte` |
| Conseiller | Oui | 66 | 64 | 62 | 60 | 58 | Secondaire. Pastille existante |
| Agences vérifiées | Le filtre existe. L’annuaire public est vide | 50 | 48 | 44 | 40 | 80 | Hors héros tant qu’aucune agence n’est publiée |
| Accès off-market | Le parcours NDA existe. Aucun dossier public | 46 | 44 | 38 | 52 | 70 | Hors héros tant qu’aucun dossier n’est publiable |
| Catalogue de biens et programmes | Pages prêtes, inventaire vide | 42 | 42 | 50 | 48 | 76 | État vide honnête, pas un argument |

## Arguments héros, dans l’ordre

Relecture du 31 décembre 2026 : le catalogue, les programmes et les agences sont vides. Le héros ne doit plus envoyer vers « Voir les programmes ». Il montre le Maroc et les Émirats, une recherche, et le budget. Le corridor se dit **Maroc ↔ Émirats arabes unis**. Dubaï reste une ville où des médianes sont publiées.

1. **Médianes de zone avec échantillon, pas un faux stock.** 56 zones. La preuve passe avant le discours. Si la source de ligne est générique, on le dit. L’IPAI mesure un mouvement, pas un niveau en dirhams.
2. **Le budget devient une surface.** Un même budget, une zone marocaine et une zone émiratie publiée, une surface avant frais. Chaque carte porte la source de la ligne et la date ou la fenêtre d’observation publiée.
3. **Le coût réel, ligne par ligne.** Enregistrement, conservation foncière, titre, avec les sources officielles déjà citées par le simulateur.
4. **Le parcours depuis l’étranger.** Budget, preuve, coût, comparaison, Match, contact. Aucun délai promis.
5. **Le Match dit pourquoi.** Surface, rendement publié, type de zone, échantillon.

Arguments suivants, hors premier écran, dans l’ordre de la relecture : l’IPAI mesure un mouvement, pas un niveau en dirhams ; le rendement après impôt sur `/investir` ; la carte 3D des deux pays ; les guides titre et fraude avant tout acompte ; le crédit MRE et la piste du dirham convertible ; le Golden Visa daté, sans promesse ; FR/EN/AR ; le catalogue vide dit honnêtement.

## Arguments secondaires

- Français, anglais, arabe, sur les mêmes zones.
- Carte 3D Maroc et Dubaï, navigation vers les sept émirats.
- Golden Visa : jauge vers 2 000 000 AED, avec le lien ICP et la réserve « l’autorité décide ».
- Conseiller Tivela, en trois langues.
- Données de marché gratuites. Les offres payantes, si elles sont affichées sur `/tarifs`, portent sur le travail de décision, pas sur la lecture des médianes.

## Arguments écartés pour l’instant

- « Tout le marché des sept émirats » : faux pour les médianes publiées.
- « Agences vérifiées » et « off-market » comme preuve sociale : l’annuaire et les dossiers publics sont vides.
- « Des centaines de biens » : le catalogue public est vide.
- Source officielle par zone : le champ actuel est un libellé unique, trop générique pour être présenté comme un extrait BAM, ANCFCC ou DLD.

## Où chaque argument mène

| Argument | Accueil | Pages où il ouvre |
|---|---|---|
| Budget → surface | Module 1, juste sous le héros | `/marche`, `/marche/[city]/[zone]`, `/marche/comparer`, `/carte`, `/profils/mre`, `/pour-acheteurs` |
| Coût réel | Module 2 | `/simulateur?tab=cout`, fiche zone, `/profils/mre`, `/profils/investisseur-etranger` |
| Preuve de zone | Module 3 | fiche zone, `/marche`, `/marche/comparer` |
| Parcours depuis l’étranger | Module 4 | `/profils/mre`, `/pour-acheteurs`, `/processus-achat` |
| Match expliqué | Module 5, entrée vers `/match` | `/match`, `/pour-acheteurs` |
| Golden Visa | Pas en tête d’accueil | `/golden-visa`, `/programmes`, `/simulateur`, `/profils/golden-visa` |
| Données gratuites | Rappel discret | `/tarifs`, `/marche` |

## Pages drapeau

1. **Accueil** — les cinq modules, dans l’ordre ci-dessus, avec les chiffres des zones publiées.
2. **Fiche zone** (`/marche/casablanca/anfa-prestige` et les autres guides) — preuve, budget, coût d’entrée, voisins, contexte IPAI ou note DLD. Plus lisible qu’une fiche portail qui commence par le stock d’annonces.
3. **MRE** (`/profils/mre`) — le parcours depuis l’étranger, le budget sur les zones marocaines, le coût notarial, les pièges à ne pas franchir sans notaire.

## Formulation

Titres courts, un fait, un verbe. Pas de slogan de rendement garanti. En arabe, phrases natives, pas un calque du français.

- FR héros : « Votre budget, lu des deux côtés. » Sans paragraphe d’aide, sans mention du catalogue vide.
- EN : « Your budget, read on both shores. »
- AR : « ميزانيتك، مقروءة على الضفتين. »
- Corridor : « Maroc ↔ Émirats arabes unis », jamais « Casablanca ↔ Dubaï » comme nom du marché.
- `/tarifs` montre les prix d’entrée dès le premier écran. Elite et Promoteur restent en consultation.
