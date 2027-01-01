// Une ligne par repère : terme, indice, explication qui sert de corrigé.
const films=[];
function film(title,author,date,tag,pitch,hu,src,rows,story=''){
 const id=films.length, cards=rows.trim().split('\n').map((r,i)=>{
 const [a,q,why]=r.split('|');return {id:id+'-'+i,t:id,a,q,why}
 });
 films.push({id,title,author,date,tag,pitch,hu,src,cards,story:story?story.split('|'):[]})
}
film("Le Cid","Pierre Corneille","1637","Amour & honneur",
"À Séville, deux jeunes gens s’aiment et leurs pères approuvent leur union. Un soufflet suffit à tout détruire. Pour rester digne de Chimène, Rodrigue doit tuer celui qui lui a donné la vie. Pour rester digne de Rodrigue, Chimène doit réclamer sa mort. Le roi pourra-t-il défaire ce nœud ?",
"Rodrigue a családi becsületért megöli szerelme apját. Chimène még mindig szereti, mégis elégtételt kell követelnie. Mindketten ugyanazt a becsületkódexet követik.",
"Baroque et Corneille-Cid · diapos 8 à 15 · Le Cid, I à V",`
Le soufflet|Quel geste du comte déclenche la crise ?|Don Gomès, jaloux de la nomination de Don Diègue comme gouverneur du prince, lui donne une gifle. L’affront public appelle réparation.
Don Diègue|Qui remet à son fils le soin de venger son honneur ?|Trop âgé pour se battre, il confie son épée à Rodrigue. Le devoir se transmet d’une génération à l’autre.
Rodrigue|Qui délibère dans les stances de l’acte I ?|Il pèse deux pertes. Ne rien faire le rendrait indigne de Chimène. Se battre lui ferait perdre celle qu’il aime. Le monologue dramatise ce choix.
Chimène|Qui poursuit l’homme aimé devant le roi ?|La fille du comte réclame justice après la mort de son père. Une demande publique peut contredire un sentiment privé sans le détruire.
L’Infante|Qui aime en secret un homme de rang inférieur ?|Fille du roi, elle ne peut épouser Rodrigue. Elle a favorisé l’amour de Chimène pour étouffer le sien.
Don Sanche|Qui offre de combattre pour la fille du comte ?|Vaincu mais épargné, il rapporte une épée. Sa seule présence fait croire à Chimène que Rodrigue est mort et provoque un aveu.
Le récit de bataille|Comment le spectateur découvre-t-il la victoire sur les Maures ?|Rodrigue la raconte au roi à l’acte IV. Les images et le rythme rendent présent le combat hors scène. Le vengeur privé est devenu défenseur de la cité.
Don Fernand|Qui accorde un délai d’un an au dénouement ?|Le roi réserve à Rodrigue de nouvelles conquêtes. Le mariage est envisagé, sans être célébré sur scène. Le temps doit apaiser le conflit.
La tragi-comédie|Quel genre désigne la pièce lors de sa création ?|Dangers, rebondissements et issue ouverte sur une union possible. Corneille la classe plus tard parmi les tragédies. Le titre varie selon l’édition.
La querelle du Cid|Quel débat le succès de 1637 déclenche-t-il ?|Les critiques interrogent la durée très resserrée de l’action, la vraisemblance et la conduite de Chimène. L’Académie française intervient. Une histoire attestée peut heurter les attentes du public.
La litote|Quel procédé fait entendre un aveu dans « Va, je ne te hais point » ?|Chimène nie la haine pour laisser entendre l’amour. La retenue du langage fait sentir la contrainte de l’honneur.
Pierre Corneille|Quel dramaturge rouennais formé chez les jésuites a étudié le droit ?|1606–1684. De Mélite à L’Illusion comique puis aux tragédies romaines, sa carrière accompagne la transformation du théâtre. Dans Horace, l’éloquence du procès devient action.`,
"Le comte gifle Don Diègue.|Rodrigue tue le comte et Chimène réclame justice.|Les amants se retrouvent en secret et défendent chacun leur devoir.|La victoire contre les Maures transforme Rodrigue en héros public.|Don Sanche revient vaincu et le roi impose un délai.")
film("Horace","Pierre Corneille","1640","Le prix de la victoire",
"Deux villes s’affrontent et choisissent chacune trois frères pour les représenter. Or les deux familles sont déjà unies par l’amour. La victoire de Rome déchire la maison même du vainqueur. Lorsque Horace tue sa sœur, comment juger celui auquel la cité doit son salut ?",
"Róma és Alba harca két összefonódó családot szakít szét. Horace megmenti Rómát, de megöli a húgát. Vajon felmentheti a közérdek az egyént a felelősség alól ?",
"Horace · diapos 1 et 3 à 9 · Horace, II à V",`
Sabine|Quelle Albaine a épousé un Romain et se range toujours du côté des vaincus ?|Épouse d’Horace et sœur des Curiaces, elle perdra un être cher quelle que soit l’issue du combat. Son impuissance suscite la compassion.
Camille|Qui maudit Rome après la mort de son fiancé ?|Sœur d’Horace et promise à Curiace, elle oppose les droits de l’amour aux exigences de la cité. Son frère la tue à l’acte IV.
Curiace|Quel combattant albain accepte le devoir tout en exprimant son déchirement ?|Il estime Horace, mais refuse de cesser d’être humain. Sa douleur fait ressortir l’intransigeance du héros romain.
Le vieil Horace|Quel père préfère la mort de son fils au déshonneur de la fuite ?|« Qu’il mourût » répond-il en croyant son fils lâche. Le spectateur mesure combien une information incomplète peut fausser un jugement.
La fuite feinte|Quelle stratégie permet à un seul Romain de vaincre trois adversaires ?|Les trois Curiaces sont blessés à des degrés différents. En fuyant, Horace les sépare et les affronte l’un après l’autre.
Valère|Qui accuse le vainqueur devant le roi ?|Amoureux de Camille, il porte l’affaire du meurtre devant Tulle. Le dernier acte adopte la forme d’un débat judiciaire.
Tulle|Quel roi sauve le vainqueur au nom de l’utilité publique ?|Il désapprouve le meurtre, mais préserve un serviteur exceptionnel. La raison d’État explique la grâce sans effacer le crime.
L’unité d’action|Quelle règle est mise à l’épreuve par le passage de la guerre au procès ?|Deux centres semblent se succéder. Pourtant la victoire cause la mort de Curiace, la révolte de Camille, le meurtre et le procès. Défends ou discute cette continuité.
La bienséance|Quelle règle fait discuter la représentation du meurtre de la sœur ?|La critique s’interroge sur ce qui peut se montrer au public. Dans son Examen, Corneille réfléchit à la réalisation scénique du geste.
Horace|Qui peut être lu à la fois comme héros et comme fanatique ?|C’est le même absolu patriotique qui motive le combattant exemplaire et le meurtrier de sa sœur. Le procès oblige à distinguer efficacité militaire et valeur morale.`,
"Sabine expose le déchirement des familles.|Les deux groupes de frères sont choisis.|Le vieil Horace apprend la fuite de son fils et le condamne.|On découvre la victoire, puis Camille maudit Rome et son frère la tue.|Le roi tranche le procès en faveur du vainqueur.")
film("Britannicus","Jean Racine","1669","Un palais sous surveillance",
"Avant même le lever de l’empereur, sa mère attend à sa porte. Cette nuit, Néron a fait enlever Junie, aimée de Britannicus. La jeune femme devra jouer devant son amant une rupture dont le tyran surveille jusqu’aux regards. L’empoisonnement approche. Qui peut encore l’arrêter ?",
"Néró elraboltatja Juniát, és titokban figyeli, amikor Britannicusszal beszél. A szerelmi féltékenység és a hatalomvágy összekapcsolódik. A néző végigköveti egy zsarnok születését.",
"Britannicus_11_19 · Racine, Vie et œuvres, diapo 10 · Britannicus, I à V",`
Agrippine|Quelle mère voit le pouvoir qu’elle a construit lui échapper ?|Elle a favorisé l’accès de son fils Néron au trône aux dépens de Britannicus. Dès l’exposition, attendre devant une porte fermée matérialise sa disgrâce.
Britannicus|Quel fils de Claude est à la fois rival politique et amoureux ?|Dépossédé au profit de Néron, il aime Junie et se fie à Narcisse. Sa crédulité, reprochée à Racine, permet aussi de susciter la pitié.
Junie|Qui doit feindre l’indifférence pour protéger l’être aimé ?|Néron la contraint à repousser Britannicus sous sa surveillance. Après le meurtre elle cherche refuge auprès des vestales. Son refus de céder borne le pouvoir de Néron.
Burrhus|Quel conseiller cherche à faire régner le prince par l’amour de Rome ?|Ce gouverneur vertueux rappelle la gloire et la confiance du peuple. À l’acte IV, son discours semble un moment détourner Néron du meurtre.
Narcisse|Quel confident trahit Britannicus et réveille la jalousie du prince ?|Il exploite la peur du ridicule et la rivalité de Néron. La succession des conseillers rend le choix du prince visible.
Néron|Qui est le « monstre naissant » de la première préface ?|Le tyran se révèle par étapes. Enlèvement, surveillance et poison associent désir de possession et exercice du pouvoir.
Le faux banquet de réconciliation|Dans quel piège l’héritier de Claude trouve-t-il la mort ?|Britannicus boit une coupe empoisonnée. Le récit de Burrhus fait voir le contraste entre la sidération des convives et le calme du prince.
Tacite|Quel auteur des Annales est une source majeure de Racine ?|La référence à l’historien légitime la peinture des caractères. Racine sélectionne ses matériaux pour construire une action dramatique resserrée.
Lucien Goldmann|Qui lit dans le refus de Junie une rupture avec le monde du compromis ?|Sa lecture distingue le monde, le héros tragique et le Dieu caché. C’est une interprétation critique, distincte des faits de l’intrigue.
Roland Barthes|Qui place au centre le besoin de Néron de se défaire de l’emprise maternelle ?|Dans cette lecture, choisir entre Burrhus et Narcisse permet à Néron d’affirmer son autonomie à travers un acte décisif.
Charles Mauron|Qui rapproche le désir du prince de celui de Pyrrhus dans Andromaque ?|Cette lecture psychocritique rapproche deux personnages qui cherchent à imposer leur amour à une captive fidèle à un autre.
Le naturel|Quelle valeur Racine défend-il contre le reproche d’une action languissante ?|Face aux critiques de la noirceur et du dénouement, Racine préfère la vraisemblance à l’extraordinaire. La préface de 1676 met en relief la disgrâce d’Agrippine.`,
"Agrippine attend après l’enlèvement nocturne de Junie.|Néron exige que Junie repousse Britannicus sous ses yeux.|La confrontation des deux rivaux conduit à la mise sous garde de Britannicus.|Burrhus semble convaincre Néron, puis Narcisse intervient.|Le poison tue Britannicus et Junie rejoint les vestales.")
film("Iphigénie","Jean Racine","1674","La flotte immobile",
"À Aulis, aucun vent ne gonfle les voiles. L’oracle réclame le sang d’Iphigénie. Agamemnon a fait venir sa fille en promettant un mariage avec Achille. Une captive, Ériphile, aime aussi Achille et ignore sa propre identité. Que signifie vraiment le nom prononcé par l’oracle ?",
"A görög hajóhad szélre vár. Agamemnónnak fel kellene áldoznia a lányát. A jóslatban szereplő név azonban másvalakit is jelölhet. A megoldást Ériphile valódi származása adja.",
"Iphigénie · diapos 2 à 10 · Préface et actes I à V",`
Agamemnon|Qui hésite entre sa fille et le commandement des Grecs ?|Il utilise le mariage comme prétexte, puis tente de retenir sa famille par une lettre. Le père et le roi n’obéissent pas à la même obligation.
Iphigénie|Quelle fille de Clytemnestre accepte de mourir si son père l’ordonne ?|Son obéissance n’abolit ni la peur ni l’attachement à la vie. La douceur de sa supplication rend le sacrifice plus pathétique.
Achille|Quel fiancé entend défendre la jeune princesse par les armes ?|Le héros n’a pas consenti à servir d’appât. Son amour et son honneur le conduisent à s’opposer à la volonté du chef de l’armée.
Clytemnestre|Quelle mère dénonce le mariage transformé en sacrifice ?|Elle démasque la violence politique dans le vocabulaire familial. Son indignation contraste avec la soumission de sa fille.
Ériphile|Quelle captive jalouse est désignée comme l’autre Iphigénie ?|Fille d’Hélène et de Thésée selon la préface de Racine, elle se frappe elle-même à l’autel. Sa jalousie et sa souffrance compliquent le jugement moral.
Calchas|Quel devin révèle l’identité de la véritable victime ?|Son interprétation finale lève l’ambiguïté de l’oracle. Ulysse rapporte l’événement au dénouement, hors de la vue du public.
La vraisemblance|Pourquoi Racine refuse-t-il la substitution miraculeuse d’une biche ?|Il juge cette intervention divine peu crédible pour son public. L’identité d’Ériphile prépare une solution issue de l’intrigue.
La bienséance|Pourquoi Racine écarte-t-il la mise à mort de l’innocente fille du roi ?|Un tel spectacle heurterait le public. Racine cherche une victime dont le sort puisse à la fois paraître justifié et inspirer la compassion.
Pausanias|Quelle source mentionnée dans la préface ouvre une troisième voie ?|Une tradition antique rapporte l’existence d’une autre Iphigénie. Le poète peut ainsi innover en s’autorisant de l’Antiquité.
L’Orangerie de Versailles|Où la pièce est-elle jouée lors des fêtes de 1674 ?|Le spectacle célèbre la conquête de la Franche-Comté. La création de 1674 précède l’édition de 1675.
Mauron|Qui interprète Ériphile comme le double sombre de la princesse ?|Le critique rapproche la jalousie de la captive de celle, inconsciente selon lui, d’un père qui ne veut pas perdre sa fille.
Barthes|Pour quel critique la famille est-elle le véritable personnage central ?|Il lit la tragédie comme un réseau d’intérêts. Iphigénie est l’enjeu du groupe, tandis qu’Ériphile occupe à ses yeux la place tragique.
Goldmann|Qui distingue les tragédies sans compromis et les drames où le conflit reste soluble ?|Sa distinction entre deux univers invite à comparer le salut de la princesse et le destin sans issue d’Ériphile. Lemaître insiste, lui, sur l’intérêt dynastique.`,
"Agamemnon tente d’empêcher la venue de sa fille.|La famille arrive et Ériphile avoue sa jalousie à Doris.|Arcas dévoile le sacrifice prévu sous le mariage.|Une fuite se prépare et Ériphile décide de la dénoncer.|Calchas désigne la seconde Iphigénie, qui se donne la mort.")
film("Le Misanthrope","Molière","1666","Dire toute la vérité ?",
"Alceste déteste les politesses de façade et adore Célimène, qui excelle à jouer le jeu des salons. Un sonnet médiocre, un procès, des portraits moqueurs et des lettres compromettantes mettent son idéal à l’épreuve. Peut-on aimer quelqu’un en exigeant qu’il renonce au monde ?",
"Alceste feltétlen őszinteséget követel, de éppen a társasági élet középpontjában álló Célimène-be szeret bele. A komikum az elvek és a vágyak ellentmondásából fakad.",
"Le Misanthrope, actes I à V · Commedia dell’arte, diapo 2",`
Alceste|Qui exige une sincérité absolue mais aime une femme mondaine ?|Sa lucidité sur les hypocrisies est réelle. Sa colère, sa jalousie et son incapacité à accepter les compromis le rendent aussi comique.
Philinte|Quel ami défend les accommodements nécessaires à la vie sociale ?|Il accepte les imperfections humaines. La discussion initiale avec Alceste fait entendre deux conceptions de la sociabilité.
Célimène|Quelle jeune veuve brille par ses portraits satiriques ?|Elle plaît en dévoilant les ridicules des absents. Ses propres lettres finissent par révéler à chacun ce qu’elle dit des autres.
Oronte|Qui demande un avis sincère puis supporte mal la critique ?|Son sonnet met aussitôt la théorie d’Alceste à l’épreuve. Philinte le félicite. Alceste préfère la simplicité expressive d’une vieille chanson.
Arsinoé|Quelle rivale invoque la vertu pour attaquer la réputation de Célimène ?|Sous couvert d’amitié, elle rapporte des critiques et propose à Alceste une preuve d’infidélité. Le masque moral sert un désir personnel.
Éliante|Qui analyse la tendance des amants à transformer les défauts en qualités ?|Cousine de Célimène, elle offre un regard plus mesuré sur l’amour. À la fin, un avenir commun se dessine pour elle et Philinte.
Acaste et Clitandre|Quels marquis mettent leurs preuves en commun ?|Ils conviennent de céder devant une preuve de préférence. Les lettres lues en public à l’acte V retournent la médisance contre Célimène.
Le procès perdu|Quel revers judiciaire renforce le désir de rupture d’Alceste ?|Il refuse de solliciter ses juges et veut que sa défaite atteste l’injustice du monde. Sa raideur le rend complice de son malheur.
Le désert|Quel lieu symbolique Alceste propose-t-il à Célimène au dénouement ?|Elle accepte d’envisager le mariage, mais refuse à vingt ans de s’isoler. La séparation remplace le mariage attendu du couple central. Philinte veut encore retenir son ami.
La comédie de mœurs|Quel genre fait rire en observant les pratiques des salons ?|Molière associe observation sociale et comique de caractère. Le spectateur peut rire d’Alceste tout en partageant certaines de ses critiques.`,
"Alceste conteste la politesse de Philinte et critique un sonnet.|Célimène divertit son salon en dressant des portraits.|Arsinoé offre de montrer à Alceste une preuve de trahison.|Alceste confronte Célimène à une lettre et se laisse désarmer.|Les billets sont lus en public et Célimène refuse de partir au désert.")
