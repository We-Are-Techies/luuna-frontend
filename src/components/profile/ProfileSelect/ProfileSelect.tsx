import React, {
  type SelectHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronDown } from "lucide-react";

export interface Option {
  value: string | number;
  label: string;
}

export interface ProfileSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Option[];
  error?: string;
  placeholder?: string;
}

interface CustomSelectProps {
  selectId: string;
  name?: string;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  placeholder?: string;
  options: Option[];
  className: string;
  error?: string;
  disabled?: boolean;
  onChange?: React.ChangeEventHandler<HTMLSelectElement>;
  ariaLabel: string;
}

const CustomSelect = React.forwardRef<HTMLSelectElement, CustomSelectProps>(
  (
    {
      selectId,
      name,
      value,
      defaultValue,
      placeholder,
      options,
      className,
      error,
      disabled,
      onChange,
      ariaLabel,
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const controlledValue = value !== undefined ? String(value) : undefined;
    const initialValue = defaultValue !== undefined ? String(defaultValue) : "";
    const [internalValue, setInternalValue] = useState(initialValue);
    const selectedValue = controlledValue ?? internalValue;
    const selectedOption = options.find(
      (option) => String(option.value) === selectedValue,
    );

    useEffect(() => {
      if (!isOpen) return;

      const closeMenu = (event: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };
      const closeWithEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") setIsOpen(false);
      };

      document.addEventListener("mousedown", closeMenu);
      document.addEventListener("keydown", closeWithEscape);
      return () => {
        document.removeEventListener("mousedown", closeMenu);
        document.removeEventListener("keydown", closeWithEscape);
      };
    }, [isOpen]);

    const selectOption = (optionValue: string) => {
      if (controlledValue === undefined) setInternalValue(optionValue);

      if (onChange && name) {
        const target = {
          name,
          value: optionValue,
        } as HTMLSelectElement;
        onChange({
          target,
          currentTarget: target,
        } as React.ChangeEvent<HTMLSelectElement>);
      }
      setIsOpen(false);
    };

    return (
      <div ref={containerRef} className="relative min-w-0 w-full">
        <select
          ref={ref}
          id={selectId}
          name={name}
          value={selectedValue}
          onChange={onChange}
          disabled={disabled}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          id={`${selectId}-button`}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={ariaLabel}
          onClick={() => setIsOpen((open) => !open)}
          className={`flex w-full min-w-0 items-center justify-between rounded-xl border border-gray-200 bg-[#fdfcff] px-4 py-2.5 text-left text-sm text-gray-800 outline-none transition-colors focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] disabled:cursor-not-allowed disabled:opacity-60 ${error ? "border-red-500" : ""} ${className}`}
        >
          <span className={selectedOption ? "text-gray-800" : "text-gray-400"}>
            {selectedOption?.label ?? placeholder ?? "Select"}
          </span>
          <ChevronDown
            size={16}
            className={`shrink-0 text-gray-400 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            role="listbox"
            aria-label={ariaLabel}
            className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-52 w-full min-w-0 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
          >
            {placeholder && (
              <button
                type="button"
                role="option"
                aria-selected={!selectedValue}
                onClick={() => selectOption("")}
                className="block h-9 w-full rounded-lg px-3 text-left text-xs text-gray-400 hover:bg-gray-50"
              >
                {placeholder}
              </button>
            )}
            {options.map((option) => {
              const isSelected = selectedValue === String(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectOption(String(option.value))}
                  className={`block h-9 w-full rounded-lg px-3 text-left text-xs transition-colors ${
                    isSelected
                      ? "bg-purple-50 font-semibold text-[#6B21A8]"
                      : "text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);

CustomSelect.displayName = "CustomSelect";

export const ProfileSelect = React.forwardRef<
  HTMLSelectElement,
  ProfileSelectProps
>(
  (
    {
      label,
      options,
      error,
      className = "",
      id,
      placeholder,
      value,
      defaultValue,
      ...props
    },
    ref,
  ) => {
    const selectId =
      id || `profile-select-${label.replace(/\s+/g, "-").toLowerCase()}`;

    return (
      <div className="flex min-w-0 flex-col mb-4 w-full">
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1"
        >
          {label}
        </label>
        <CustomSelect
          selectId={selectId}
          ref={ref}
          name={props.name}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          options={options}
          className={className}
          error={error}
          disabled={props.disabled}
          onChange={props.onChange}
          ariaLabel={label}
        />
        {error && (
          <span className="text-xs text-red-500 mt-1.5 ml-1 block">
            {error}
          </span>
        )}
      </div>
    );
  },
);

ProfileSelect.displayName = "ProfileSelect";
