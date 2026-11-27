"use client";
import type { ComponentProps } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectFieldProps {
  label: string;
  options: [string, string][];
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

// Dùng chung Select có nhãn truy cập cho vị trí, bộ lọc và phân loại phiếu.
export function IncidentSelectField(props: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label>{props.label}</Label>
      <Select
        name={props.name}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={props.onChange}
        disabled={props.disabled}
      >
        <SelectTrigger aria-label={props.label} className="w-full">
          <SelectValue placeholder={props.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {props.options.map(([key, label]) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
  multiline?: boolean;
}

// Dùng chung trường văn bản có label, giữ giới hạn nhập tương ứng DTO.
export function IncidentTextField({ label, multiline, ...props }: TextFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.id}>{label}</Label>
      {multiline ? (
        <Textarea
          id={props.id}
          name={props.name}
          minLength={props.minLength}
          maxLength={props.maxLength}
          required={props.required}
          disabled={props.disabled}
          placeholder={props.placeholder}
        />
      ) : (
        <Input {...props} />
      )}
    </div>
  );
}
