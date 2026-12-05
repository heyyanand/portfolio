// NOTE: several preview images were byte-identical copies, so projects now
// point at a single shared file (ctc.png / customer.png). The browser then
// downloads and decodes each distinct image once instead of once per project.
// When you have unique screenshots, point each project at its own file again.
export const projects = [
  {
    id: 1,
    title: "Transcare",
    tech: ["FASTAPI", "POSTGRESQL", "REACTJS", "NEXTJS", "TAILWIND CSS"],
    image: "/images/ctc.png"
  },
  {
    id: 2,
    title: "ThriveAgro",
    tech: ["NEXTJS", "TAILWIND CSS", "TYPESCRIPT", "JAVASCRIPT"],
    image: "/images/customer.png"
  },
  {
    id: 3,
    title: "IRCTC App",
    tech: ["GEN AI", "PYTHON", "GEMINI API"],
    image: "/images/ctc.png"
  },
  {
    id: 4,
    title: "Customer App",
    tech: ["REACTJS", "TAILWIND CSS", "JAVASCRIPT"],
    image: "/images/customer.png"
  },
  {
    id: 5,
    title: "LuckyStake",
    tech: ["NEXTJS", "NODEJS", "RUST (SOROBAN)", "STELLAR", "FASTAPI"],
    image: "/images/customer.png"
  }
]