import Image from 'next/image';
import { site } from '../../data/site';

type Logo = {
  name: string;
  file: string;
  available: boolean;
};

export default function LogoGrid({ logos }: { logos: Logo[] }) {
  return (
    <ul className="logo-grid" aria-label={site.accessibility.institutionList}>
      {logos.map((logo, index) => (
        <li className={`logo-mark logo-mark-${index + 1}`} key={logo.name}>
          {logo.available ? (
            <Image src={logo.file} alt={logo.name} width={280} height={120} />
          ) : (
            <span>{logo.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
