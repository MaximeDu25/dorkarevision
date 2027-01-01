# L’Orangerie 2712 · Le casse des 14 bobines

[**Télécharger la version 3.0 pour Android**](https://github.com/MaximeDu25/dorkarevision/raw/refs/heads/main/dist/Orangerie-2712-v3.apk) · [Fichier sur GitHub](dist/Orangerie-2712-v3.apk)

**Version 3.0** · 6 772 763 octets · SHA-256 `0074197242F40772B4379A03ED3CBBC6E36AC02FF31F9BEF9B6C20ACE6D5EEB7`

Depuis le compte GitHub autorisé sur ce dépôt privé, télécharger le fichier et choisir **Mettre à jour** sur Android. Garder la version précédente installée pour retrouver la progression. On peut en faire une copie dans les réglages. Les parties en cours, les messages et les vocaux personnels restent sur l’appareil.

## Retrouver les 14 bobines

1. **Jouer** lance la poursuite sur les toits de Budapest. Avancer d’une case à la fois sur les lettres du nom dans le bon ordre. Les flèches, les gestes et les touches de la grille fonctionnent. Pour une lettre double, quitter sa case puis y revenir.
2. **La carte** donne accès aux 14 quartiers. Dans chacun, six missions s’ouvrent l’une après l’autre. Diriger un convoi, servir des clients, reconstituer des passages, ouvrir un coffre, sauter sur les toits ou réunir des paires. Chaque mission peut rapporter trois étoiles. Les erreurs et les indices diminuent le nombre d’étoiles, sans empêcher de finir. Le meilleur score est conservé.
3. **Le faussaire** conclut chaque quartier. Repérer le détail inventé, le corriger puis défendre une idée à l’oral ou à l’écrit avec un exemple et son effet. Comparer avec la proposition de réponse et évaluer honnêtement les trois critères. La plaidoirie orale ne nécessite aucun enregistrement. L’application ne note pas le contenu d’une réponse libre.
4. **Arcade** offre des parties indépendantes. **La revanche** reprend les erreurs et rappels arrivés à échéance, avec une sélection de paires, de coffres et de fragments à restaurer.
5. Pour jouer ensemble, choisir **Arcade** puis **À mots couverts**. Une seule personne regarde les cinq cartes secrètes et les fait deviner à l’autre sans lire les deux mots interdits. Vous tenez le score vous-mêmes. Une conversation téléphonique ordinaire suffit à distance.

La campagne répartit 143 repères et 50 extraits sur 84 missions. Les six derniers quartiers puisent aussi dans les archives des lectures. Les exercices de l’onglet Examen proposent 32 sujets longs et des simulations pour varier les formes de réponse. Le format réel de l’épreuve reste inconnu.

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

Installer le fichier `Orangerie-2712-v3.apk` sur la tablette (Android 8 minimum, Android System WebView à jour). L’application ne requiert ni connexion, ni compte. La lecture audio des textes demande une voix de synthèse française hors ligne sur l’appareil. La musique du foyer est intégrée et facultative.

Pour tester l’interface sur ordinateur, ouvrir `assets/index.html` dans un navigateur moderne. La progression du navigateur et celle de l’APK sont indépendantes. Les réglages permettent le transfert par fichier JSON. Les messages personnels et les vocaux ne sont pas inclus dans le transfert.

## Construction

Sous Windows avec le SDK Android 35, Build Tools 35.0.1 et un JDK 17 dans le PATH, lancer `./build.ps1` dans PowerShell. Autre possibilité testée, compilateur javac 8 et Java 17 pour D8 et apksigner avec `-Java chemin-vers-java.exe`. Le script utilise par défaut le SDK sous AppData/Local/Android/Sdk. Les paramètres Sdk, Java, Compiler, Build, SigningDir et Output sont personnalisables. La sortie par défaut se trouve dans le dossier parent. Les produits temporaires et la signature sont conservés hors dépôt. Pour une mise à jour, conserver le même dossier de signature, et augmenter le versionCode dans le manifeste. Ne jamais publier les clés.

## Vérification

Le script `node tests/test.cjs` utilise Playwright et Chrome, dont le chemin est modifiable via CHROME. La variable facultative CAPTURES désigne un dossier existant de captures. Voir SOURCES.md pour les éditions et les droits des textes.

Le script `node tests/night.cjs` joue les 84 missions hors ligne et contrôle la reprise, la revanche, le mode duo et les écrans de jeu.
