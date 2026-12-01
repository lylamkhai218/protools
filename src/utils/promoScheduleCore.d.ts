export interface PromoCampaignMeta {
  id: string;
  label: string;
  imageFile: string;
  alt: string;
  priority: number;
}

export interface PromoResolution extends PromoCampaignMeta {
  imageSrc: string;
  dateKey: string;
  campaignYear: number;
  cookieKey: string;
  dismissDays: number;
  isForcedPreview: boolean;
}

export interface ResolvePromoOptions {
  date?: Date;
  search?: string;
  assetPrefix?: string;
  assetVersion?: string;
}

export const PROMO_CAMPAIGNS: Record<string, PromoCampaignMeta>;

export function lunarToSolarDate(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  tz?: number
): { day: number; month: number; year: number };

export function getVietnamDateParts(inputDate?: Date): {
  year: number;
  month: number;
  day: number;
};

export function resolvePromoCampaign(options?: ResolvePromoOptions): PromoResolution;

export function listYearSchedule(
  year: number,
  options?: Pick<ResolvePromoOptions, 'assetPrefix' | 'assetVersion'>
): PromoResolution[];
