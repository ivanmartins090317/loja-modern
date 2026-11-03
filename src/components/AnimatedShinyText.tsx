import React, { useEffect, useState, useRef } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";

interface AnimatedShinyTextProps extends React.HTMLAttributes<HTMLHeadingElement> {
  text: string;
}

export const AnimatedShinyText: React.FC<AnimatedShinyTextProps> = ({
  text,
  className,
  style,
  ...props
}) => {
  const controls = useAnimationControls();
  const shouldReduceMotion = useReducedMotion();
  const [isAnimating, setIsAnimating] = useState(false);
  const isRunningRef = useRef(false);

  // Feixe solar reflexivo:
  // As extremidades são 100% transparentes, revelando a cor sólida Signal Orange (#EB450E) por baixo.
  // O centro simula a luz do sol de Santos incidindo sobre a tipografia.
  const shineGradient =
    "linear-gradient(110deg, transparent 0%, transparent 35%, rgba(255, 255, 255, 0.95) 48%, rgba(255, 225, 205, 0.9) 52%, transparent 65%, transparent 100%)";

  const triggerSweep = async (duration = 1.8) => {
    if (shouldReduceMotion || isRunningRef.current) return;
    isRunningRef.current = true;
    setIsAnimating(true);

    try {
      // Posiciona o feixe antes do início do texto e torna o overlay visível
      controls.set({ backgroundPosition: "220% 0", opacity: 1 });

      // Varredura completa da direita para a esquerda atravessando todas as letras
      await controls.start({
        backgroundPosition: "-120% 0",
        transition: {
          duration,
          ease: [0.23, 1, 0.32, 1], // --ease-out do projeto
        },
      });

      // Transição final suave para garantir que o overlay desapareça e o texto permaneça 100% sólido
      await controls.start({
        opacity: 0,
        transition: { duration: 0.15 },
      });
    } finally {
      setIsAnimating(false);
      isRunningRef.current = false;
    }
  };

  useEffect(() => {
    // Disparo elegante no carregamento inicial da página (350ms após render)
    const timer = setTimeout(() => {
      triggerSweep(1.9);
    }, 350);

    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  const handleMouseEnter = () => {
    // Ao passar o mouse, dispara o reflexo com resposta ágil
    triggerSweep(1.2);
  };

  return (
    <h1
      className={`relative inline-block select-none cursor-default ${className ?? ""}`}
      style={style}
      onMouseEnter={handleMouseEnter}
      {...props}
    >
      {/* Texto base SEMPRE 100% sólido na cor oficial da marca */}
      <span className="text-[#EB450E] block">
        {text}
      </span>

      {/* Camada do feixe reluzente (ativa apenas durante a animação) */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 block pointer-events-none select-none"
        style={{
          backgroundImage: shineGradient,
          backgroundSize: "320% 100%",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          opacity: 0,
        }}
        animate={controls}
      >
        {text}
      </motion.span>
    </h1>
  );
};
