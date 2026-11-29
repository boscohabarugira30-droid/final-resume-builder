export type PlanId = "free" | "plus" | "pro";

export interface PlanEntitlements {
  id: PlanId;
  name: string;
  priceRwfMonthly: number;
  priceUsdMonthly: number;
  maxCloudResumes: number;
  dailyAiCredits: number;
  allowAllTemplates: boolean;
  freeTemplateIds: string[];
  allowCoverLetterStudio: boolean;
  allowPortfolioStudio: boolean;
  allowAdvancedAts: boolean;
}

// Only 1 template is free to download; the other 9 require Bosco Plus or Pro
export const FREE_TEMPLATE_IDS = ["minimal-ats"];

export const PLAN_CONFIG: Record<PlanId, PlanEntitlements> = {
  free: {
    id: "free",
    name: "Free",
    priceRwfMonthly: 0,
    priceUsdMonthly: 0,
    maxCloudResumes: 2,
    dailyAiCredits: 3,
    allowAllTemplates: false,
    freeTemplateIds: FREE_TEMPLATE_IDS,
    allowCoverLetterStudio: true,
    allowPortfolioStudio: false,
    allowAdvancedAts: false,
  },
  plus: {
    id: "plus",
    name: "Bosco Plus",
    priceRwfMonthly: 5000,
    priceUsdMonthly: 4,
    maxCloudResumes: 15,
    dailyAiCredits: 25,
    allowAllTemplates: true,
    freeTemplateIds: FREE_TEMPLATE_IDS,
    allowCoverLetterStudio: true,
    allowPortfolioStudio: false,
    allowAdvancedAts: true,
  },
  pro: {
    id: "pro",
    name: "Bosco Pro",
    priceRwfMonthly: 12000,
    priceUsdMonthly: 9,
    maxCloudResumes: 50,
    dailyAiCredits: 100,
    allowAllTemplates: true,
    freeTemplateIds: FREE_TEMPLATE_IDS,
    allowCoverLetterStudio: true,
    allowPortfolioStudio: true,
    allowAdvancedAts: true,
  },
};

export function getPlanEntitlements(plan?: string | null): PlanEntitlements {
  if (plan === "plus" || plan === "pro") return PLAN_CONFIG[plan];
  return PLAN_CONFIG.free;
}

export function isTemplateUnlocked(templateId: string, plan?: string | null): boolean {
  const ent = getPlanEntitlements(plan);
  if (ent.allowAllTemplates) return true;
  return ent.freeTemplateIds.includes(templateId);
}
