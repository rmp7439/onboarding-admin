import { useRef, type Ref } from "react";
import { CalendarDays } from "lucide-react";
import { Input } from "./Input";
import { formatDisplayDate, parseDisplayDate } from "../../utils/dataFormatter";

interface DateInputProps {
  id: string;
  value: string;
  onChange: (displayValue: string) => void;
  onBlur?: () => void;
  onCalendarChange?: (displayValue: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  commitOnEnter?: boolean;
}

/** The visible input is independent of browser/OS locale. The calendar still returns ISO dates. */
export function DateInput({
  id, value, onChange, onBlur, onCalendarChange, inputRef,
  disabled, invalid, describedBy, commitOnEnter,
}: DateInputProps) {
  const picker = useRef<HTMLInputElement>(null);

  function openCalendar(event: React.MouseEvent<HTMLInputElement> | React.KeyboardEvent<HTMLInputElement>) {
    const input = picker.current;
    if (!input || input.disabled || typeof input.showPicker !== "function") return;
    try {
      input.showPicker();
      event.preventDefault();
    } catch {
      // A native click remains available when showPicker is unavailable/restricted.
    }
  }

  return (
    <div className="relative w-full">
      <Input
        id={id}
        ref={inputRef}
        type="text"
        placeholder="DD-MM-YYYY"
        maxLength={10}
        autoComplete="off"
        className="pr-10 tabular-nums"
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={event => onChange(event.target.value)}
        onBlur={onBlur}
        onKeyDown={event => {
          if (commitOnEnter && event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
      <div className="absolute right-1 top-1 h-7 w-7 rounded flex items-center justify-center focus-within:ring-2 focus-within:ring-blue-500 text-gray-500 dark:text-slate-400">
        <CalendarDays aria-hidden="true" className="h-4 w-4 pointer-events-none" />
        <input
          ref={picker}
          type="date"
          aria-label="Choose date from calendar"
          title="Choose date from calendar"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          disabled={disabled}
          value={parseDisplayDate(value) || ""}
          onClick={openCalendar}
          onKeyDown={event => {
            if (event.key === "Enter" || event.key === " ") openCalendar(event);
          }}
          onChange={event => {
            // Native date controls provide YYYY-MM-DD irrespective of their display locale.
            const iso = event.target.value;
            const display = iso ? formatDisplayDate(iso) : "";
            if (!iso || parseDisplayDate(display) === iso) (onCalendarChange || onChange)(display);
          }}
        />
      </div>
    </div>
  );
}
