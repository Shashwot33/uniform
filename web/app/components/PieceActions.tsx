'use client';

import { useRouter } from 'next/navigation';
import type { CategorySlug } from '../../data/categories';
import type { Gender } from '../lib/pricing';

export default function PieceActions({
  category,
  gender,
  item,
  name,
  price,
}: {
  category: CategorySlug;
  gender: Gender;
  item: string;
  name: string;
  price: number;
}) {
  const router = useRouter();
  const estimateHref = `/?category=${category}&gender=${gender}&item=${item}#estimator`;

  const askAboutPiece = () => {
    window.sessionStorage.setItem(
      'estimate',
      `Piece enquiry\nCategory: ${category}\nGender: ${gender}\nPiece: ${name}\nPrice: Rs ${price}`,
    );
    router.push('/contact');
  };

  return (
    <div className="piece-detail-actions">
      <a className="button-line" href={estimateHref}>Add to estimate</a>
      <button className="text-link" type="button" onClick={askAboutPiece}>Ask about this piece</button>
    </div>
  );
}
