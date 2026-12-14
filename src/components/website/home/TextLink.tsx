import Image from "next/image";
import Link from "next/link";

interface TextLinkProps {
  href?: string;
  external?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

/** Gold underlined "Label ↗" link used across the home sections. */
export default function TextLink({ href, external = false, onClick, children }: TextLinkProps) {
  const className =
    "inline-flex w-fit cursor-pointer items-center justify-center gap-1 border-b border-pb-bronze pb-0.5 text-lg font-medium leading-[1.2] text-pb-bronze transition hover:opacity-80";

  const inner = (
    <>
      <span>{children}</span>
      <Image src="/icons/website/home/arrow-up-right-gold.svg" alt="" width={20} height={20} />
    </>
  );

  if (onClick || !href) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {inner}
      </button>
    );
  }

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}
