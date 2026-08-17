import { CSSProperties, useEffect, useRef } from "react";

interface BorderBeamProps {
  lightWidth?: number;
  duration?: number;
  lightColor?: string;
  borderWidth?: number;
  className?: string;
}

export function BorderBeam({
  lightWidth = 220,
  duration = 8,
  lightColor = "#8b5cf6",
  borderWidth = 1.5,
  className = "",
}: BorderBeamProps) {
  const pathRef = useRef<HTMLDivElement>(null);

  const updatePath = () => {
    if (pathRef.current) {
      const div = pathRef.current;
      div.style.setProperty(
        "--path",
        `path("M 0 0 H ${div.offsetWidth} V ${div.offsetHeight} H 0 V 0")`,
      );
    }
  };

  useEffect(() => {
    updatePath();
    window.addEventListener("resize", updatePath);
    return () => window.removeEventListener("resize", updatePath);
  }, []);

  return (
    <div
      ref={pathRef}
      style={
        {
          "--duration": duration,
          "--border-width": `${borderWidth}px`,
        } as CSSProperties
      }
      className={`pointer-events-none absolute inset-0 z-10 rounded-[inherit] overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-0 aspect-square anim-beam-slide"
        style={
          {
            background: `radial-gradient(circle at center, ${lightColor} 0%, transparent 70%)`,
            width: `${lightWidth}px`,
            offsetPath: "var(--path)",
          } as CSSProperties
        }
      />
    </div>
  );
}
