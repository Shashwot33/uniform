import { describe, expect, it } from 'vitest';
import { catalog } from '../../data/catalog';
import { suppliedPieces } from '../../data/supplied-pieces';
import { calculateEstimate, getCatalogItems, type EstimateSelection } from './pricing';

const selection: EstimateSelection = {
  category: 'school',
  gender: 'men',
  items: ['blazer', 'shirt', 'trousers'],
  students: 20,
  fabric: 'Standard',
  logo: false,
  rush: false,
};

describe('calculateEstimate', () => {
  it('calculates the selected garments and leaves orders below 25 sets undiscounted', () => {
    const result = calculateEstimate(selection);

    expect(result.garmentSubtotal).toBe(107000);
    expect(result.discountPercent).toBe(0);
    expect(result.total).toBe(107000);
  });

  describe('catalog-backed pricing', () => {
    const expectedPrices = {
      school: {
        men: { blazer: 2850, shirt: 1150, trousers: 1350, 'navy-trousers': 1550, tie: 450, sweater: 1650, shoes: 2200 },
        women: { blazer: 2850, shirt: 1150, skirt: 1300, tie: 450, sweater: 1650, shoes: 2200, trousers: 1350, 'navy-trousers': 1550 },
      },
      college: {
        men: { jacket: 2400, tshirt: 700, 'track-pants': 1400, sneakers: 1800 },
        women: { jacket: 2400, tshirt: 700, 'track-pants': 1400, sneakers: 1800 },
      },
      hospital: {
        men: { 'lab-coat': 1700, shirt: 850, trousers: 1300, 'scrub-top': 1200, 'scrub-pants': 1450, shoes: 1650 },
        women: { 'lab-coat': 1700, shirt: 850, trousers: 1300, 'scrub-top': 1200, 'scrub-pants': 1450, shoes: 1650 },
      },
    } as const;

    it('uses the single catalog for each category and gender', () => {
      for (const category of ['school', 'college', 'hospital'] as const) {
        for (const gender of ['men', 'women'] as const) {
          const prices = expectedPrices[category][gender];
          expect(getCatalogItems(category, gender))
            .toEqual([
              ...Object.entries(prices).map(([item, price]) => ({ item, price })),
              ...(category === 'school' ? [] : suppliedPieces[category][gender].map(([item,,price]) => ({ item, price }))),
            ]);
        }
      }
    });

    it('calculates bulk piece prices at nine percent off, rounded to the nearest ten', () => {
      expect(catalog.school.genders.men.pieces.find(({ slug }) => slug === 'shirt')?.bulkPrice).toBe(1050);
      expect(catalog.school.genders.women.pieces.find(({ slug }) => slug === 'shirt')?.bulkPrice).toBe(1050);
      expect(catalog.college.genders.men.pieces.find(({ slug }) => slug === 'jacket')?.bulkPrice).toBe(2180);
    });
  });

  it('applies fabric, embroidery, bulk savings, and rush delivery in order', () => {
    const result = calculateEstimate({
      ...selection,
      students: 25,
      fabric: 'Better',
      logo: true,
      rush: true,
    });

    expect(result.garmentSubtotal).toBe(133750);
    expect(result.fabricAdjustment).toBe(20063);
    expect(result.logoCost).toBe(4500);
    expect(result.discountPercent).toBe(3);
    expect(result.bulkDiscount).toBe(4013);
    expect(result.rushCost).toBe(15430);
    expect(result.total).toBe(169730);
    expect(result.savings).toBe(4414);
  });

  it('reports the next tier and caps progress at the best tier', () => {
    const nextTier = calculateEstimate({ ...selection, students: 49 });
    const bestTier = calculateEstimate({ ...selection, students: 500 });

    expect(nextTier.setsToNextTier).toBe(1);
    expect(nextTier.nextTier?.discountPercent).toBe(6);
    expect(bestTier.discountPercent).toBe(15);
    expect(bestTier.nextTier).toBeNull();
    expect(bestTier.tierProgress).toBe(100);
  });
});
