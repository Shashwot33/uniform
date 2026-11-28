type Props = {
  label: string;
  className?: string;
};

export default function Placeholder({ label, className = '' }: Props) {
  return (
    <div
      className={`image-placeholder ${className}`}
      role="img"
      aria-label={label}
    />
  );
}
