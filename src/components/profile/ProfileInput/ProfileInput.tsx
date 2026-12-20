import React, {
  type InputHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface ProfileInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
}

export const ProfileInput = React.forwardRef<
  HTMLInputElement,
  ProfileInputProps
>(
  (
    {
      label,
      icon,
      error,
      className = "",
      id,
      type,
      value,
      name,
      onChange,
      disabled,
      readOnly,
      min,
      max,
      ...props
    },
    ref,
  ) => {
    const inputId =
      id || `profile-input-${label.replace(/\s+/g, "-").toLowerCase()}`;
    const [isDateOpen, setIsDateOpen] = useState(false);
    const dateContainerRef = useRef<HTMLDivElement>(null);
    const stringValue = typeof value === "string" ? value : "";

    const parseDate = (dateValue: string) => {
      if (!dateValue) return null;
      const [year, month, day] = dateValue.split("-").map(Number);
      if (!year || !month || !day) return null;
      return new Date(year, month - 1, day);
    };

    const toDateValue = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate(),
      ).padStart(2, "0")}`;

    const selectedDate = parseDate(stringValue);
    const [viewDate, setViewDate] = useState(() => selectedDate ?? new Date());

    useEffect(() => {
      if (selectedDate) setViewDate(selectedDate);
    }, [stringValue]);

    useEffect(() => {
      if (!isDateOpen) return;

      const handleOutsideClick = (event: MouseEvent) => {
        if (
          dateContainerRef.current &&
          !dateContainerRef.current.contains(event.target as Node)
        ) {
          setIsDateOpen(false);
        }
      };
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") setIsDateOpen(false);
      };

      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleOutsideClick);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [isDateOpen]);

    const emitDateChange = (dateValue: string) => {
      if (!onChange || !name) return;
      const target = {
        name,
        value: dateValue,
      } as HTMLInputElement;
      onChange({
        target,
        currentTarget: target,
      } as React.ChangeEvent<HTMLInputElement>);
    };

    const displayDate = selectedDate
      ? `${String(selectedDate.getDate()).padStart(2, "0")}-${String(
          selectedDate.getMonth() + 1,
        ).padStart(2, "0")}-${selectedDate.getFullYear()}`
      : "";

    const monthStart = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const leadingDays = (monthStart.getDay() + 6) % 7;
    const calendarDays = Array.from({ length: 42 }, (_, index) => {
      const dayOffset = index - leadingDays + 1;
      return new Date(viewDate.getFullYear(), viewDate.getMonth(), dayOffset);
    });

    return (
      <div className="flex min-w-0 flex-col mb-4 w-full">
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1"
        >
          {label}
        </label>
        <div
          ref={type === "date" ? dateContainerRef : undefined}
          className="relative flex min-w-0 items-center w-full"
        >
          {icon && (
            <div className="absolute left-3.5 text-gray-400 pointer-events-none flex items-center justify-center">
              {React.isValidElement(icon)
                ? React.cloneElement(
                    icon as React.ReactElement<{ size?: number }>,
                    { size: 16 },
                  )
                : icon}
            </div>
          )}
          {type === "date" ? (
            <>
              <input
                id={inputId}
                ref={ref}
                type="text"
                name={name}
                value={displayDate}
                readOnly
                disabled={disabled}
                placeholder="dd-mm-yyyy"
                onClick={() => !disabled && !readOnly && setIsDateOpen(true)}
                className={`w-full min-w-0 max-w-full box-border bg-[#fdfcff] border border-gray-200 text-sm rounded-xl py-2.5 cursor-pointer text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors ${icon ? "pl-10 pr-4" : "px-4"} ${error ? "border-red-500" : ""} ${className}`}
              />

              {isDateOpen && (
                <div
                  role="dialog"
                  aria-label={`Choose ${label}`}
                  className="absolute left-0 top-[calc(100%+8px)] z-[60] w-[280px] max-w-[calc(100vw-32px)] rounded-xl border border-gray-200 bg-white p-3 text-gray-900 shadow-2xl"
                >
                  <div className="mb-2 flex h-8 items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setViewDate(
                          new Date(
                            viewDate.getFullYear(),
                            viewDate.getMonth() - 1,
                            1,
                          ),
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100"
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-sm font-bold">
                      {viewDate.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setViewDate(
                          new Date(
                            viewDate.getFullYear(),
                            viewDate.getMonth() + 1,
                            1,
                          ),
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100"
                      aria-label="Next month"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 text-center">
                    {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                      <span
                        key={day}
                        className="h-7 text-[11px] font-semibold leading-7 text-gray-500"
                      >
                        {day}
                      </span>
                    ))}
                    {calendarDays.map((date) => {
                      const dateValue = toDateValue(date);
                      const isOutsideMonth =
                        date.getMonth() !== viewDate.getMonth();
                      const isSelected =
                        selectedDate && toDateValue(selectedDate) === dateValue;
                      const isToday = toDateValue(new Date()) === dateValue;
                      const isBeforeMin =
                        typeof min === "string" && dateValue < min;
                      const isAfterMax =
                        typeof max === "string" && dateValue > max;

                      return (
                        <button
                          key={dateValue}
                          type="button"
                          disabled={isBeforeMin || isAfterMax}
                          onClick={() => {
                            emitDateChange(dateValue);
                            setIsDateOpen(false);
                          }}
                          className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                            isSelected
                              ? "bg-[#6B21A8] font-bold text-white"
                              : isToday
                                ? "border border-[#6B21A8] font-bold text-[#6B21A8]"
                                : isOutsideMonth
                                  ? "text-gray-300"
                                  : "text-gray-800 hover:bg-purple-50"
                          } disabled:cursor-not-allowed disabled:text-gray-300`}
                          aria-label={date.toLocaleDateString()}
                        >
                          {date.getDate()}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        emitDateChange("");
                        setIsDateOpen(false);
                      }}
                      className="rounded-md px-2 py-1 font-semibold text-[#6B21A8] hover:bg-purple-50"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const today = new Date();
                        emitDateChange(toDateValue(today));
                        setViewDate(today);
                        setIsDateOpen(false);
                      }}
                      className="rounded-md px-2 py-1 font-semibold text-[#6B21A8] hover:bg-purple-50"
                    >
                      Today
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <input
              id={inputId}
              ref={ref}
              type={type}
              name={name}
              value={value}
              disabled={disabled}
              readOnly={readOnly}
              onChange={onChange}
              className={`w-full min-w-0 max-w-full box-border bg-[#fdfcff] border border-gray-200 text-sm rounded-xl py-2.5 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#6B21A8] focus:ring-1 focus:ring-[#6B21A8] transition-colors ${icon ? "pl-10 pr-4" : "px-4"} ${error ? "border-red-500" : ""} ${className}`}
              {...props}
            />
          )}
        </div>
        {error && (
          <span className="text-xs text-red-500 mt-1.5 ml-1 block">
            {error}
          </span>
        )}
      </div>
    );
  },
);

ProfileInput.displayName = "ProfileInput";
