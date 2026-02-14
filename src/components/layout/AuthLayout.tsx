import { Outlet } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

const AuthLayout = () => {
  const [showTyping, setShowTyping] = useState(true);

  // Mouse position for parallax effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth spring animation for mouse movement
  const mouseX = useSpring(x, { stiffness: 40, damping: 20 });
  const mouseY = useSpring(y, { stiffness: 40, damping: 20 });

  // Parallax transforms
  // Moon moves slower (background)
  const moonX = useTransform(mouseX, [-1, 1], [10, -10]);
  const moonY = useTransform(mouseY, [-1, 1], [10, -10]);

  // Astronaut moves faster (foreground)
  const astroX = useTransform(mouseX, [-1, 1], [-20, 20]);
  const astroY = useTransform(mouseY, [-1, 1], [-20, 20]);
  const astroRotate = useTransform(mouseX, [-1, 1], [-5, 5]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { innerWidth, innerHeight } = window;
    // Normalize coordinates -1 to 1
    const xPct = (e.clientX / innerWidth - 0.5) * 2;
    const yPct = (e.clientY / innerHeight - 0.5) * 2;

    x.set(xPct);
    y.set(yPct);
  };

  // Hide typing animation after typing completes
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTyping(false);
    }, 5000); // 5 seconds: enough for typing to complete + small pause
    return () => clearTimeout(timer);
  }, []);

  const typingText = "Validating Access at AcceleratorX Skillverse...";
  const TYPING_DELAY = 5; // Total time for typing sequence in seconds (matches setTimeout)

  return (
    <div
      className="min-h-screen flex bg-black overflow-hidden relative"
      onMouseMove={handleMouseMove}
    >
      {/* Step 0: Typing Animation Overlay */}
      <AnimatePresence>
        {showTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black"
          >
            {/* Moon in background during typing */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] opacity-40">
              <img
                src="/lms-login/moon.webp"
                alt="Moon"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Terminal-style typing box */}
            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="border-2 border-blue-500/70 bg-black/80 backdrop-blur-sm rounded-lg px-12 py-8 shadow-2xl shadow-blue-500/20"
              >
                <motion.p className="text-2xl md:text-3xl font-mono text-white/90">
                  {typingText.split('').map((char, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: 0.05,
                        delay: index * 0.08, // Typing speed
                      }}
                    >
                      {char}
                    </motion.span>
                  ))}
                  {/* Blinking cursor */}
                  <motion.span
                    className="inline-block w-0.5 h-6 bg-white/90 ml-1 align-middle"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                </motion.p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Form Container - Left Side */}
      <div className="flex-1 flex flex-col justify-center p-6 lg:p-12 z-30 overflow-y-auto h-screen relative">
        {/* Logo for mobile/desktop if needed, or just keep it simple */}
        <div className="mb-8 lg:mb-0">
          {/* Optional logo placement */}
        </div>

        {/* Step 3: Form fades in */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: TYPING_DELAY + 0.8, ease: "easeOut" }}
          className="w-full max-w-md mx-auto"
        >
          <Outlet />
        </motion.div>

        <p className="text-white/40 text-sm mt-8 text-center lg:text-left relative z-50">
          © {new Date().getFullYear()} AcceleratorX <br className="lg:hidden" /> All rights reserved.
        </p>
      </div>

      {/* Parallax Space Theme - Right Side */}
      <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden items-center justify-center h-screen top-0">
        {/* Step 1: Moon slides in */}
        <motion.div
          initial={{ scale: 1.2, x: 50, opacity: 0 }}
          animate={{ scale: 1, x: 0, opacity: 1 }}
          transition={{ duration: 1.5, delay: TYPING_DELAY, ease: "easeOut" }}
          className="absolute -top-10 -right-20 w-[600px] h-[600px] z-10"
        >
          <motion.img
            style={{ x: moonX, y: moonY }}
            src="/lms-login/moon.webp"
            alt="Moon"
            className="w-full h-full object-contain opacity-90"
          />
        </motion.div>

        {/* Step 2: Astronaut slides in */}
        {/* Wrapper handles the Entrance Slide */}
        <motion.div
          initial={{ x: -250, scale: 1.3, opacity: 0 }}
          animate={{ x: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: TYPING_DELAY, ease: "easeInOut" }}
          className="relative z-20 w-[400px]"
        >
          {/* Inner handles Parallax + Hover */}
          <motion.div
            style={{
              x: astroX,
              y: astroY,
              rotate: astroRotate
            }}
            animate={{
              y: [0, -15, 0], // Gentle hovering idle animation
            }}
            transition={{
              y: {
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }
            }}
          >
            <img
              src="/lms-login/astro.webp"
              alt="Astronaut"
              className="w-full h-full object-contain drop-shadow-2xl"
            />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
