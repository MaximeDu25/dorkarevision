# L’Orangerie 2712

Cinéma de révision du XVIIᵉ siècle, destiné à une tablette Android. Les activités, les textes et la progression fonctionnent localement.

Cette version du code contient des conseils de révision génériques. La déclinaison personnalisée, la clé de signature et le programme installé sur la tablette sont conservés séparément. Pour produire un APK, suivre la section Construction.

## Première séance

1. Choisir **3 min** à l’accueil puis **Lancer ma séance**. Formuler une réponse avant de regarder les possibilités.
2. Essayer **Extrait mystère**. Dire le titre, situer la scène, reformuler puis expliquer l’effet d’un mot. Une aide en hongrois est disponible après la tentative.
3. Dans **Examen**, choisir un sujet long. Construire le plan, répondre sans le modèle, comparer et noter un point à retrouver de mémoire demain.
4. Dans **Progrès**, lancer **À reprendre** après une pause. Les bonnes réponses en QCM seules ne suffisent pas à consolider une notion.

Les durées libres sont indicatives. Les deux simulations de 90 minutes et les quatre formats courts sont chronométrés. À zéro, le texte reste disponible. La dernière copie rendue de chaque format reste accessible dans les examens blancs. Un nouvel essai du même format remplace cette copie au moment de la remise.

Le cœur ouvre la **Cabine de projection**. On peut y ajouter un mot ou un fichier audio de 1 Mo maximum. Les réglages permettent de modifier la taille du texte et d’exporter les progrès avant un changement d’appareil ou une désinstallation.

## Utilisation

Installer le fichier `Orangerie-2712.apk` sur la tablette (Android 8 minimum, Android System WebView à jour). L’application ne requiert ni connexion, ni compte. La lecture audio des textes demande une voix de synthèse française hors ligne sur l’appareil. La musique du foyer est intégrée et facultative.

Pour tester l’interface sur ordinateur, ouvrir `assets/index.html` dans un navigateur moderne. La progression du navigateur et celle de l’APK sont indépendantes. Les réglages permettent le transfert par fichier JSON. Les messages personnels et les vocaux ne sont pas inclus dans le transfert.

## Construction

Sous Windows avec le SDK Android 35, Build Tools 35.0.1 et un JDK 17 dans le PATH, lancer `./build.ps1` dans PowerShell. Autre possibilité testée, compilateur javac 8 et Java 17 pour D8 et apksigner avec `-Java chemin-vers-java.exe`. Le script utilise par défaut le SDK sous AppData/Local/Android/Sdk. Les paramètres Sdk, Java, Compiler, Build, SigningDir et Output sont personnalisables. La sortie par défaut se trouve dans le dossier parent. Les produits temporaires et la signature sont conservés hors dépôt. Pour une mise à jour, conserver le même dossier de signature, et augmenter le versionCode dans le manifeste. Ne jamais publier les clés.

## Vérification

Le script `node tests/test.cjs` utilise Playwright et Chrome, dont le chemin est modifiable via CHROME. La variable facultative CAPTURES désigne un dossier existant de captures. Voir SOURCES.md pour les éditions et les droits des textes.
