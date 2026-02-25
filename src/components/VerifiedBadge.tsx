import { BadgeCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface VerifiedBadgeProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "w-3.5 h-3.5",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

export const VerifiedBadge = ({ size = "sm", className = "" }: VerifiedBadgeProps) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <BadgeCheck className={`${sizeMap[size]} text-primary inline-block flex-shrink-0 ${className}`} />
      </TooltipTrigger>
      <TooltipContent>
        <p>Artista verificado</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);
