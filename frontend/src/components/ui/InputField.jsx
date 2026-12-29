
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function InputField({
  label,
  icon: Icon,
  type = "text",
  error,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const id = useId();

  const isPassword = type === "password";

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-ink-700"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -tranink-y-1/2 text-ink-400"
          />
        )}

        <input
          {...props}
          id={id}
          type={
            isPassword && showPassword ? "text" : type
          }
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl border bg-surface py-3.5 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:ring-4 ${
            Icon ? "pl-12" : "pl-4"
          } ${
            isPassword ? "pr-12" : "pr-4"
          } ${
            error
              ? "border-danger-400 focus:ring-danger-100"
              : "border-ink-200 focus:border-brand-500 focus:ring-brand-500/10"
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            className="absolute right-4 top-1/2 -tranink-y-1/2 text-ink-400 hover:text-ink-700"
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className="text-xs text-danger-500">
          {error}
        </p>
      )}
    </div>
  );
}
