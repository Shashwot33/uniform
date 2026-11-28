import { catalog, type CatalogGender } from '../../data/catalog';
import {
  bulkTiers,
  fabricGrades,
  logoEmbroideryPricePerPiece,
  piecePrices,
  rushDeliveryPercent,
  type FabricGrade,
} from '../../data/pricing';
import type { CategorySlug } from '../../data/categories';

export type Gender = CatalogGender;

export type EstimateSelection = {
  category: CategorySlug;
  gender: Gender;
  items: string[];
  students: number;
  fabric: FabricGrade;
  logo: boolean;
  rush: boolean;
};

export type EstimateResult = {
  students: number;
  selectedItems: string[];
  garmentSubtotal: number;
  fabricAdjustment: number;
  logoCost: number;
  discountPercent: number;
  bulkDiscount: number;
  rushCost: number;
  total: number;
  perStudent: number;
  savings: number;
  piecesPerSet: number;
  units: number;
  nextTier: (typeof bulkTiers)[number] | null;
  setsToNextTier: number;
  tierProgress: number;
};

export function getCatalogItems(category: CategorySlug, gender: Gender) {
  return catalog[category].genders[gender].pieces.map(({ slug: item }) => ({
    item,
    price: piecePrices[category][gender][item],
  }));
}

export function clampStudents(value: number): number {
  if (!Number.isFinite(value)) return 10;
  return Math.min(1000, Math.max(10, Math.round(value)));
}

export function calculateEstimate(selection: EstimateSelection): EstimateResult {
  const students = clampStudents(selection.students);
  const items = getCatalogItems(selection.category, selection.gender).filter(({ item }) =>
    selection.items.includes(item),
  );
  const garmentSubtotal = items.reduce((sum, item) => sum + item.price * students, 0);
  const gradedSubtotal = Math.round(garmentSubtotal * fabricGrades[selection.fabric]);
  const fabricAdjustment = gradedSubtotal - garmentSubtotal;
  const units = items.length * students;
  const logoCost = selection.logo ? units * logoEmbroideryPricePerPiece : 0;
  let tierIndex = -1;
  for (let index = 0; index < bulkTiers.length; index += 1) {
    if (students < bulkTiers[index].minSets) break;
    tierIndex = index;
  }
  const discountPercent = tierIndex >= 0 ? bulkTiers[tierIndex].discountPercent : 0;
  const bulkDiscount = Math.round((garmentSubtotal * discountPercent) / 100);
  const beforeRush = garmentSubtotal + fabricAdjustment + logoCost - bulkDiscount;
  const rushCost = selection.rush
    ? Math.round((beforeRush * rushDeliveryPercent) / 100)
    : 0;
  const total = beforeRush + rushCost;
  const withoutBulk = garmentSubtotal + fabricAdjustment + logoCost;
  const savings =
    withoutBulk +
    (selection.rush ? Math.round((withoutBulk * rushDeliveryPercent) / 100) : 0) -
    total;
  const nextTier = bulkTiers[tierIndex + 1] ?? null;
  const previousTierMinimum = tierIndex >= 0 ? bulkTiers[tierIndex].minSets : 0;
  const setsToNextTier = nextTier ? nextTier.minSets - students : 0;
  const tierProgress = nextTier
    ? ((students - previousTierMinimum) / (nextTier.minSets - previousTierMinimum)) * 100
    : 100;

  return {
    students,
    selectedItems: items.map(({ item }) => item),
    garmentSubtotal,
    fabricAdjustment,
    logoCost,
    discountPercent,
    bulkDiscount,
    rushCost,
    total,
    perStudent: Math.round(total / students),
    savings,
    piecesPerSet: items.length,
    units,
    nextTier,
    setsToNextTier,
    tierProgress: Math.min(100, Math.max(0, tierProgress)),
  };
}

export function formatRupees(amount: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);
}
