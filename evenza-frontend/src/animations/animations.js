import { cubicBezier } from "framer-motion";

export const transition = {
  duration: 0.45,
  ease: cubicBezier(0.22, 1, 0.36, 1),
};

export const pageVariant = {
  initial: {
    opacity: 0,
    y: 24,
    filter: "blur(6px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition,
  },
  exit: {
    opacity: 0,
    y: -16,
    filter: "blur(4px)",
    transition: {
      duration: 0.25,
      ease: "easeIn",
    },
  },
};

export const fadeUp = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition,
  },
};

export const fade = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition,
  },
};

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
};

export const cardVariant = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition,
  },
};

export const pressAnimation = {
  whileTap: {
    scale: 0.98,
  },
};

export const hoverLift = {
  whileHover: {
    y: -4,
  },
};

export const springTransition = {
  type: "spring",
  stiffness: 300,
  damping: 24,
};

export const smoothTransition = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1],
};

export const slideUp = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
        smoothTransition,
        duration: 0.55,
    }
  },
};

export const popIn = {
  hidden: {
    opacity: 0,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: springTransition,
  },
};

export const fadeOnly = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: smoothTransition,
  },
};