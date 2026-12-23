import type { SiteCopy } from './en'

export const fr = {
  announce: {
    text: 'Espace de travail d’agents open source · CPAL-1.0.',
  },
  nav: {
    cases: 'Cas d’usage',
    hosting: 'Auto-hébergement',
    docs: 'Documentation',
    demo: 'Essayer LinkSense',
    github: 'GitHub',
    menu: 'Menu',
    close: 'Fermer',
    language: 'Langue',
    primary: 'Navigation principale',
    footer: 'Pied de page',
    skip: 'Aller au contenu',
    contact: 'Nous contacter',
    lightMode: 'Passer au mode clair',
    darkMode: 'Passer au mode sombre',
  },
  sections: {
    useCases: '01 / Cas d’usage',
    skills: '02 / Compétences',
    hosting: '03 / Auto-hébergement',
    capabilities: '04 / Fonctionnalités',
    community: '05 / Communauté open source',
    profiles: '01 / Profils',
    governance: '02 / Gouvernance',
    boundaries: '03 / Limites',
  },
  hero: {
    eyebrow: 'Espace de travail d’agents open source',
    titleLead: 'Des agents pour',
    titleAccent: 'l’équipe.',
    badgeProfiles: 'Core et Full',
    panelLabel: 'Espace de travail LinkSense',
    traceLabel: 'trace',
    lRequest: '01 · Demande',
    lWorkspace: '02 · Espace de travail',
    lReuse: '03 · Réutiliser',
    lInputs: '01 · Entrées',
    lSchedule: '02 · Planification',
    lOutput: '03 · Sortie',
    lQuestion: '01 · Question',
    lRetrieve: '02 · Recherche',
    lVerify: '03 · Vérification',
    lConnect: '01 · Connexion',
    lAccess: '02 · Accès',
    lAnswer: '03 · Réponse',
    requestTitle: 'Une tâche et ce qu’il faut',
    requestBody: 'Une tâche, avec les fichiers ou outils qu’il faut.',
    automationInputsTitle: 'Données autorisées',
    automationScheduleTitle: 'Planifiez la tâche',
    knowledgeVerifyTitle: 'Vérifiez la source avant d’agir',
    knowledgeRequiresFull:
      'Le traitement des documents et la recherche intégrés nécessitent Full.',
    connectionsAccessTitle: 'Outils en lecture seule',
    workspaceTrace:
      'exécuter la tâche → vérifier les livrables → packager en compétence → partager',
    automationTrace:
      'rassembler les données → comparer à la semaine passée → rédiger le point → relecture',
    knowledgeTrace:
      'chercher dans les connaissances autorisées → citer la source → répondre avec référence → signaler les lacunes',
    connectionsTrace:
      'mcp : lecture seule → comparer deux dates → préciser le périmètre → répondre',
  },
  home: {
    description:
      'Espace de travail d’agents open source pour les équipes. Hébergez-le sur votre propre infrastructure.',
    titleOne: 'Des agents pour l’équipe.',
    titleTwo: 'Sur votre infrastructure.',
    introOne:
      'LinkSense est l’alternative open source à WorkBuddy et ChatGPT Enterprise.',
    introTwo:
      'Exécutez des tâches, partagez vos compétences et connectez vos outils.',
    overviewBody:
      'Confiez à LinkSense une tâche et ce qu’il faut. Vérifiez le résultat et récupérez les livrables.',
    showcaseWorkspace: 'Espace de travail',
    showcaseAutomations: 'Automatisations',
    showcaseKnowledge: 'Connaissances',
    showcaseConnections: 'Connexions',
    work: 'Lancez la tâche',
    workBody:
      'Recherchez, exécutez du code et traitez des fichiers tout en suivant l’avancement.',
    files: 'Récupérez les livrables',
    filesBody:
      'Téléchargez documents, feuilles de calcul, présentations ou une page web fonctionnelle.',
    share: 'Partagez ce qui fonctionne',
    shareBody:
      'Transformez une méthode éprouvée en compétence réutilisable par vos collègues.',
    connect: 'Gardez vos outils habituels',
    connectBody:
      'Connectez documents, messagerie et systèmes métier via des connecteurs ou MCP.',
    spreadsheet: 'Comparatif fournisseurs',
    report: 'Note d’achat',
    source: 'Données à titre d’exemple',
    workflowLink: 'Voir le déroulement',
    exampleInput: 'Trois devis, un même critère, une note prête à relire.',
    teamTitle: 'Le travail gagne à être partagé.',
    teamBody:
      'Réunissez les bons outils et connaissances, puis transmettez la méthode.',
    ownership: 'Choisissez où le travail s’exécute.',
    ownershipBody:
      'Hébergez LinkSense sur vos serveurs ou votre cloud privé, avec les modèles de votre choix.',
    hostingLink: 'Découvrir l’auto-hébergement',
  },
  skills: {
    registryLabel: 'Registre des compétences',
    statusInstalled: 'Installée',
    statusShared: 'Partagée',
    sampleOneName: 'Comparatif fournisseurs',
    sampleOneBody:
      'Harmonise les postes, signale les écarts et rédige une recommandation.',
    sampleThreeName: 'Réponses réglementaires sourcées',
    sampleThreeBody:
      'Répond à partir d’une base de connaissances autorisée et cite la source.',
    step2Title: 'Vérifiez et packagez',
    step2Body:
      'Après vérification, transformez contrôles et modèles en compétence.',
    step3Title: 'Partagez avec votre équipe',
    panelStep1: 'La tâche terminée',
    panelStep2: 'Packager en compétence',
    panelStep3: 'Partager avec votre équipe',
    packageChecks: 'Contrôles',
    packageTemplates: 'Modèles',
    freshInputs: 'Réutilisable sur de nouvelles données',
    sharedWith: 'Partagée avec',
    noCredentials: 'Sans transmettre d’identifiants',
  },
  runtime: {
    profilesTitle: 'Profils de déploiement',
    runtimeTitle: 'Environnement d’exécution',
    workersBody:
      'Les tâches de chaque utilisateur s’exécutent dans son propre Worker et accèdent à ses fichiers partagés.',
    termProfile: 'Choisissez un profil',
    termChecks: 'Vérifications système réussies',
    termConfirm: 'Confirmez l’installation',
  },
  caps: {
    title: 'Ce que contient LinkSense',
    body: 'Six volets de l’espace de travail, de la première tâche à la méthode partagée.',
    docsLink: 'Lire la documentation',
    c1Tag: 'Ressources partagées',
    c1Chips: 'Compétences · Applications · Utilisateurs et groupes',
    c2Tag: 'Espace de travail',
    c2Title: 'Lancez la tâche. Récupérez les livrables.',
    c2Chips: 'Rechercher des sources · Exécuter du code · Traiter des fichiers',
    c3Tag: 'Planification',
    c3Title: 'Automatisations',
    c4Tag: 'Recherche · Nécessite Full',
    c4Title: 'Connaissances',
    c5Tag: 'Intégrations · MCP en lecture seule',
    c5Title: 'Connexions et MCP',
    c6Tag: 'Déploiement · Core · Full',
    c6Title: 'Auto-hébergement',
  },
  governance: {
    diagram: 'Vue d’ensemble du système',
    entry: '01 · Entrée',
    control: '02 · Contrôle',
    execution: '03 · Exécution',
    browser: 'Navigateur',
    gateway: 'Passerelle',
    web: 'Espace web',
    api: 'API',
    storage: 'Stockage',
    runner: 'Runner',
    note: 'Le Worker de l’utilisateur est la frontière d’isolation.',
  },
  community: {
    body: 'Développé ouvertement. Contribuez compétences, connecteurs et correctifs — ou hébergez-le à votre façon.',
    join: 'Rejoindre sur GitHub',
    discussions: 'Discussions',
    channelsTitle: 'GitHub · Discussions · Contact',
    channelsBody: 'Participez aux discussions ou contactez-nous.',
  },
  cases: {
    description:
      'Comment utiliser LinkSense pour comparer des devis, préparer des notes hebdomadaires, répondre avec les sources et vérifier des données métier.',
    titleOne: 'Commencez par',
    titleTwo: 'une tâche réelle.',
    introOne:
      'Comparez des devis, préparez une note, trouvez une réponse ou vérifiez une donnée.',
    introTwo: 'Suivez le travail jusqu’à un résultat que vous pouvez utiliser.',
    examplesNote: 'Méthodes présentées avec des données d’exemple.',
    procurement: 'Comparez les devis fournisseurs',
    procurementBody:
      'Harmonisez les postes, signalez les écarts et rédigez une recommandation à examiner. Un montant absent reste à confirmer, jamais zéro.',
    procurementInputs: 'Trois devis fournisseurs et les règles d’achat',
    procurementOutput:
      'Un tableau comparatif et une note d’aide à la décision.',
    procurementReview:
      'L’acheteur vérifie les conditions commerciales et choisit le fournisseur.',
    teams: 'Achats',
    brief: 'Préparez le point hebdomadaire',
    briefBody:
      'Rassemblez les données autorisées, comparez avec la semaine précédente et rédigez la note.',
    briefInputs: 'Données autorisées et rapport précédent',
    briefOutput:
      'Un rapport avec changements, points ouverts et prochaines étapes.',
    briefReview:
      'Un responsable vérifie changements et décisions avant l’envoi.',
    operations: 'Opérations',
    knowledge: 'Retrouvez la règle et sa source',
    knowledgeBody:
      'Interrogez une base de connaissances autorisée, puis suivez la citation jusqu’à la source.',
    knowledgeInputs: 'Une base de connaissances autorisée et une question',
    knowledgeOutput:
      'Une réponse avec des sources consultables et une mention explicite des lacunes.',
    knowledgeReview: 'Le lecteur vérifie la source citée avant d’agir.',
    enablement: 'Connaissances de l’équipe',
    systems: 'Consultez les données d’un système métier',
    systemsBody:
      'Interrogez les enregistrements autorisés via MCP en lecture seule. Comparez deux dates sans exporter de rapport.',
    systemsInputs: 'Enregistrements autorisés du système et une question',
    systemsOutput:
      'Une réponse qui précise le périmètre et les dates couvertes.',
    systemsReview:
      'Le responsable du système vérifie le périmètre et les chiffres renvoyés.',
    integration: 'Intégration système',
    systemsQuestion:
      'Combien de commandes étaient ouvertes fin du mois dernier, et aujourd’hui ?',
    systemsAnswer: 'Fin du mois dernier : 128. Aujourd’hui : 116.',
    systemsSource: 'MCP en lecture seule · Enregistrements autorisés',
    inputsLabel: 'Ce qu’il faut',
    reviewLabel: 'Vérification humaine',
    file: 'Votre livrable',
    briefFile: 'Point opérationnel hebdomadaire',
    briefPointOne: 'Ce qui a changé',
    briefPointTwo: 'Décisions à prendre',
    briefPointThree: 'Prochaines étapes',
    question: 'Cet achat doit-il être approuvé ?',
    answer:
      'Vérifiez le seuil prévu par la politique d’achat et identifiez la personne chargée de l’approbation avant de poursuivre.',
    reference: 'Politique d’achat · Source d’exemple',
    handoff: 'Donnez une longueur d’avance à vos collègues.',
    handoffBody:
      'Transformez une méthode éprouvée en compétence ou application et partagez-la avec des utilisateurs ou groupes — sans transmettre d’identifiants.',
    handoffFlow:
      'Compétence · Partagée avec des utilisateurs ou groupes · Réutilisée sur de nouvelles données',
  },
  hosting: {
    description:
      'Déployez LinkSense sur votre infrastructure. Comparez Core et Full, choisissez vos modèles, gérez les accès.',
    titleOne: 'Hébergez-le',
    titleTwo: 'à votre façon.',
    introOne: 'Votre infrastructure. Les modèles de votre choix.',
    introTwo: 'Un espace de travail pour votre organisation.',
    install: 'Installation rapide',
    copyCommand: 'Copier',
    copied: 'Copié',
    installHint:
      'Exécutez dans un terminal Linux ou macOS. Choisissez Core ou Full, vérifiez les contrôles puis confirmez.',
    manualCopy:
      'Accès au presse-papiers impossible. Sélectionnez la commande et copiez-la manuellement.',
    compare: 'Comparez Core et Full',
    core: 'L’espace de travail avec agents',
    coreBody:
      'Exécution des tâches, livrables, capacités réutilisables, connexions et administration.',
    full: 'Avec traitement des connaissances',
    fullBody:
      'Tout Core, plus analyse de documents, indexation et recherche. Nécessite un modèle de recherche et davantage de ressources.',
    coreDocs: 'Guide de déploiement de Core',
    fullDocs: 'Guide de déploiement de Full',
    linux: 'Linux ou macOS avec Docker',
    compareBody:
      'Core et Full sont des profils de déploiement. Voir les prérequis dans les guides de déploiement.',
    governance: 'Gardez une vue sur l’activité.',
    model: 'Choisissez vos modèles',
    modelBody:
      'Connectez les API de modèles hébergés prises en charge ou des points d’accès compatibles que vous hébergez.',
    access: 'Partagez selon les droits d’accès',
    accessBody:
      'Partagez des ressources précises avec des utilisateurs ou groupes sans transmettre d’identifiants.',
    oversight: 'Gérez l’usage et les accès',
    oversightBody:
      'Gérez membres, identifiants, quotas, usage et journaux d’audit. Le rôle d’administrateur ne donne pas accès aux tâches ou contenus d’autres utilisateurs.',
    boundaries: 'Connaissez les limites',
    boundaryBody:
      'L’auto-hébergement n’est pas entièrement hors ligne : modèles externes et services connectés reçoivent les données envoyées.',
    security: 'Lire la politique de sécurité',
    source: 'Voir le code sur GitHub',
    deployment: 'Déploiement',
    workers: 'Workers utilisateurs',
  },
  artifacts: {
    rowPrice: 'Prix',
    rowLead: 'Délai',
    rowTerms: 'Conditions',
    procGap: 'À confirmer ; jamais compté comme zéro.',
  },
  footer: {
    titleOne: 'Mettez votre équipe',
    titleTwo: 'en mouvement.',
    source: 'Open source sous licence CPAL-1.0',
    license: 'Licence',
    company: 'LinkSense',
    community: 'Communauté',
    runLocally: 'Lancer en local',
    product: 'Produit',
    docGettingStarted: 'Premiers pas',
    docCore: 'Installer Core',
    docFull: 'Installer Full',
    docAutomations: 'Automatisations',
    docKnowledge: 'Connaissances',
    docMcp: 'MCP',
  },
} satisfies SiteCopy
