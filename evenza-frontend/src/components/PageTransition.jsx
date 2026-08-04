import { motion } from "framer-motion";
import { pageVariant } from "../animations/animations";

function PageTransition({ children }) {
  return (
    <motion.div
      variants={pageVariant}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;