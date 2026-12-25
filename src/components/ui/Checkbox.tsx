import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck } from '@fortawesome/free-solid-svg-icons'
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import type { ReactNode } from "react";

interface CheckboxProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

// Adapted from https://ui.shadcn.com/docs/components/base/checkbox
export function Checkbox({
  id,
  label,
  checked,
  onChange,
  disabled,
}: CheckboxProps): ReactNode {
  return (
    <div className="form-option">
      <CheckboxPrimitive.Root
        id={id}
        data-slot="checkbox"
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        aria-labelledby={id + "-label"}
      >
        <CheckboxPrimitive.Indicator
          data-slot="checkbox-indicator"
          aria-hidden="true"
        >
          <FontAwesomeIcon icon={faCheck} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <label htmlFor={id} id={id + "-label"}>
        {label}
      </label>
    </div>
  );
}
