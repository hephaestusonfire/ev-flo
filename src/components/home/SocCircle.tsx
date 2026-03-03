import { motion } from "framer-motion";

interface SocCircleProps {
  percent: number;
  rangeKm: number;
}

const SocCircle = ({ percent, rangeKm }: SocCircleProps) => {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (percent / 100) * circumference;

  const getColor = () => {
    if (percent > 60) return "hsl(163, 100%, 42%)";
    if (percent > 25) return "hsl(33, 100%, 50%)";
    return "hsl(0, 84%, 60%)";
  };

  return (
    <div className="relative flex items-center justify-center">
      <svg width="160" height="160" viewBox="0 0 100 100" className="-rotate-90">
        <circle
          cx="50" cy="50" r="45"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="6"
        />
        <motion.circle
          cx="50" cy="50" r="45"
          fill="none"
          stroke={getColor()}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 6px ${getColor()})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-foreground">{percent}%</span>
        <span className="text-xs text-muted-foreground font-medium">{rangeKm}km range</span>
      </div>
    </div>
  );
};

export default SocCircle;
