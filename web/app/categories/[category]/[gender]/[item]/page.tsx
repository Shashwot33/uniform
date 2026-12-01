import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PieceActions from '../../../../components/PieceActions';
import ProductPurchase from '../../../../components/ProductPurchase';
import CompleteUniform from '../../../../components/CompleteUniform';
import { completeUniform } from '../../../../../data/uniform-sets';
import GarmentArt from '../../../../components/GarmentArt';
import { garmentColor, getProduct } from '../../../../../data/shop';
import Odometer from '../../../../components/Odometer';
import ProductVisual from '../../../../components/ProductVisual';
import PieceArtwork from '../../../../components/PieceArtwork';
import { catalog, categorySlugs, type CatalogCategorySlug, type CatalogGender, type CatalogPiece } from '../../../../../data/catalog';
import { resolvePieceArtwork } from '../../../../lib/catalog-images';
import { formatRupees } from '../../../../lib/pricing';

type Props = {
  params: Promise<{ category: string; gender: string; item: string }>;
};

function isGender(value: string): value is CatalogGender {
  return value === 'men' || value === 'women';
}

function isCategory(value: string): value is CatalogCategorySlug {
  return categorySlugs.some((slug) => slug === value);
}

function getPiece(category: string, gender: string, item: string): CatalogPiece | null {
  if (!isCategory(category) || !isGender(gender)) return null;
  return catalog[category].genders[gender].pieces
    .find((piece) => piece.slug === item) ?? null;
}

export function generateStaticParams() {
  return categorySlugs.flatMap((category) =>
    (['men', 'women'] as const).flatMap((gender) =>
      catalog[category].genders[gender].pieces.map((piece) => ({
        category,
        gender,
        item: piece.slug,
      })),
    ),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, gender, item } = await params;
  if (!isCategory(category)) return { title: 'Uniform piece not found | Uniform makers' };
  const piece = getPiece(category, gender, item);
  if (!piece) return { title: 'Uniform piece not found | Uniform makers' };
  const categoryName = catalog[category].name;
  return {
    title: `${piece.name} | ${categoryName} uniforms`,
    description: piece.description,
  };
}

export default async function CategoryItemPage({ params }: Props) {
  const { category, gender, item } = await params;
  if (!isCategory(category) || !isGender(gender)) notFound();
  const piece = getPiece(category, gender, item);
  if (!piece) notFound();

  const categoryKey = category;
  const product = getProduct([category,gender,item].join('/'))!;
  const categoryName = catalog[category].name;
  const pieces = catalog[category].genders[gender].pieces;
  const relatedPieces = pieces.filter((entry) => entry.slug !== piece.slug);
  const [pieceArtwork, relatedArtworks] = await Promise.all([
    resolvePieceArtwork(category, gender, piece),
    Promise.all(relatedPieces.map(async (entry) => ({
      piece: entry,
      artwork: await resolvePieceArtwork(category, gender, entry),
    }))),
  ]);

  return (
    <div className="piece-detail-page page-wrap">
      <nav className="breadcrumbs piece-detail-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/categories">Categories</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/categories/${category}`}>{categoryName}</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/categories/${category}?g=${gender}`}>{gender === 'men' ? 'Men' : 'Women'}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{piece.name}</span>
      </nav>

      <div className="piece-with-set">
      <article className="piece-detail-grid">
        {pieceArtwork.image ? <ProductVisual
          fallbackImage={pieceArtwork.fallbackImage}
          image={pieceArtwork.image}
          name={piece.name}
        /> : <div className="shop-product-image shop-detail-art"><GarmentArt kind={product.garment} color={garmentColor(product)} label={piece.name} /></div>}
        <div className="piece-detail-copy">
          <p className="eyebrow">{categoryName} / {gender}</p>
          <h1 className="display-heading">{piece.name}</h1>
          <div className="piece-detail-price">
            <span className="visually-hidden">Rs {formatRupees(piece.price)}</span>
            <span className="piece-detail-price-visual">
              <span>Rs </span><Odometer value={piece.price} />
            </span>
          </div>
          <p className="piece-detail-bulk-price">
            Rs {formatRupees(piece.bulkPrice)} per piece at 100 or more pieces
          </p>
          <p className="piece-detail-description">{piece.description}</p>

          <dl className="piece-cloth-details">
            <div><dt>Fabric</dt><dd>{piece.cloth.fabric}</dd></div>
            <div><dt>Weight</dt><dd>{piece.cloth.weight}</dd></div>
            <div><dt>Fit</dt><dd>{piece.cloth.fit}</dd></div>
            <div><dt>Colours</dt><dd>{piece.cloth.colours}</dd></div>
            <div><dt>Sizes</dt><dd>{piece.cloth.sizes}</dd></div>
            <div><dt>Care</dt><dd>{piece.cloth.care}</dd></div>
          </dl>

          <p>Availability · Made to order</p>
          <ProductPurchase id={product.id} />
          <PieceActions
            category={categoryKey}
            gender={gender}
            item={piece.slug}
            name={piece.name}
            price={piece.price}
          />
        </div>
      </article>
      <CompleteUniform key={product.id} pieces={completeUniform(product)} />
      </div>

      {relatedPieces.length > 0 && (
        <section className="other-pieces-section" aria-labelledby="other-pieces-heading">
          <div className="other-pieces-heading-row">
            <h2 className="section-heading" id="other-pieces-heading">Other pieces in this set</h2>
            <Link className="text-link" href={`/categories/${category}?g=${gender}`}>Back to the set</Link>
          </div>
          <div className="other-pieces-list">
            {relatedArtworks.map(({ piece: other, artwork }) => (
              <Link
                className="other-piece"
                href={`/categories/${category}/${gender}/${other.slug}`}
                key={other.slug}
              >
                <PieceArtwork
                  fallbackImage={artwork.fallbackImage}
                  image={artwork.image}
                  name={other.name}
                  sizes="(max-width: 700px) 42vw, 18vw"
                />
                <span className="other-piece-copy">
                  <span>{other.name}</span>
                  <span>Rs {formatRupees(other.price)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
