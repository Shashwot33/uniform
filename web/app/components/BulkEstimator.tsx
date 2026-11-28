'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { bulkTiers, fabricGrades, logoEmbroideryPricePerPiece, rushDeliveryPercent } from '../../data/pricing';
import { categories, type CategorySlug } from '../../data/categories';
import { calculateEstimate, clampStudents, formatRupees, getCatalogItems, type EstimateSelection, type Gender } from '../lib/pricing';
import { getWhatsAppHref } from '../lib/site-links';
import Odometer from './Odometer';

const fabricOptions: readonly (keyof typeof fabricGrades)[] = ['Standard', 'Better', 'Best'];

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  return (
    <span className="estimate-animated-number">
      <span className="visually-hidden">{value}{suffix}</span>
      <Odometer value={value} />
      {suffix}
    </span>
  );
}

function EstimateAmount({ amount, negative = false }: { amount: number; negative?: boolean }) {
  return (
    <span className={`estimate-amount${negative && amount > 0 ? ' estimate-amount-negative' : ''}`}>
      {negative && amount > 0 ? '−Rs ' : 'Rs '}
      <Odometer value={amount} />
    </span>
  );
}

function readableItem(item: string): string {
  return item.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
}

function ProgressTicks() {
  return (
    <>
      <div className="estimator-range-ticks" aria-hidden="true">
        {bulkTiers.map((tier) => (
          <span
            key={tier.minSets}
            style={{ left: `${((tier.minSets - 10) / 990) * 100}%` }}
          />
        ))}
      </div>
      <div className="estimator-tier-legend" aria-hidden="true">
        {bulkTiers.map((tier) => <span key={tier.minSets}>{tier.minSets}+</span>)}
      </div>
    </>
  );
}

export default function BulkEstimator() {
  const router = useRouter();
  const [category, setCategory] = useState<CategorySlug>('school');
  const [gender, setGender] = useState<Gender>('men');
  const [items, setItems] = useState(() => getCatalogItems('school', 'men').map(({ item }) => item));
  const [studentInput, setStudentInput] = useState('100');
  const [fabric, setFabric] = useState<keyof typeof fabricGrades>('Standard');
  const [logo, setLogo] = useState(false);
  const [rush, setRush] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [stampVisible, setStampVisible] = useState(false);
  const stampHasAppeared = useRef(false);

  const students = clampStudents(Number(studentInput));
  const selection: EstimateSelection = { category, gender, items, students, fabric, logo, rush };
  const result = calculateEstimate(selection);
  const availableItems = getCatalogItems(category, gender);
  const itemNames = result.selectedItems.map(readableItem);
  const categoryName = categories.find((entry) => entry.slug === category)?.name ?? category;
  const summary = [
    'Uniform estimate',
    `Category: ${categoryName} / ${gender === 'men' ? 'Men' : 'Women'}`,
    `Pieces: ${itemNames.length ? itemNames.join(', ') : 'None selected'}`,
    `Students: ${result.students}`,
    `Fabric grade: ${fabric}`,
    `Logo embroidery: ${logo ? 'On' : 'Off'}`,
    `Rush delivery: ${rush ? 'On' : 'Off'}`,
    `Garments: Rs ${formatRupees(result.garmentSubtotal)}`,
    `Fabric grade adjustment: Rs ${formatRupees(result.fabricAdjustment)}`,
    `Logo work: Rs ${formatRupees(result.logoCost)}`,
    `Bulk discount: Rs ${formatRupees(result.bulkDiscount)}`,
    `Rush delivery: Rs ${formatRupees(result.rushCost)}`,
    `Estimated total: Rs ${formatRupees(result.total)}`,
    `Per student: Rs ${formatRupees(result.perStudent)}`,
    `Savings: Rs ${formatRupees(result.savings)}`,
  ].join('\n');
  const whatsAppHref = getWhatsAppHref(summary) ?? `https://wa.me/?text=${encodeURIComponent(summary)}`;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = categories.find(({ slug }) => slug === params.get('category'))?.slug;
    const requestedGender = params.get('gender') === 'women' ? 'women' : 'men';
    const nextCategory = requestedCategory ?? 'school';
    const availableItems = getCatalogItems(nextCategory, requestedGender);
    const requestedItem = params.get('item');

    if (!requestedCategory && !params.has('gender') && !requestedItem) return;
    setCategory(nextCategory);
    setGender(requestedGender);
    setItems(
      requestedItem && availableItems.some(({ item }) => item === requestedItem)
        ? [requestedItem]
        : availableItems.map(({ item }) => item),
    );
  }, []);

  useEffect(() => {
    if (!revealed || result.discountPercent === 0 || stampHasAppeared.current) return;
    stampHasAppeared.current = true;
    setStampVisible(true);
  }, [revealed, result.discountPercent]);

  const updateCategory = (nextCategory: CategorySlug) => {
    setCategory(nextCategory);
    setItems(getCatalogItems(nextCategory, gender).map(({ item }) => item));
  };

  const updateGender = (nextGender: Gender) => {
    setGender(nextGender);
    setItems(getCatalogItems(category, nextGender).map(({ item }) => item));
  };

  const toggleItem = (item: string) => {
    setItems((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item],
    );
  };

  const sendEstimate = () => {
    window.sessionStorage.setItem('estimate', summary);
    router.push('/contact');
  };

  return (
    <div className="bulk-estimator">
      <div className="estimator-controls">
        <fieldset className="estimator-fieldset">
          <legend>Category</legend>
          <div className="estimator-segmented">
            {categories.map((entry) => (
              <label className="estimator-segment" key={entry.slug}>
                <input
                  type="radio"
                  name="estimate-category"
                  value={entry.slug}
                  checked={category === entry.slug}
                  onChange={() => updateCategory(entry.slug)}
                />
                <span>{entry.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="estimator-fieldset">
          <legend>Gender</legend>
          <div className="estimator-segmented">
            {(['men', 'women'] as const).map((value) => (
              <label className="estimator-segment" key={value}>
                <input
                  type="radio"
                  name="estimate-gender"
                  value={value}
                  checked={gender === value}
                  onChange={() => updateGender(value)}
                />
                <span>{value === 'men' ? 'Men' : 'Women'}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="estimator-fieldset">
          <legend>Items</legend>
          <div className="estimator-items">
            {availableItems.map(({ item }) => (
              <label className="estimator-chip" key={item}>
                <input
                  type="checkbox"
                  checked={items.includes(item)}
                  onChange={() => toggleItem(item)}
                />
                <span>{readableItem(item)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="estimator-fieldset estimator-students">
          <label htmlFor="estimator-students">Number of students</label>
          <div className="estimator-number-row">
            <input
              id="estimator-students"
              type="number"
              min="10"
              max="1000"
              step="1"
              value={studentInput}
              onChange={(event) => setStudentInput(event.currentTarget.value)}
              onBlur={() => setStudentInput(String(students))}
            />
            <span>students</span>
          </div>
          <div className="estimator-slider-wrap">
            <input
              type="range"
              min="10"
              max="1000"
              step="1"
              value={students}
              aria-label="Number of students"
              aria-valuetext={`${students} students`}
              onChange={(event) => setStudentInput(event.currentTarget.value)}
            />
            <ProgressTicks />
          </div>
        </div>

        <fieldset className="estimator-fieldset">
          <legend>Fabric grade</legend>
          <div className="estimator-segmented">
            {fabricOptions.map((option) => (
              <label className="estimator-segment" key={option}>
                <input
                  type="radio"
                  name="estimate-fabric"
                  value={option}
                  checked={fabric === option}
                  onChange={() => setFabric(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="estimator-switches">
          <label className="estimator-switch">
            <input type="checkbox" checked={logo} onChange={(event) => setLogo(event.currentTarget.checked)} />
            <span className="estimator-switch-track" aria-hidden="true" />
            <span>Logo embroidery <small>Rs {logoEmbroideryPricePerPiece} per piece</small></span>
          </label>
          <label className="estimator-switch">
            <input type="checkbox" checked={rush} onChange={(event) => setRush(event.currentTarget.checked)} />
            <span className="estimator-switch-track" aria-hidden="true" />
            <span>Rush delivery <small>+{rushDeliveryPercent}%</small></span>
          </label>
        </div>
      </div>

      <section
        className={`estimate-result${revealed ? ' estimate-result-revealed' : ''}`}
        aria-label="Bulk order estimate"
        aria-live="polite"
      >
        {revealed ? (
          <>
            <span className="estimate-reveal-sweep" aria-hidden="true" />
            <div className="estimate-result-content">
              <p className="eyebrow">Estimated total</p>
              <div className="estimate-total-line">
                <span className="estimate-currency">Rs</span>
                <span className="estimate-total">
                  <span className="visually-hidden">Rs {formatRupees(result.total)}</span>
                  <Odometer value={result.total} />
                </span>
              </div>
              {stampVisible && result.discountPercent > 0 && (
                <div className="estimate-discount-stamp" aria-label={`${result.discountPercent}% bulk saving`}>
                  <span>{result.discountPercent}%</span>
                  <small>bulk saving</small>
                </div>
              )}
              <dl className="estimate-line-items">
                <div className="estimate-line" style={{ '--line-index': 0 } as CSSProperties}>
                  <dt>Pieces{itemNames.length ? ` · ${itemNames.join(', ')}` : ''}</dt>
                  <dd><EstimateAmount amount={result.garmentSubtotal} /></dd>
                </div>
                <div className="estimate-line" style={{ '--line-index': 1 } as CSSProperties}>
                  <dt>{fabric} fabric</dt>
                  <dd><EstimateAmount amount={result.fabricAdjustment} /></dd>
                </div>
                <div className="estimate-line" style={{ '--line-index': 2 } as CSSProperties}>
                  <dt>Logo work{logo ? ` · ${result.units} pieces` : ' · off'}</dt>
                  <dd><EstimateAmount amount={result.logoCost} /></dd>
                </div>
                <div className="estimate-line" style={{ '--line-index': 3 } as CSSProperties}>
                  <dt>Rush delivery{rush ? ` · ${rushDeliveryPercent}%` : ' · off'}</dt>
                  <dd><EstimateAmount amount={result.rushCost} /></dd>
                </div>
                <div className="estimate-line" style={{ '--line-index': 4 } as CSSProperties}>
                  <dt>Bulk discount{result.discountPercent > 0 ? ` · ${result.discountPercent}%` : ''}</dt>
                  <dd><EstimateAmount amount={result.bulkDiscount} negative /></dd>
                </div>
              </dl>
              <div className="estimate-per-student">
                <span>Per student</span>
                <strong>Rs {formatRupees(result.perStudent)}</strong>
              </div>
              <p className="estimate-savings">
                You save Rs {formatRupees(result.savings)} compared with no bulk price.
              </p>
              <div className="estimate-tier">
                <div className="estimate-tier-label">
                  <span>Bulk tier progress</span>
                  <span>{result.discountPercent}% off</span>
                </div>
                <div
                  className="estimate-tier-bar"
                  role="progressbar"
                  aria-label="Progress to the next bulk tier"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(result.tierProgress)}
                >
                  <span style={{ width: `${result.tierProgress}%` }} />
                </div>
                <p>
                  {result.nextTier
                    ? <>Order <strong><AnimatedNumber value={result.setsToNextTier} /></strong> more sets to save <strong><AnimatedNumber value={result.nextTier.discountPercent} suffix="%" /></strong>.</>
                    : 'You are at the best tier.'}
                </p>
              </div>
              <p className="estimate-disclaimer">
                This is an estimate. We confirm the final price after the sample.
              </p>
              <div className="estimate-actions">
                <button className="button-line" type="button" onClick={sendEstimate}>Send this estimate to us</button>
                <a className="text-link" href={whatsAppHref} target="_blank" rel="noreferrer">Share on WhatsApp</a>
              </div>
            </div>
          </>
        ) : (
          <div className="estimate-empty">
            <span className="estimate-empty-mark" aria-hidden="true">＋</span>
            <p>Your estimate appears here</p>
            <button className="button-line" type="button" onClick={() => setRevealed(true)}>Reveal estimate</button>
          </div>
        )}
      </section>
    </div>
  );
}
