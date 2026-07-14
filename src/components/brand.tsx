import Link from "next/link";
import { AudioLines } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="VoxNote home">
      <span className="brand-mark"><AudioLines aria-hidden="true" /></span>
      {!compact && <span>VoxNote</span>}
    </Link>
  );
}
