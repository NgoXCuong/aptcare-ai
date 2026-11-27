'use client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
export const relationshipLabels: Record<string, string> = { OWNER: 'Chủ sở hữu', TENANT: 'Người thuê', OCCUPANT: 'Thành viên cư trú' };
export function ResidenceFields({ disabled = false, compact = false }: { disabled?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <div className="auth-residence-grid">
        <div className="form-field">
          <Label htmlFor="buildingCode">Mã tòa</Label>
          <Input id="buildingCode" name="buildingCode" placeholder="VD: A" required maxLength={20} disabled={disabled} />
        </div>
        <div className="form-field">
          <Label htmlFor="apartmentCode">Mã căn hộ</Label>
          <Input id="apartmentCode" name="apartmentCode" placeholder="VD: A-1201" required maxLength={20} disabled={disabled} />
        </div>
        <div className="form-field">
          <Label htmlFor="relationship">Quan hệ cư trú</Label>
          <Select name="relationship" defaultValue="TENANT" disabled={disabled}>
            <SelectTrigger id="relationship" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(relationshipLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
    );
  }
  return <><div className="auth-field-grid"><div className="form-field"><Label htmlFor="buildingCode">Mã tòa nhà</Label><Input id="buildingCode" name="buildingCode" placeholder="Ví dụ: A" required maxLength={20} disabled={disabled} /></div><div className="form-field"><Label htmlFor="apartmentCode">Mã căn hộ</Label><Input id="apartmentCode" name="apartmentCode" placeholder="Ví dụ: A-1201" required maxLength={20} disabled={disabled} /></div></div><div className="form-field"><Label htmlFor="relationship">Quan hệ cư trú</Label><Select name="relationship" defaultValue="TENANT" disabled={disabled}><SelectTrigger id="relationship" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(relationshipLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div></>;
}
