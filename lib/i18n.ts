export type AppLocale = "en" | "fr";

export const LANG_STORAGE_KEY = "bosco_lang_v1";
const LANG_EVENT = "bosco-lang-change";

export interface TranslationDictionary {
  nav: {
    templates: string;
    examples: string;
    resumeChecker: string;
    interviewPrep: string;
    resumeHelp: string;
    jobs: string;
    pricing: string;
    signIn: string;
    createResume: string;
    openEditor: string;
    signOut: string;
    coverLetterStudio: string;
    contact: string;
  };
  resumeSections: {
    summary: string;
    experience: string;
    projects: string;
    achievements: string;
    skills: string;
    education: string;
    certifications: string;
    languages: string;
  };
  home: {
    heroTitleLead: string;
    heroTitleAccent: string;
    heroSubcopy: string;
    ctaCreate: string;
    ctaUpload: string;
    factLayouts: string;
    factChecker: string;
    walkthroughLabel: string;
    walkthroughSteps: string;
    highlightLayouts: string;
    highlightChecker: string;
    highlightJobs: string;
    highlightPayments: string;
    stepsTitleLead: string;
    stepsTitleAccent: string;
    stepsSubcopy: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    templatesTitleLead: string;
    templatesTitleAccent: string;
    templatesSubcopy: string;
    useTemplate: string;
    reviewTitleLead: string;
    reviewTitleAccent: string;
    reviewSubcopy: string;
    scoreResume: string;
    showcaseTitleLead: string;
    showcaseTitleAccent: string;
    showcaseSubcopy: string;
    openFullBuilder: string;
    tailorTitleLead: string;
    tailorTitleAccent: string;
    tailorSubcopy: string;
    tailorCta: string;
    jobsTitleLead: string;
    jobsTitleAccent: string;
    jobsSubcopy: string;
    browseJobs: string;
    trackerTitleLead: string;
    trackerTitleAccent: string;
    trackerSubcopy: string;
    openTracker: string;
    adviceTitleLead: string;
    adviceTitleAccent: string;
    adviceSubcopy: string;
    viewGuides: string;
    faqTitle: string;
    preFooterTitleLead: string;
    preFooterTitleAccent: string;
    preFooterSubcopy: string;
  };
}

export const TRANSLATIONS: Record<AppLocale, TranslationDictionary> = {
  en: {
    nav: {
      templates: "Templates",
      examples: "Examples",
      resumeChecker: "Resume Checker",
      interviewPrep: "Interview Prep",
      resumeHelp: "Resume Help",
      jobs: "Jobs",
      pricing: "Pricing",
      signIn: "Sign In",
      createResume: "Create my resume",
      openEditor: "Open Editor",
      signOut: "Sign Out",
      coverLetterStudio: "Cover Letter Studio",
      contact: "Contact",
    },
    resumeSections: {
      summary: "Professional Summary",
      experience: "Work Experience",
      projects: "Projects",
      achievements: "Key Achievements",
      skills: "Skills",
      education: "Education",
      certifications: "Certifications",
      languages: "Languages",
    },
    home: {
      heroTitleLead: "This AI resume builder gets you",
      heroTitleAccent: "noticed faster",
      heroSubcopy:
        "Build a clean, recruiter-ready resume in minutes, check it against 16 ATS rules for free, and tailor your skills to every job description without inventing experience.",
      ctaCreate: "Create my resume",
      ctaUpload: "Upload my resume",
      factLayouts: "10 ATS-friendly layouts",
      factChecker: "Free 16-point checker",
      walkthroughLabel: "Watch 30-sec walkthrough",
      walkthroughSteps: "· 4 steps",
      highlightLayouts: "10 ATS Layouts",
      highlightChecker: "16-Point Free Checker",
      highlightJobs: "Live Rwanda & Global Jobs",
      highlightPayments: "MoMo & Card Payments",
      stepsTitleLead: "Three steps to",
      stepsTitleAccent: "hired",
      stepsSubcopy:
        "Go from blank page or rough draft to an ATS-tested, role-tailored resume in minutes.",
      step1Title: "1. Pick a layout or upload your CV",
      step1Desc:
        "Start with any of our 10 clean layouts or upload your existing PDF, DOCX, or TXT file to import your details automatically.",
      step2Title: "2. Tailor to the job description",
      step2Desc:
        "Paste any target job posting to see your before → after match score, add verified missing skills in one click, and track your Live Resume Score.",
      step3Title: "3. Download & apply globally",
      step3Desc:
        "Export crisp A4 or US Letter PDFs, Word-compatible DOCX, or plain-text TXT and apply directly to Rwanda and international remote openings.",
      templatesTitleLead: "Pick a resume template",
      templatesTitleAccent: "recruiters trust",
      templatesSubcopy:
        "Preview every layout in real time, test color themes right here, and start editing freely. Pure Minimal ATS is 100% free; 9 additional templates unlock with Bosco Plus.",
      useTemplate: "Use this template",
      reviewTitleLead: "Get an AI resume review",
      reviewTitleAccent: "with practical suggestions",
      reviewSubcopy:
        "Upload your current CV for an instant 0–100% ATS score across 16 checks — with concrete +X% action steps and zero fake metrics.",
      scoreResume: "Score my resume",
      showcaseTitleLead: "Explore real role-ready",
      showcaseTitleAccent: "layouts",
      showcaseSubcopy:
        "Switch roles above to see how clean hierarchy, scannable bullets, and ATS-friendly spacing adapt across careers.",
      openFullBuilder: "Open full builder",
      tailorTitleLead: "Tailor your resume to each job",
      tailorTitleAccent: "with AI",
      tailorSubcopy:
        "Compare your CV against any job description, spot missing real skills you already have, and lift your match score in seconds.",
      tailorCta: "Tailor my resume",
      jobsTitleLead: "Rwanda & Global Jobs",
      jobsTitleAccent: "— live openings",
      jobsSubcopy:
        "Discover fresh Kigali, NGO, and global remote openings, then tailor your resume in one click.",
      browseJobs: "Browse all live jobs",
      trackerTitleLead: "Track every application",
      trackerTitleAccent: "in one board",
      trackerSubcopy:
        "Save roles straight from our live feed or external job boards, add quick interview notes, and move cards from Saved to Offer — no account required.",
      openTracker: "Open My Tracker",
      adviceTitleLead: "Need some",
      adviceTitleAccent: "expert advice?",
      adviceSubcopy:
        "Practical, no-fluff guides on writing sharper CAR bullets, ATS layout spacing, portfolios, and landing interviews faster.",
      viewGuides: "View all career guides",
      faqTitle: "Frequently Asked Questions",
      preFooterTitleLead: "Ready to build your",
      preFooterTitleAccent: "next resume?",
      preFooterSubcopy:
        "Create an ATS-ready resume from scratch or score your existing CV with our free 16-point checker.",
    },
  },
  fr: {
    nav: {
      templates: "Modèles",
      examples: "Exemples",
      resumeChecker: "Vérificateur CV",
      interviewPrep: "Entretiens",
      resumeHelp: "Guides CV",
      jobs: "Emplois",
      pricing: "Tarifs",
      signIn: "Connexion",
      createResume: "Créer mon CV",
      openEditor: "Ouvrir l'éditeur",
      signOut: "Déconnexion",
      coverLetterStudio: "Lettre de motivation",
      contact: "Contact",
    },
    resumeSections: {
      summary: "Profil professionnel",
      experience: "Expérience professionnelle",
      projects: "Projets",
      achievements: "Réalisations clés",
      skills: "Compétences",
      education: "Formation",
      certifications: "Certifications",
      languages: "Langues",
    },
    home: {
      heroTitleLead: "Ce créateur de CV IA vous fait",
      heroTitleAccent: "remarquer plus vite",
      heroSubcopy:
        "Créez un CV soigné prêt pour les recruteurs en quelques minutes, vérifiez-le gratuitement sur 16 critères ATS et adaptez vos compétences à chaque offre sans rien inventer.",
      ctaCreate: "Créer mon CV",
      ctaUpload: "Importer mon CV",
      factLayouts: "10 modèles compatibles ATS",
      factChecker: "Vérificateur 16 points gratuit",
      walkthroughLabel: "Voir l'aperçu (30 s)",
      walkthroughSteps: "· 4 étapes",
      highlightLayouts: "10 modèles ATS",
      highlightChecker: "Vérificateur 16 points",
      highlightJobs: "Emplois Rwanda & Monde",
      highlightPayments: "Paiement MoMo & Carte",
      stepsTitleLead: "Trois étapes vers",
      stepsTitleAccent: "l'embauche",
      stepsSubcopy:
        "Passez d'une page blanche ou d'un brouillon à un CV testé ATS et adapté à chaque poste en quelques minutes.",
      step1Title: "1. Choisissez un modèle ou importez votre CV",
      step1Desc:
        "Commencez avec nos 10 mises en page propres ou importez votre PDF, DOCX ou TXT existant automatiquement.",
      step2Title: "2. Adaptez votre CV à l'offre d'emploi",
      step2Desc:
        "Collez l'annonce ciblée pour voir votre score avant → après, ajouter vos compétences manquantes en un clic et suivre votre score en direct.",
      step3Title: "3. Téléchargez et postulez partout",
      step3Desc:
        "Exportez un PDF A4 ou US Letter net, un fichier DOCX compatible Word ou un TXT et postulez au Rwanda et à l'international.",
      templatesTitleLead: "Choisissez un modèle",
      templatesTitleAccent: "approuvé par les recruteurs",
      templatesSubcopy:
        "Prévisualisez chaque mise en page en direct, testez les couleurs ici et éditez librement. Pure Minimal ATS est 100 % gratuit ; 9 modèles supplémentaires se débloquent avec Bosco Plus.",
      useTemplate: "Utiliser ce modèle",
      reviewTitleLead: "Obtenez un audit IA de votre CV",
      reviewTitleAccent: "avec des conseils concrets",
      reviewSubcopy:
        "Importez votre CV actuel pour obtenir un score ATS instantané (0–100 %) sur 16 critères, avec des actions +X % claires et zéro statistique inventée.",
      scoreResume: "Évaluer mon CV",
      showcaseTitleLead: "Explorez des modèles prêts",
      showcaseTitleAccent: "pour chaque métier",
      showcaseSubcopy:
        "Changez de métier ci-dessus pour voir comment une hiérarchie claire et un espacement compatible ATS s'adaptent à chaque profil.",
      openFullBuilder: "Ouvrir l'éditeur complet",
      tailorTitleLead: "Adaptez votre CV à chaque offre",
      tailorTitleAccent: "avec l'IA",
      tailorSubcopy:
        "Comparez votre CV à n'importe quelle offre, repérez vos compétences réelles manquantes et augmentez votre compatibilité en quelques secondes.",
      tailorCta: "Adapter mon CV",
      jobsTitleLead: "Emplois Rwanda & Monde",
      jobsTitleAccent: "— offres en direct",
      jobsSubcopy:
        "Découvrez les offres récentes à Kigali, en ONG et en télétravail mondial, puis adaptez votre CV en un clic.",
      browseJobs: "Voir toutes les offres",
      trackerTitleLead: "Suivez chaque candidature",
      trackerTitleAccent: "sur un seul tableau",
      trackerSubcopy:
        "Enregistrez des offres depuis notre flux ou des sites externes, ajoutez vos notes d'entretien et suivez chaque étape de Sauvegardé à Offre — sans compte requis.",
      openTracker: "Ouvrir mon suivi",
      adviceTitleLead: "Besoin de",
      adviceTitleAccent: "conseils d'experts ?",
      adviceSubcopy:
        "Des guides pratiques sur la méthode CAR, l'espacement ATS, les portfolios et les candidatures efficaces.",
      viewGuides: "Voir tous les guides",
      faqTitle: "Questions fréquentes",
      preFooterTitleLead: "Prêt à créer votre",
      preFooterTitleAccent: "prochain CV ?",
      preFooterSubcopy:
        "Créez un CV prêt pour les systèmes ATS ou évaluez gratuitement votre CV actuel avec notre vérificateur 16 points.",
    },
  },
};

export function subscribeLocale(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_STORAGE_KEY || e.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LANG_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANG_EVENT, callback);
  };
}

export function getLocaleSnapshot(): AppLocale {
  if (typeof window === "undefined") return "en";
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
}

export function getServerLocaleSnapshot(): AppLocale {
  return "en";
}

export function setLocalePreference(nextLocale: AppLocale): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, nextLocale);
  } catch {
    // Ignore storage errors
  }
  document.documentElement.lang = nextLocale;
  window.dispatchEvent(new Event(LANG_EVENT));
}

/**
 * Updates resume section headings when switching between English & French,
 * while preserving any custom heading the user manually renamed.
 */
export function syncSectionLabelsForLocale(
  currentLabels: Record<string, string>,
  nextLocale: AppLocale
): Record<string, string> {
  const enDefaults = TRANSLATIONS.en.resumeSections;
  const frDefaults = TRANSLATIONS.fr.resumeSections;
  const targetDefaults = TRANSLATIONS[nextLocale].resumeSections;

  const updated: Record<string, string> = { ...currentLabels };
  (Object.keys(targetDefaults) as (keyof typeof targetDefaults)[]).forEach((key) => {
    const curr = (currentLabels[key] || "").trim();
    if (
      !curr ||
      curr.toLowerCase() === enDefaults[key].toLowerCase() ||
      curr.toLowerCase() === frDefaults[key].toLowerCase()
    ) {
      updated[key] = targetDefaults[key];
    }
  });
  return updated;
}
