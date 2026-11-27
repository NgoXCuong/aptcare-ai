import Link from "next/link";
import { Building2 } from "lucide-react";
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={light ? "crm-brand crm-brand-light" : "crm-brand"}
      aria-label="AptCare AI — Trang chủ"
    >
      <span className="crm-brand-icon">
        <Building2 size={23} />
      </span>
      <span>
        AptCare <b>AI</b>
        <small>Quản lý vận hành chung cư</small>
      </span>
    </Link>
  );
}
