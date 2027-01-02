# L’Orangerie 2712 · Les lanternes du Danube

[**Installer la V4 Android**](https://raw.githubusercontent.com/MaximeDu25/dorkarevision/main/dist/Orangerie-2712-v4.apk) · [**Lire le cours en PDF**](https://raw.githubusercontent.com/MaximeDu25/dorkarevision/main/dist/Orangerie-Cours.pdf)

Sur Android, ouvrir le fichier APK et choisir **Mettre à jour**. Garder la version précédente installée pour retrouver les sauvegardes. L’édition signée contient les mots de la cabine préparés pour cette édition. La progression et les enregistrements ajoutés par la suite restent sur l’appareil.

**Version 4.0** · 7 584 329 octets · SHA-256 `B56588A75E7FCBFB89A6E439FDC30CFC8C4C4348FBE579F9917C21EBE3C42F04`

## Mon PDF

Dans l’accueil ou la Cinémathèque, toucher **Mon PDF**, choisir le contenu, puis **Enregistrer le PDF** et sélectionner le dossier. Pour une seule fiche, ouvrir son chapitre puis **PDF**. Le document complet réunit les 14 chapitres, les 143 repères, les 50 extraits, les 32 sujets longs, les quatre finales et la méthode. Il comprend 54 pages avec les aides en hongrois. Le sommaire et les liens de retour sont interactifs.

Une autre option permet de choisir une lecture de la liseuse séparément. La sélection personnelle regroupe les favoris, erreurs et rappels en attente. L’export ne reprend pas les lettres, les enregistrements ou les brouillons. La génération fonctionne hors ligne.

## Le casse des 14 bobines

Le renard a dérobé les bobines du cinéma. **Jouer** lance le premier niveau. Sur les toits, avancer d’une case à la fois sur les lettres du nom dans le bon ordre. Les flèches, les gestes et les touches de la grille fonctionnent. Pour une lettre double, quitter sa case puis y revenir.

Le parcours alterne 112 niveaux dans 14 quartiers. Les 84 missions de la V3 gardent leurs identifiants et leurs étoiles. La V4 propose le premier passage encore manquant. Pour cibler un chapitre même verrouillé, ouvrir **La carte**, son quartier puis **Entraînement libre**. Les parties libres permettent de réviser sans gagner les étoiles du parcours.

- **Les lanternes** occupent le quatrième niveau de chaque quartier. Vise les étoiles en touchant un groupe de symboles adjacents. Cinq lanternes libèrent aussi la ligne et la colonne. Huit emportent toute la couleur. Recharger demande de retrouver des notions déjà croisées. Deux réponses consécutives sans aide donnent un rayon. L’objectif de coups sert à décrocher les trois étoiles. Le dépasser laisse une chance de réussir.
- **Le faussaire** cache un détail faux. Corrige-le et défends ta lecture avec un exemple avant de comparer au modèle.
- **Le duel des échos** conclut chaque quartier. Les questions mélangent progressivement les anciens chapitres, les auteurs et les passages. Une réponse soufflée revient. Il faut ouvrir trois à neuf verrous sans aide. Trois bonnes réponses de suite donnent un bouclier. À zéro cœur, seul le duel est à refaire.
- Aux niveaux 16, 48, 80 et 112, **la finale** demande de relier deux textes ou deux idées à l’oral ou à l’écrit. La longueur minimale augmente. Le jeu vérifie les réponses courtes avec des variantes prévues. Le sens des développements est évalué par la joueuse avec les pistes proposées. Le format réel de l’examen reste à confirmer.

## Les autres jeux et récompenses

- Ouvrir le **Juke-box** puis **Trois cartes**. Chaque nouvelle carte rapporte cinq points, même en cas d’hésitation. Au bout de trois cartes, écouter le premier disque et essayer de compléter ses paroles.
- Finir le premier blind test pour débloquer le deuxième disque. Le compléter avec quatre réponses justes donne un disque d’or. Les chansons se terminent par un clin d’œil humoristique volontairement vulgaire, à distinguer du texte des pièces.
- Ouvrir **Festival 2712** pour accéder aux six missions dans l’ordre souhaité. Toucher une carte postale gagnée pour changer l’accueil. Les affiches s’obtiennent en travaillant trois cartes différentes du même chapitre.
- Dans **Jeux**, former les paires du **Casting express** puis diriger trois scènes dans **Le grand soir**. Reformuler les explications avant d’ouvrir les sujets longs. Remplir les cinq critères d’autoévaluation pour valider un sujet.
- Les points récompensent aussi les rappels libres et les erreurs corrigées. Les huit niveaux gardent leur progression sans obligation de jouer chaque jour.

Le code de la branche est générique. L’APK signé dans dist est l’édition personnalisée. La clé de signature est conservée séparément.

## Une séance libre

1. Choisir **3 min** à l’accueil puis **Lancer ma séance**. Formuler une réponse avant de regarder les possibilités.
2. Essayer **Extrait mystère**. Dire le titre, situer la scène, reformuler puis expliquer l’effet d’un mot. Une aide en hongrois est disponible après la tentative.
3. Dans **Examen**, choisir un sujet long. Construire le plan, répondre sans le modèle, comparer et noter un point à retrouver de mémoire demain.
4. Dans **Progrès**, lancer **À reprendre** après une pause. Les bonnes réponses en QCM seules ne suffisent pas à consolider une notion.

Les durées libres sont indicatives. Les deux simulations de 90 minutes et les quatre formats courts sont chronométrés. À zéro, le texte reste disponible. La dernière copie rendue de chaque format reste accessible dans les examens blancs. Un nouvel essai du même format remplace cette copie au moment de la remise.

Le cœur ouvre la **Cabine de projection**. On peut y ajouter un mot ou un fichier audio de 1 Mo maximum. Les réglages permettent de modifier la taille du texte et d’exporter les progrès avant un changement d’appareil ou une désinstallation.

## Utilisation

Installer le fichier `Orangerie-2712-v4.apk` sur la tablette (Android 8 minimum, Android System WebView à jour). L’application ne requiert ni connexion, ni compte. La lecture audio des textes demande une voix de synthèse française hors ligne sur l’appareil. La musique du foyer est intégrée et facultative.

Pour tester l’interface sur ordinateur, ouvrir `assets/index.html` dans un navigateur moderne. La progression du navigateur et celle de l’APK sont indépendantes. Les réglages permettent le transfert par fichier JSON. Les messages personnels et les vocaux ne sont pas inclus dans le transfert.

## Construction

Sous Windows avec le SDK Android 35, Build Tools 35.0.1 et un JDK 17 dans le PATH, lancer `./build.ps1` dans PowerShell. Autre possibilité testée, compilateur javac 8 et Java 17 pour D8 et apksigner avec `-Java chemin-vers-java.exe`. Le script utilise par défaut le SDK sous AppData/Local/Android/Sdk. Les paramètres Sdk, Java, Compiler, Build, SigningDir et Output sont personnalisables. La sortie par défaut se trouve dans le dossier parent. Les produits temporaires et la signature sont conservés hors dépôt. Pour une mise à jour, conserver le même dossier de signature, et augmenter le versionCode dans le manifeste. Ne jamais publier les clés.

## Vérification

Le script `node tests/test.cjs` utilise Playwright et Chrome, dont le chemin est modifiable via CHROME. La variable facultative CAPTURES désigne un dossier existant de captures. Voir SOURCES.md pour les éditions et les droits des textes.

Le script `node tests/night.cjs` joue les 112 niveaux hors ligne et contrôle la reprise, la revanche, le mode duo et les écrans de jeu.

Les tests `node tests/lights.cjs` et `node tests/press.cjs` vérifient les défaites et reprises, le transfert des progrès et les 27 combinaisons principales du PDF. Les polices et images d’impression sont déjà prêtes. Pour les régénérer, utiliser `python scripts/polices.py` avec FontTools et `node scripts/illustrations.cjs` avec Playwright.
