import { useState, useRef, useEffect, useCallback } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { projects } from "../data/projects";

function WorksSection() {
  const [activeId, setActiveId] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  // Keyed by project (not by image URL) so the blur-in still replays when
  // switching between projects even if two projects share the same image file.
  const [currentKey, setCurrentKey] = useState(null);
  const [isTouch, setIsTouch] = useState(false);

  const sectionRef = useRef(null);
  const pendingMove = useRef(null);
  const moveFrame = useRef(null);
  const preloaded = useRef([]);

  // Desktop mouse-follow preview (unchanged)
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);
  const scale = useMotionValue(0.95);

  // Separate motion values for the mobile preview so desktop's
  // mouse-follow animation logic is never touched or shared
  const mOpacity = useMotionValue(0);
  const mScale = useMotionValue(0.95);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    setIsTouch(mq.matches);
    const handler = (e) => setIsTouch(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setActiveId(null);
          animate(opacity, 0, { duration: 0.25 });
          animate(scale, 0.95, { duration: 0.25 });
          animate(mOpacity, 0, { duration: 0.25 });
          animate(mScale, 0.95, { duration: 0.25 });
        }
      },
      { threshold: 0 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [opacity, scale, mOpacity, mScale]);

  // Fetch + decode the (large) preview images shortly before the list scrolls
  // into view, so the first hover doesn't stall on download/decode.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        [...new Set(projects.map((p) => p.image))].forEach((src) => {
          const img = new Image();
          img.src = src;
          if (img.decode) img.decode().catch(() => {});
          preloaded.current.push(img); // keep a reference so it isn't collected
        });
      },
      { rootMargin: "600px 0px 600px 0px" }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (moveFrame.current !== null) cancelAnimationFrame(moveFrame.current);
    },
    []
  );

  // Desktop-only mouse-follow — exact same springs as before
  // Mouse events can arrive faster than the display refreshes (120Hz+ mice).
  // Coalesce them so the springs are retargeted at most once per frame, with
  // the latest cursor position. Same motion, far less animation churn.
  const handleMouseMove = useCallback(
    (e) => {
      if (isTouch) return;

      pendingMove.current = { x: e.clientX, y: e.clientY };
      if (moveFrame.current !== null) return;

      moveFrame.current = requestAnimationFrame(() => {
        moveFrame.current = null;
        const p = pendingMove.current;
        if (!p) return;

        animate(x, p.x - 60, {
          type: "spring",
          stiffness: 80,
          damping: 20,
        });

        animate(y, p.y - 40, {
          type: "spring",
          stiffness: 80,
          damping: 20,
        });
      });
    },
    [isTouch, x, y]
  );

  const handleEnter = (project) => {
    setActiveId(project.id);
    setCurrentImage(project.image);
    setCurrentKey(project.id);

    animate(opacity, 1, { duration: 0.3 });
    animate(scale, 1, {
      type: "spring",
      stiffness: 180,
      damping: 18,
    });
  };

  const handleLeave = () => {
    setActiveId(null);

    animate(opacity, 0, { duration: 0.3 });
    animate(scale, 0.95, {
      duration: 0.3,
    });
  };

  // Touch: tapping a row shows the preview automatically (no hover needed)
  const handleTouch = (project) => {
    const isSame = activeId === project.id;

    if (isSame) {
      setActiveId(null);
      animate(mOpacity, 0, { duration: 0.3 });
      animate(mScale, 0.95, { duration: 0.3 });
      return;
    }

    setActiveId(project.id);
    setCurrentImage(project.image);
    setCurrentKey(project.id);

    // Same entrance feel as desktop: fade + spring scale
    animate(mOpacity, 1, { duration: 0.3 });
    animate(mScale, 1, {
      type: "spring",
      stiffness: 180,
      damping: 18,
    });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen bg-[#ECECE8] text-black px-5 py-6 pt-[300px] md:pt-[770px] overflow-x-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleLeave}
    >
      <h1 className="text-[56px] sm:text-[72px] md:text-[92px] font-[300] tracking-[-2px] md:tracking-[-4px] leading-none">
        MY WORKS
      </h1>

      <div className="mt-4 border-t border-black/70"></div>

      <div className="mt-20">
        {projects.map((project) => {
          const isActive = activeId === project.id;

          return (
            <div
              key={project.id}
              onMouseEnter={() => !isTouch && handleEnter(project)}
              onClick={() => isTouch && handleTouch(project)}
              className="relative h-[96px] px-4 py-5 cursor-pointer overflow-hidden touch-manipulation"
            >
              <motion.div
                className="absolute inset-0 bg-[#4E5564]"
                initial={{ y: "105%" }}
                animate={{
                  y: isActive ? "0%" : "105%",
                }}
                transition={{
                  duration: 0.7,
                  ease: [0.19, 1, 0.22, 1],
                }}
              />

              <div
                className={`relative z-10 flex flex-col gap-1 transition-colors duration-300 ${
                  isActive ? "text-white" : "text-black"
                }`}
              >
                <div className="flex justify-between items-center">
                  <h2 className="text-[24px] sm:text-[28px] md:text-[31px] font-[500] leading-none tracking-[-0.5px]">
                    {project.title}
                  </h2>
                  <span className="text-[26px]">↗</span>
                </div>

                <div className="border-t border-current"></div>

                <div className="flex gap-5 flex-wrap">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="text-[14px] font-[300] uppercase leading-[28px]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop preview — untouched: same mouse-follow position, springs, sizing */}
      <motion.div
        style={{ x, y, opacity, scale }}
        className="fixed -top-2/6 left-0 z-50 w-[960px] h-[430px] overflow-hidden border-[4px] border-black bg-white pointer-events-none hidden md:block"
      >
        {currentImage && (
          <motion.img
            key={currentKey}
            src={currentImage}
            alt=""
            className="absolute inset-0 w-full h-full object-contain bg-white"
            initial={{
              opacity: 0,
              scale: 1.08,
              filter: "blur(12px)",
            }}
            animate={{
              opacity: 1,
              scale: 1,
              filter: "blur(0px)",
            }}
            transition={{
              duration: 0.7,
              ease: [0.19, 1, 0.22, 1],
            }}
          />
        )}
      </motion.div>

      {/* Mobile preview — auto-shown on tap, centered overlay, same fade/scale feel */}
      <motion.div
        style={{ opacity: mOpacity, scale: mScale }}
        className="fixed inset-0 z-50 flex items-center justify-center p-6 md:hidden pointer-events-none"
      >
        {activeId && currentImage && (
          <div className="relative w-full max-w-[420px] h-[260px] overflow-hidden border-[4px] border-black bg-white shadow-xl">
            <motion.img
              key={currentKey}
              src={currentImage}
              alt=""
              className="absolute inset-0 w-full h-full object-contain bg-white"
              initial={{
                opacity: 0,
                scale: 1.08,
                filter: "blur(12px)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                filter: "blur(0px)",
              }}
              transition={{
                duration: 0.7,
                ease: [0.19, 1, 0.22, 1],
              }}
            />
          </div>
        )}
      </motion.div>
    </section>
  );
}

export default WorksSection;
