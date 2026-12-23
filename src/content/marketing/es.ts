import type { SiteCopy } from './en'

export const es = {
  announce: {
    text: 'Espacio de trabajo de agentes open source · CPAL-1.0.',
  },
  nav: {
    cases: 'Casos de uso',
    hosting: 'Alojamiento propio',
    docs: 'Documentación',
    demo: 'Probar LinkSense',
    github: 'GitHub',
    menu: 'Menú',
    close: 'Cerrar',
    language: 'Idioma',
    primary: 'Navegación principal',
    footer: 'Pie de página',
    skip: 'Ir al contenido',
    contact: 'Contactar',
    lightMode: 'Cambiar al modo claro',
    darkMode: 'Cambiar al modo oscuro',
  },
  sections: {
    useCases: '01 / Casos de uso',
    skills: '02 / Habilidades',
    hosting: '03 / Alojamiento propio',
    capabilities: '04 / Capacidades',
    community: '05 / Comunidad open source',
    profiles: '01 / Perfiles',
    governance: '02 / Gobernanza',
    boundaries: '03 / Límites',
  },
  hero: {
    eyebrow: 'Espacio de trabajo de agentes de código abierto',
    titleLead: 'Agentes para',
    titleAccent: 'tu equipo.',
    badgeProfiles: 'Core y Full',
    panelLabel: 'Espacio de trabajo LinkSense',
    traceLabel: 'trace',
    lRequest: '01 · Petición',
    lWorkspace: '02 · Espacio de trabajo',
    lReuse: '03 · Reutilizar',
    lInputs: '01 · Entradas',
    lSchedule: '02 · Planificación',
    lOutput: '03 · Salida',
    lQuestion: '01 · Pregunta',
    lRetrieve: '02 · Búsqueda',
    lVerify: '03 · Verificación',
    lConnect: '01 · Conexión',
    lAccess: '02 · Acceso',
    lAnswer: '03 · Respuesta',
    requestTitle: 'Una tarea y lo que necesita',
    requestBody: 'Una tarea y los archivos o herramientas que necesita.',
    automationInputsTitle: 'Datos autorizados',
    automationScheduleTitle: 'Programa la tarea',
    knowledgeVerifyTitle: 'Comprueba la fuente antes de actuar',
    knowledgeRequiresFull:
      'El procesamiento de documentos y la búsqueda integrados requieren Full.',
    connectionsAccessTitle: 'Herramientas de solo lectura',
    workspaceTrace:
      'ejecutar la tarea → revisar los resultados → empaquetar como habilidad → compartir',
    automationTrace:
      'reunir datos → comparar con la semana anterior → redactar el informe → revisión',
    knowledgeTrace:
      'buscar en el conocimiento autorizado → citar la fuente → responder con referencia → señalar huecos',
    connectionsTrace:
      'mcp: solo lectura → consultar dos fechas → indicar alcance → responder',
  },
  home: {
    description:
      'Espacio de trabajo de agentes de código abierto para equipos. Ejecútalo en tu propia infraestructura.',
    titleOne: 'Agentes para tu equipo.',
    titleTwo: 'En tu infraestructura.',
    introOne:
      'LinkSense es la alternativa de código abierto a WorkBuddy y ChatGPT Enterprise.',
    introTwo:
      'Ejecuta tareas, comparte habilidades y conecta tus herramientas.',
    overviewBody:
      'Da a LinkSense una tarea y lo que necesite. Revisa el resultado y llévate los entregables.',
    showcaseWorkspace: 'Espacio de trabajo',
    showcaseAutomations: 'Automatizaciones',
    showcaseKnowledge: 'Conocimiento',
    showcaseConnections: 'Conexiones',
    work: 'Ejecuta la tarea',
    workBody:
      'Investiga, ejecuta código y trabaja con archivos mientras sigues el avance.',
    files: 'Recoge los resultados',
    filesBody:
      'Descarga documentos, hojas de cálculo, presentaciones o una página web funcional.',
    share: 'Comparte lo que funciona',
    shareBody:
      'Empaqueta un método probado como habilidad para que otros lo reutilicen.',
    connect: 'Usa tus propias herramientas',
    connectBody:
      'Conecta documentos, correo y sistemas de negocio mediante conectores o MCP.',
    spreadsheet: 'Comparativa de proveedores',
    report: 'Informe de compras',
    source: 'Datos ilustrativos',
    workflowLink: 'Ver el proceso',
    exampleInput:
      'Tres ofertas, un mismo criterio, un informe listo para revisar.',
    teamTitle: 'El buen trabajo mejora en equipo.',
    teamBody:
      'Acerca las herramientas y el conocimiento adecuados y pasa el método a la siguiente persona.',
    ownership: 'Decide dónde se ejecuta el trabajo.',
    ownershipBody:
      'Ejecuta LinkSense en tus servidores o nube privada con los modelos que elijas.',
    hostingLink: 'Ver el alojamiento propio',
  },
  skills: {
    registryLabel: 'Registro de habilidades',
    statusInstalled: 'Instalada',
    statusShared: 'Compartida',
    sampleOneName: 'Comparativa de proveedores',
    sampleOneBody:
      'Homogeneiza partidas, señala carencias y redacta una recomendación.',
    sampleThreeName: 'Respuestas de política con fuentes',
    sampleThreeBody:
      'Responde desde una base de conocimiento autorizada y cita la fuente.',
    step2Title: 'Revisa y empaqueta',
    step2Body:
      'Tras la revisión, empaqueta las comprobaciones y plantillas como habilidad.',
    step3Title: 'Comparte con tu equipo',
    panelStep1: 'La tarea terminada',
    panelStep2: 'Empaquétalo como habilidad',
    panelStep3: 'Compártelo con tu equipo',
    packageChecks: 'Comprobaciones',
    packageTemplates: 'Plantillas',
    freshInputs: 'Reutilizable con nuevos datos',
    sharedWith: 'Compartida con',
    noCredentials: 'Sin repartir credenciales',
  },
  runtime: {
    profilesTitle: 'Perfiles de despliegue',
    runtimeTitle: 'Entorno de ejecución',
    workersBody:
      'Las tareas de cada usuario corren en su propio Worker y acceden a sus archivos compartidos.',
    termProfile: 'Elige un perfil',
    termChecks: 'Comprobaciones del sistema superadas',
    termConfirm: 'Confirma la instalación',
  },
  caps: {
    title: 'Qué hay dentro de LinkSense',
    body: 'Seis partes del espacio de trabajo, de la primera tarea al método compartido.',
    docsLink: 'Leer la documentación',
    c1Tag: 'Capacidades compartidas',
    c1Chips: 'Habilidades · Aplicaciones · Usuarios y grupos',
    c2Tag: 'Espacio de trabajo',
    c2Title: 'Ejecuta la tarea. Recoge los resultados.',
    c2Chips: 'Investigar fuentes · Ejecutar código · Trabajar con archivos',
    c3Tag: 'Programación',
    c3Title: 'Automatizaciones',
    c4Tag: 'Búsqueda · Requiere Full',
    c4Title: 'Conocimiento',
    c5Tag: 'Integraciones · MCP de solo lectura',
    c5Title: 'Conexiones y MCP',
    c6Tag: 'Despliegue · Core · Full',
    c6Title: 'Alojamiento propio',
  },
  governance: {
    diagram: 'Vista del sistema',
    entry: '01 · Entrada',
    control: '02 · Control',
    execution: '03 · Ejecución',
    browser: 'Navegador',
    gateway: 'Gateway',
    web: 'Espacio web',
    api: 'API',
    storage: 'Almacenamiento',
    runner: 'Runner',
    note: 'El Worker del usuario es el límite de aislamiento.',
  },
  community: {
    body: 'Se desarrolla en abierto. Contribuye con habilidades, conectores y mejoras, o alójalo a tu manera.',
    join: 'Únete en GitHub',
    discussions: 'Debates',
    channelsTitle: 'GitHub · Debates · Contacto',
    channelsBody: 'Participa en los debates o ponte en contacto.',
  },
  cases: {
    description:
      'Cómo usar LinkSense para comparar ofertas, preparar informes semanales, responder consultas con fuente y revisar registros de negocio.',
    titleOne: 'Empieza con',
    titleTwo: 'una tarea real.',
    introOne:
      'Compara ofertas, prepara un informe, encuentra una respuesta o revisa un registro.',
    introTwo: 'Sigue el trabajo hasta obtener algo que puedas usar.',
    examplesNote: 'Procesos ilustrativos con datos de ejemplo.',
    procurement: 'Compara ofertas de proveedores',
    procurementBody:
      'Homogeneiza las partidas, señala carencias y redacta una recomendación para revisar. Un importe ausente queda pendiente, nunca como cero.',
    procurementInputs: 'Tres ofertas de proveedores y las normas de compra',
    procurementOutput:
      'Una hoja comparativa y un informe para tomar una decisión.',
    procurementReview:
      'El responsable de compras verifica las condiciones comerciales y elige al proveedor.',
    teams: 'Compras',
    brief: 'Prepara el informe semanal',
    briefBody:
      'Reúne datos autorizados, compáralos con la semana anterior y redacta el informe.',
    briefInputs: 'Datos autorizados y el informe anterior',
    briefOutput: 'Un informe con cambios, temas abiertos y próximos pasos.',
    briefReview:
      'Una persona responsable revisa cambios y decisiones antes de enviarlo.',
    operations: 'Operaciones',
    knowledge: 'Encuentra la norma y su fuente',
    knowledgeBody:
      'Pregunta a una base de conocimiento autorizada y sigue la cita hasta su fuente.',
    knowledgeInputs: 'Una base de conocimiento autorizada y una pregunta',
    knowledgeOutput:
      'Una respuesta con fuentes consultables y una nota explícita sobre lo que falta.',
    knowledgeReview: 'Quien lee la respuesta comprueba la fuente citada.',
    enablement: 'Conocimiento del equipo',
    systems: 'Consulta registros en un sistema de negocio',
    systemsBody:
      'Consulta registros autorizados mediante MCP de solo lectura. Compara dos fechas sin exportar un informe.',
    systemsInputs: 'Registros autorizados del sistema y una pregunta',
    systemsOutput:
      'Una respuesta que indica el alcance y las fechas consultadas.',
    systemsReview:
      'El responsable del sistema comprueba el alcance y las cifras devueltas.',
    integration: 'Integración de sistemas',
    systemsQuestion:
      '¿Cuántos pedidos seguían abiertos al final del mes pasado y hoy?',
    systemsAnswer: 'Fin del mes pasado: 128. Hoy: 116.',
    systemsSource: 'MCP de solo lectura · Registros autorizados',
    inputsLabel: 'Qué necesitas',
    reviewLabel: 'Revisión humana',
    file: 'Qué obtienes',
    briefFile: 'Informe semanal de operaciones',
    briefPointOne: 'Qué ha cambiado',
    briefPointTwo: 'Qué queda por decidir',
    briefPointThree: 'Próximos pasos',
    question: '¿Esta compra requiere aprobación?',
    answer:
      'Comprueba el umbral en la política de compras y confirma quién debe aprobarla antes de seguir.',
    reference: 'Política de compras · Fuente de ejemplo',
    handoff: 'Facilita el trabajo a quien venga después.',
    handoffBody:
      'Empaqueta un método probado como habilidad o aplicación y compártelo con usuarios o grupos, sin repartir credenciales.',
    handoffFlow:
      'Habilidad · Compartida con usuarios o grupos · Reutilizada con nuevos datos',
  },
  hosting: {
    description:
      'Despliega LinkSense en tu infraestructura. Compara Core y Full, elige modelos y gestiona el acceso.',
    titleOne: 'Ejecútalo',
    titleTwo: 'a tu manera.',
    introOne: 'Tu infraestructura. Los modelos que elijas.',
    introTwo: 'Un espacio de trabajo para tu organización.',
    install: 'Instalación rápida',
    copyCommand: 'Copiar',
    copied: 'Copiado',
    installHint:
      'Ejecuta en una terminal Linux o macOS. Elige Core o Full, revisa las comprobaciones y confirma.',
    manualCopy:
      'No se puede acceder al portapapeles. Selecciona el comando y cópialo manualmente.',
    compare: 'Compara Core y Full',
    core: 'El espacio de trabajo con agentes',
    coreBody:
      'Ejecución de tareas, entrega de archivos, capacidades reutilizables, conexiones y administración.',
    full: 'Con procesamiento de conocimiento',
    fullBody:
      'Todo Core, más análisis de documentos, indexación y búsqueda. Requiere un modelo de búsqueda y más recursos.',
    coreDocs: 'Guía de despliegue de Core',
    fullDocs: 'Guía de despliegue de Full',
    linux: 'Linux o macOS con Docker',
    compareBody:
      'Core y Full son perfiles de despliegue. Consulta los requisitos en las guías de despliegue.',
    governance: 'Ten a la vista cómo se usa.',
    model: 'Elige tus modelos',
    modelBody:
      'Conecta API de modelos alojados compatibles o tus propios puntos de acceso compatibles.',
    access: 'Comparte según los permisos',
    accessBody:
      'Comparte recursos concretos con usuarios o grupos sin entregar credenciales.',
    oversight: 'Gestiona el uso y el acceso',
    oversightBody:
      'Gestiona miembros, credenciales, cuotas, uso y auditoría. El rol de administrador no da acceso automático a tareas o contenido de otros usuarios.',
    boundaries: 'Conoce los límites',
    boundaryBody:
      'El autoalojamiento no es totalmente offline: los modelos externos y servicios conectados reciben los datos que envías.',
    security: 'Leer la política de seguridad',
    source: 'Ver el código en GitHub',
    deployment: 'Despliegue',
    workers: 'Workers de usuario',
  },
  artifacts: {
    rowPrice: 'Precio',
    rowLead: 'Plazo de entrega',
    rowTerms: 'Condiciones',
    procGap: 'Pendiente; nunca se toma como cero.',
  },
  footer: {
    titleOne: 'Pon a tu equipo',
    titleTwo: 'manos a la obra.',
    source: 'Código abierto con licencia CPAL-1.0',
    license: 'Licencia',
    company: 'LinkSense',
    community: 'Comunidad',
    runLocally: 'Ejecutar en local',
    product: 'Producto',
    docGettingStarted: 'Primeros pasos',
    docCore: 'Instala Core',
    docFull: 'Instala Full',
    docAutomations: 'Automatizaciones',
    docKnowledge: 'Conocimiento',
    docMcp: 'MCP',
  },
} satisfies SiteCopy
