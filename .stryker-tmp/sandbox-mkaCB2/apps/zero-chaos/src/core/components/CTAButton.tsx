// @ts-nocheck
import { Link } from "react-router-dom";
import { useTracking } from "../../hooks/useTracking";

interface CTAButtonProps {
  text: string;
  href?: string;
  variant?: "primary" | "secondary" | "outline";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
}

export const CTAButton = ({
  text,
  href,
  variant = "primary",
  className = "",
  onClick,
  type = "button",
}: CTAButtonProps) => {
  const { trackCTAClick } = useTracking();

  const handleOnClick = () => {
    trackCTAClick(text);
    if (onClick) onClick();
  };

  const baseStyles =
    "inline-flex items-center justify-center px-8 py-4 text-base font-semibold transition-all duration-300 rounded-sm uppercase tracking-wider";

  const variants = {
    primary:
      "bg-[#A8754F] text-white hover:bg-[#B88E3E] shadow-lg hover:shadow-xl",
    secondary: "bg-[#2B302E] text-white hover:bg-black",
    outline:
      "border-2 border-[#A8754F] text-[#A8754F] hover:bg-[#A8754F] hover:text-white",
  };

  const finalClassName = `${baseStyles} ${variants[variant]} ${className}`;

  if (href) {
    return (
      <Link to={href} className={finalClassName} onClick={handleOnClick}>
        {text}
      </Link>
    );
  }

  return (
    <button type={type} className={finalClassName} onClick={handleOnClick}>
      {text}
    </button>
  );
};
