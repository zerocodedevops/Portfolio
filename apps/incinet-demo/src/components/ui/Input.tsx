import React, { useId } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  endAdornment?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, error, id, endAdornment, ...props }, ref) => {
    // Genera un id unico si no se proporciona uno, para asociar label<->input
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[#E4E6EB]"
          >
            {label}
          </label>
        )}
        <div className={endAdornment ? "flex w-full items-center gap-2" : "relative w-full"}>
          <input
            ref={ref}
            id={inputId}
            className={`${endAdornment ? "min-w-0 flex-1" : "w-full"} px-3 py-2 bg-[#14161A] border ${
              error ? "border-[#DC4C3E]" : "border-[#2A2D35]"
            } rounded text-sm text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4] focus:ring-1 focus:ring-[#3B82C4] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
            {...props}
          />
          {endAdornment && (
            <div className="flex shrink-0 items-center justify-center">
              {endAdornment}
            </div>
          )}
        </div>
        {error && <span className="text-xs text-[#DC4C3E]">{error}</span>}
      </div>
    );
  }
);
Input.displayName = "Input";
