import { Tier } from "./gateData";

export interface FormulaCard {
  id: string;
  subjectId: string;
  shortSubject: string;
  label: string;
  formula: string;
  tip: string;
}

export interface FiveThingEntry {
  id: string;
  title: string;
  summary: string;
  accent: "emerald" | "indigo" | "amber" | "orange" | "rose";
  metric: string;
}

export interface HeatmapInsight {
  id: string;
  category: string;
  subjects: string;
  description: string;
  accent: "emerald" | "amber" | "indigo" | "slate";
}

export interface TierGuideItem {
  tier: Tier;
  title: string;
  action: string;
  count: number;
  description: string;
}

export interface ExamTimeBlock {
  id: string;
  label: string;
  minutes: number;
  questions: string;
  color: string;
  tip: string;
}

export const TWENTY_FIVE_YEAR_STATS = {
  totalQuestionsAnalyzed: "~1,600",
  yearsSpan: "2000–2025 (25 Years)",
  recentWindow: "2021–2025",
  questionsPerPaper: 65,
  totalMarks: 100,
  subjectsTracked: 12,
  groupedConcepts: 74,
  tierAConcepts: 44,
  repeatFamilies: 36,
  top5Marks: 54,
  top9Marks: 80,
  quickWinMarks: 31.6,
  quickWinHours: 155,
  totalRoadmapHours: 755,
  formulasCount: 36,
  patternSince: "2014 (65 Qs / 100 marks)",
  gaAddedYear: "2010",
  msqAddedYear: "2021",
};

export const FIVE_THINGS_TO_KNOW: FiveThingEntry[] = [
  {
    id: "free-15",
    title: "15 Free Marks",
    summary:
      "General Aptitude is 15% of the paper every single year — the easiest 15 marks you will ever study.",
    accent: "emerald",
    metric: "15.0 marks · 30 hrs",
  },
  {
    id: "core-spread",
    title: "Core Is Spread Out",
    summary:
      "No single subject carries your rank: it takes the top 9 subjects combined to cross 80 marks.",
    accent: "indigo",
    metric: "Top 9 = 80+ marks",
  },
  {
    id: "quick-wins",
    title: "Quick Wins First",
    summary:
      "4 high-predictability subjects (GA, Digital Logic, DBMS, Compiler) unlock ~32 marks in about 155 hours.",
    accent: "amber",
    metric: "31.6m / 155 hrs",
  },
  {
    id: "heavy-scoring",
    title: "Heavy But Scoring",
    summary:
      "PDS is the biggest core CS block (12.8 avg marks, rising 25-yr trend) but costs ~110 hrs of code tracing.",
    accent: "orange",
    metric: "12.8m · 110 hrs",
  },
  {
    id: "know-when-stop",
    title: "Know When to Stop",
    summary:
      "The final subject in the marks-per-hour roadmap (Algorithms) costs ~80 hrs for 6.8 marks — cherry-pick high-ROI topics first.",
    accent: "rose",
    metric: "6.8m / 80 hrs",
  },
];

export const HEATMAP_INSIGHTS: HeatmapInsight[] = [
  {
    id: "rock-steady",
    category: "Rock-Steady (Plan on These)",
    subjects: "GA (15–15), TOC (7–9), Compiler (4–6), OS (7–9)",
    description:
      "Minimal year-to-year variance. Reliable base marks you can lock in with consistent practice.",
    accent: "emerald",
  },
  {
    id: "swingy",
    category: "Swingy (Prepare for Either)",
    subjects: "Discrete Maths (6–12), PDS (10–16), Algorithms (5–9)",
    description:
      "Can jump or drop by 4–6 marks in any given GATE paper depending on the organising IIT.",
    accent: "amber",
  },
  {
    id: "always-on",
    category: "Always-On Anchors",
    subjects: "GA = 15 every year · COA >= 9 · PDS >= 10",
    description:
      "These three never dipped below their floor across 2021–2025, forming ~38% of the paper.",
    accent: "indigo",
  },
  {
    id: "heatmap-tip",
    category: "Topper Tip",
    subjects: "Do not skip a 'light' subject",
    description:
      "A subject can swing by 4–6 marks year-to-year. Cover all Tier A concepts across every subject first.",
    accent: "slate",
  },
];

export const TIER_GUIDE: TierGuideItem[] = [
  {
    tier: "A",
    title: "Almost Every Year",
    action: "Must-do. Learn first.",
    count: 44,
    description:
      "44 of 74 concepts appear almost every year (~81% of paper marks). Finish all Tier A topics in a subject before touching Tier B.",
  },
  {
    tier: "B",
    title: "Most Years",
    action: "Do after Tier A.",
    count: 27,
    description:
      "27 concepts tested frequently across 25 years. High-value second pass once Tier A is solid.",
  },
  {
    tier: "C",
    title: "Occasional",
    action: "Skim if time permits.",
    count: 3,
    description:
      "3 concepts (Groups & algebraic structures, Compiler activation records, plus rare sub-cases) — cover selectively.",
  },
  {
    tier: "D",
    title: "Rare",
    action: "Skip unless you love it.",
    count: 0,
    description:
      "Low-frequency edge concepts not in the core 74 high-yield list; skip during a 60-day sprint.",
  },
];

export const FORMULA_WALL: FormulaCard[] = [
  // GA
  {
    id: "GA-F1",
    subjectId: "GA",
    shortSubject: "GA",
    label: "Profit & Loss",
    formula: "Profit% = (SP - CP)/CP × 100",
    tip: "Always take CP as the base unless stated otherwise.",
  },
  {
    id: "GA-F2",
    subjectId: "GA",
    shortSubject: "GA",
    label: "Speed & Distance",
    formula: "Distance = Speed × Time",
    tip: "Convert km/h to m/s by multiplying by 5/18.",
  },
  {
    id: "GA-F3",
    subjectId: "GA",
    shortSubject: "GA",
    label: "Work & Pipes",
    formula: "Work = Rate × Time",
    tip: "Use LCM of days as total work to avoid fractions.",
  },
  // Engg Maths
  {
    id: "EM-F1",
    subjectId: "EM",
    shortSubject: "Engg Maths",
    label: "Eigenvalue Shortcuts",
    formula: "Sum of eigenvalues = trace, product = det",
    tip: "Eigenvalues of A^k are lambda^k; check trace first on MCQs.",
  },
  {
    id: "EM-F2",
    subjectId: "EM",
    shortSubject: "Engg Maths",
    label: "Bayes Theorem",
    formula: "P(A|B) = P(B|A)P(A)/P(B)",
    tip: "Draw the probability tree before plugging numbers.",
  },
  {
    id: "EM-F3",
    subjectId: "EM",
    shortSubject: "Engg Maths",
    label: "Binomial Distribution",
    formula: "Binomial: mean np, var np(1-p)",
    tip: "Poisson has mean = variance = lambda; Uniform var = (b-a)^2/12.",
  },
  // Discrete Maths
  {
    id: "DM-F1",
    subjectId: "DM",
    shortSubject: "Discrete Maths",
    label: "Graph Degree & Planarity",
    formula: "Sum of degrees = 2E; planar E <= 3V - 6",
    tip: "For triangle-free planar graphs (bipartite), E <= 2V - 4.",
  },
  {
    id: "DM-F2",
    subjectId: "DM",
    shortSubject: "Discrete Maths",
    label: "Counting Relations",
    formula: "Relations on n elements = 2^(n^2)",
    tip: "Reflexive = 2^(n^2 - n); Symmetric = 2^(n(n+1)/2).",
  },
  {
    id: "DM-F3",
    subjectId: "DM",
    shortSubject: "Discrete Maths",
    label: "Stars and Bars",
    formula: "Stars and bars: C(n+k-1, k)",
    tip: "For positive solutions (x_i >= 1), give 1 to each first.",
  },
  // Digital Logic
  {
    id: "DL-F1",
    subjectId: "DL",
    shortSubject: "Digital Logic",
    label: "2's Complement Range",
    formula: "n-bit 2's complement: -2^(n-1) to 2^(n-1)-1",
    tip: "Overflow occurs when carry-in to MSB != carry-out of MSB.",
  },
  {
    id: "DL-F2",
    subjectId: "DL",
    shortSubject: "Digital Logic",
    label: "Boolean Function Count",
    formula: "Boolean functions of n variables = 2^(2^n)",
    tip: "Self-dual functions of n variables = 2^(2^(n-1)).",
  },
  {
    id: "DL-F3",
    subjectId: "DL",
    shortSubject: "Digital Logic",
    label: "Full Adder Carry",
    formula: "Full adder carry = AB + BC + CA",
    tip: "Sum = A xor B xor C; majority function of 3 inputs.",
  },
  // COA
  {
    id: "COA-F1",
    subjectId: "COA",
    shortSubject: "COA",
    label: "Cache AMAT",
    formula: "AMAT = hit time + miss rate × penalty",
    tip: "tag = addr bits - index bits - offset bits.",
  },
  {
    id: "COA-F2",
    subjectId: "COA",
    shortSubject: "COA",
    label: "Pipeline Speedup",
    formula: "Pipeline speedup = nk/(k+n-1)",
    tip: "With hazards: CPI = 1 + stalls per instruction.",
  },
  {
    id: "COA-F3",
    subjectId: "COA",
    shortSubject: "COA",
    label: "IEEE-754 Single Precision",
    formula: "Single IEEE-754: 1/8/23, bias 127",
    tip: "Value = (-1)^s × 1.m × 2^(e - 127) for normal numbers.",
  },
  // PDS
  {
    id: "PDS-F1",
    subjectId: "PDS",
    shortSubject: "PDS",
    label: "Catalan / BST Count",
    formula: "Catalan: C(2n,n)/(n+1) BSTs",
    tip: "Also counts unlabelled binary trees and valid parenthesizations.",
  },
  {
    id: "PDS-F2",
    subjectId: "PDS",
    shortSubject: "PDS",
    label: "Hashing Load Factor",
    formula: "Load factor = n/m",
    tip: "Linear probing: h(k,i) = (h(k) + i) mod m.",
  },
  {
    id: "PDS-F3",
    subjectId: "PDS",
    shortSubject: "PDS",
    label: "Pointer Arithmetic",
    formula: "a[i] = *(a + i)",
    tip: "p + i advances by i × sizeof(*p) bytes.",
  },
  // Algorithms
  {
    id: "ALGO-F1",
    subjectId: "ALGO",
    shortSubject: "Algorithms",
    label: "Master Theorem",
    formula: "Master: compare f(n) with n^(log_b a)",
    tip: "Check polynomial dominance (epsilon) or log^k n case.",
  },
  {
    id: "ALGO-F2",
    subjectId: "ALGO",
    shortSubject: "Algorithms",
    label: "Dijkstra Complexity",
    formula: "Dijkstra O((V+E) log V)",
    tip: "Binary heap: O((V+E) log V); Fibonacci heap: O(E + V log V).",
  },
  {
    id: "ALGO-F3",
    subjectId: "ALGO",
    shortSubject: "Algorithms",
    label: "Comparison Sort Bound",
    formula: "Comparison sort lower bound n log n",
    tip: "Decision tree height >= log2(n!) = Omega(n log n).",
  },
  // TOC
  {
    id: "TOC-F1",
    subjectId: "TOC",
    shortSubject: "TOC",
    label: "Subset Construction",
    formula: "NFA n states -> DFA <= 2^n states",
    tip: "Minimise DFA by partitioning distinguishable states.",
  },
  {
    id: "TOC-F2",
    subjectId: "TOC",
    shortSubject: "TOC",
    label: "CNF Derivation Length",
    formula: "CNF derivation steps = 2|w| - 1",
    tip: "Holds for any string w of length >= 1 in a CNF grammar.",
  },
  {
    id: "TOC-F3",
    subjectId: "TOC",
    shortSubject: "TOC",
    label: "Rice's Theorem",
    formula: "Rice: non-trivial semantic property is undecidable",
    tip: "Applies to properties of L(M), NOT syntactic properties of M.",
  },
  // Compiler
  {
    id: "CD-F1",
    subjectId: "CD",
    shortSubject: "Compiler",
    label: "LR Parser Hierarchy",
    formula: "LR(0) < SLR < LALR < CLR(1)",
    tip: "LL(1) is incomparable to LR(0) but strictly weaker than CLR(1).",
  },
  {
    id: "CD-F2",
    subjectId: "CD",
    shortSubject: "Compiler",
    label: "Basic Block Leaders",
    formula: "Leaders start basic blocks",
    tip: "First instr, jump targets, and instr immediately after a jump.",
  },
  {
    id: "CD-F3",
    subjectId: "CD",
    shortSubject: "Compiler",
    label: "Live Variable Analysis",
    formula: "Liveness analysis runs backward",
    tip: "Min registers needed = chromatic number of interference graph.",
  },
  // OS
  {
    id: "OS-F1",
    subjectId: "OS",
    shortSubject: "OS",
    label: "CPU Scheduling",
    formula: "TAT = CT - AT; WT = TAT - BT",
    tip: "Always draw the Gantt chart timeline before computing averages.",
  },
  {
    id: "OS-F2",
    subjectId: "OS",
    shortSubject: "OS",
    label: "TLB Effective Access Time",
    formula: "EMAT = h(t+m) + (1-h)(t+2m)",
    tip: "If TLB miss needs multi-level page walk, replace 2m with (k+1)m.",
  },
  {
    id: "OS-F3",
    subjectId: "OS",
    shortSubject: "OS",
    label: "Deadlock-Free Minimum",
    formula: "Min resources (no deadlock) = sum(Ri - 1) + 1",
    tip: "Each of n processes holds (Ri - 1) units; +1 breaks deadlock.",
  },
  // DBMS
  {
    id: "DBMS-F1",
    subjectId: "DBMS",
    shortSubject: "DBMS",
    label: "Conflict Serializability",
    formula: "Conflict serializable iff precedence graph acyclic",
    tip: "Strict 2PL guarantees both conflict serializability & cascadelessness.",
  },
  {
    id: "DBMS-F2",
    subjectId: "DBMS",
    shortSubject: "DBMS",
    label: "BCNF Condition",
    formula: "BCNF: every FD has superkey on LHS",
    tip: "Every binary (2-attribute) relation is always in BCNF.",
  },
  {
    id: "DBMS-F3",
    subjectId: "DBMS",
    shortSubject: "DBMS",
    label: "File Blocking Factor",
    formula: "#blocks = ceil(records / floor(B/R))",
    tip: "Unspanned organization: floor(block size / record size).",
  },
  // Networks
  {
    id: "CN-F1",
    subjectId: "CN",
    shortSubject: "Networks",
    label: "Subnet Host Count",
    formula: "Hosts per subnet = 2^h - 2",
    tip: "Subtract 2 for network ID and broadcast address (h = host bits).",
  },
  {
    id: "CN-F2",
    subjectId: "CN",
    shortSubject: "Networks",
    label: "Stop-and-Wait Efficiency",
    formula: "Stop-and-wait eff = 1/(1+2a)",
    tip: "a = Tp/Tt; for sliding window N: eff = min(1, N/(1+2a)).",
  },
  {
    id: "CN-F3",
    subjectId: "CN",
    shortSubject: "Networks",
    label: "Shannon Channel Capacity",
    formula: "Shannon: C = B log2(1 + SNR)",
    tip: "Convert SNR from dB first: SNR_dB = 10 log10(SNR).",
  },
];

export const EXAM_180_MIN_PLAN: ExamTimeBlock[] = [
  {
    id: "ga",
    label: "General Aptitude",
    minutes: 20,
    questions: "10 Qs (15 marks)",
    color: "#10b981",
    tip: "Collect the easiest 15 marks cleanly first to build momentum.",
  },
  {
    id: "core-1m",
    label: "25 × 1-Mark Core",
    minutes: 40,
    questions: "25 Qs (25 marks)",
    color: "#06b6d4",
    tip: "Fast wins; skip any lengthy calculation on pass 1 and flag for review.",
  },
  {
    id: "core-2m",
    label: "30 × 2-Mark Core",
    minutes: 90,
    questions: "30 Qs (60 marks)",
    color: "#6366f1",
    tip: "Attempt NAT & MSQ 2-markers first (zero negative marking!), then remaining MCQs.",
  },
  {
    id: "review",
    label: "Review & Guard",
    minutes: 30,
    questions: "Flagged + NAT/MSQ check",
    color: "#64748b",
    tip: "Verify units/decimal precision on NATs; attempt educated MCQ guesses only if >=1 option eliminated.",
  },
];

export const ATTEMPT_ORDER_STEPS = [
  "1. GA (20 min)",
  "2. 1-Mark Core (40 min)",
  "3. NAT 2-Markers (Zero Penalty)",
  "4. Remaining 2-Markers (MSQ + MCQ)",
  "5. Review & Edge Attempts (30 min)",
];

export const TOPPER_HABITS: string[] = [
  "Solve the last 10–15 years of PYQs by topic, twice.",
  "Learn concept -> formula -> trap, in that exact order.",
  "Keep an error log; re-solve every wrong answer after a week.",
  "Take full-length mocks in exam timing; analyse the paper, not just the score.",
  "Finish every Tier A topic in a subject before starting Tier B.",
  "Spend 15–30 min of every day on GA; it is the cheapest 15 marks.",
];

/**
 * Maps each of the 74 grouped concepts to concrete official GATE CS syllabus subtopics
 * so the Syllabus section & Subject Hub provide actionable unit-level tracking.
 */
export const SYLLABUS_SUBTOPICS: Record<string, string[]> = {
  // General Aptitude
  "GA-01": ["Tenses & Subject-Verb Agreement", "Articles, Prepositions & Modifiers", "Vocabulary & Idioms", "Sentence Completion"],
  "GA-02": ["Reading Comprehension (Inference/Tone)", "Para-jumbles & Sentence Ordering", "Critical Reasoning & Assumptions"],
  "GA-03": ["Percentages & Ratios", "Profit, Loss & Discounts", "Mixtures & Alligation", "Averages & Partnerships"],
  "GA-04": ["Time, Speed & Distance", "Relative Speed & Trains/Boats", "Time & Work / Pipes & Cisterns"],
  "GA-05": ["Number & Letter Series", "Permutations, Combinations & Basic Probability", "2D/3D Mensuration & Geometry", "Logarithms & Surds"],
  "GA-06": ["Linear & Circular Seating", "Venn Diagrams & Set Reasoning", "Syllogisms & Deductions", "Data Interpretation (Charts/Tables)"],
  "GA-07": ["Paper Folding & Cutting", "Cube/Dice Rotation & Nets", "Mirror/Water Images & 2D Patterns"],

  // Engineering Mathematics
  "EM-08": ["Sample Space & Conditional Probability", "Bayes' Theorem", "Random Variables, Mean, Variance & Expectation"],
  "EM-09": ["Determinants & Matrix Algebra", "Eigenvalues & Eigenvectors", "Trace, Cayley-Hamilton & Diagonalization"],
  "EM-10": ["Rank & Row-Echelon Form", "System of Linear Equations (Ax=b)", "LU Decomposition & Nullity"],
  "EM-11": ["Limits & Indeterminate Forms (L'Hopital)", "Continuity & Differentiability", "Mean Value Theorems (Rolle's, Lagrange)"],
  "EM-12": ["Local Maxima & Minima", "Definite & Indefinite Integrals", "Partial Derivatives & Optimization"],
  "EM-13": ["Uniform & Exponential Distributions", "Binomial & Poisson Distributions", "Normal Distribution & Standard Z-Score"],

  // Discrete Mathematics
  "DM-14": ["Connectivity, Cut-vertices & Bridges", "Planar Graphs & Euler's Formula", "Graph Colouring & Chromatic Number", "Eulerian & Hamiltonian Graphs, Trees & Matching"],
  "DM-15": ["Sum/Product Rule & Stars-and-Bars", "Inclusion-Exclusion Principle (PIE) & Derangements", "Pigeonhole Principle", "Linear Recurrence Relations & Generating Functions"],
  "DM-16": ["Set Operations & Power Sets", "Relation Properties & Equivalence Classes", "Counting Relations & Functions (Injective/Surjective/Bijective)"],
  "DM-17": ["Propositional Logic & Truth Tables", "Normal Forms & Logical Equivalence", "First-Order Predicate Logic & Quantifiers", "Rules of Inference & Validity"],
  "DM-18": ["Partial Orders & Hasse Diagrams", "Maximal/Minimal/Greatest/Least Elements", "Lattices, Bounded/Distributive & Boolean Algebras"],
  "DM-19": ["Group Axioms & Cyclic Groups", "Subgroups, Cosets & Lagrange's Theorem", "Monoids, Semigroups & Homomorphisms"],

  // Digital Logic
  "DL-20": ["Boolean Algebra Laws & Canonical Forms", "2/3/4/5-Variable K-Maps & Don't Cares", "Prime Implicants & Essential Prime Implicants"],
  "DL-21": ["Radix Conversions (Bin/Oct/Hex)", "1's & 2's Complement Arithmetic", "Signed Overflow & Fixed-Point Representation"],
  "DL-22": ["Multiplexers & Demultiplexers", "Decoders, Encoders & Comparators", "Half/Full Adders, Carry-Lookahead & Subtractor"],
  "DL-23": ["SR, JK, D & T Flip-Flops + Excitation Tables", "Ripple & Synchronous Counters (Mod-N, Ring, Johnson)", "Registers & Mealy/Moore Finite State Machines"],
  "DL-24": ["Universal Gates (NAND/NOR Implementations)", "Counting Boolean Functions & Self-Dual Functions", "Gate Propagation Delay & Fan-out"],

  // COA
  "COA-25": ["Direct, Set-Associative & Fully-Associative Mapping", "Tag/Index/Offset Bit Calculations", "Write Policies & Replacement (LRU/FIFO)", "AMAT & Multi-Level Cache Performance"],
  "COA-26": ["Instruction Pipeline Stages & Speedup", "Structural, Data (RAW/WAR/WAW) & Control Hazards", "Forwarding/Bypassing & Stall Cycle Calculation"],
  "COA-27": ["IEEE-754 Single & Double Precision", "Normalized, Subnormal, Inf & NaN", "Booth's Multiplication & Array Multipliers"],
  "COA-28": ["Addressing Modes & Effective Address", "Instruction Formats & Expanding Opcodes", "RISC vs CISC & Register Windows"],
  "COA-29": ["Single-Cycle & Multi-Cycle Datapath", "Hardwired Control Unit", "Horizontal vs Vertical Micro-Programmed Control"],
  "COA-30": ["Programmed I/O vs Interrupt-Driven I/O", "Interrupt Vectors & Daisy Chaining", "DMA Cycle Stealing & Burst Mode"],
  "COA-31": ["Disk Geometry (Tracks, Sectors, Cylinders)", "Seek Time, Rotational Latency & Transfer Time"],

  // Programming & Data Structures
  "PDS-32": ["Pointers, Double Pointers & Pointer Arithmetic", "1D/2D Arrays & Strings in C", "Recursion & Activation Stack Tracing", "Structs, Unions, Storage Classes & Bitwise Ops"],
  "PDS-33": ["Binary Tree Traversals & Reconstruction", "BST Insertion, Deletion & Catalan Counts", "AVL Rotations & Height Bounds", "Binary Heaps & Heapify"],
  "PDS-34": ["Call by Value, Reference & Name", "Static (Lexical) vs Dynamic Scoping", "Tail Recursion & Stack Frame Size"],
  "PDS-35": ["Infix/Postfix/Prefix Evaluation", "Stack Permutations & Monotonic Stack", "Circular Queue & Priority Queue Applications"],
  "PDS-36": ["Singly, Doubly & Circular Linked Lists", "Reversal, Cycle Detection & Merge Operations"],
  "PDS-37": ["Hash Functions & Load Factor", "Separate Chaining vs Open Addressing (Linear/Quadratic/Double)"],
  "PDS-38": ["Asymptotic Cost of DS Operations", "Disjoint Set Union-Find (Path Compression & Rank)", "Graph Representations (Adjacency Matrix vs List)"],

  // Algorithms
  "ALGO-39": ["Big-O, Omega & Theta Asymptotic Notation", "Master Theorem & Extended Master Theorem", "Recursion Trees & Substitution Method"],
  "ALGO-40": ["Binary Search & Ternary/Rotated Variants", "Merge Sort, Quick Sort & Randomized Quick Sort", "Heap Sort, Counting/Radix Sort & Lower Bounds"],
  "ALGO-41": ["BFS, DFS, Edge Classification & Topological Sort", "Shortest Paths: Dijkstra & Bellman-Ford", "All-Pairs: Floyd-Warshall & MST: Prim/Kruskal"],
  "ALGO-42": ["Huffman Coding & Optimal Merge Pattern", "Activity Selection & Fractional Knapsack", "Job Sequencing with Deadlines"],
  "ALGO-43": ["Longest Common Subsequence (LCS)", "0/1 Knapsack & Subset Sum", "Matrix Chain Multiplication & Optimal BST"],
  "ALGO-44": ["Divide & Conquer Recurrences (Strassen, Closest Pair)", "P, NP, NP-Complete & NP-Hard Definitions", "Polynomial-Time Reductions (SAT, 3-SAT, Clique, VC)"],

  // Theory of Computation
  "TOC-45": ["DFA, NFA & Epsilon-NFA Conversions", "Regular Expressions & Arden's Theorem", "DFA State Minimisation & Myhill-Nerode", "Pumping Lemma for Regular Languages"],
  "TOC-46": ["Context-Free Grammars & Ambiguity", "Chomsky Normal Form (CNF) & CYK", "DPDA vs NPDA & Pumping Lemma for CFLs"],
  "TOC-47": ["Chomsky Hierarchy (Reg/DCFL/CFL/CSL/REC/RE)", "Closure Properties Matrix Across All Classes", "Decision Properties (Emptiness, Finiteness, Equivalence)"],
  "TOC-48": ["Turing Machine Variants & Church-Turing Thesis", "Decidable (REC) vs Semi-Decidable (RE) Languages", "Halting Problem, Reductions & Rice's Theorem"],
  "TOC-49": ["Counting Strings of Length N via Matrix/Recurrence", "Minimal String & Complement Language Construction"],

  // Compiler Design
  "CD-50": ["Left Recursion & Left Factoring", "FIRST & FOLLOW Sets", "LL(1) Parsing Table & Conflicts", "LR(0), SLR(1), LALR(1) & CLR(1) Parsing Tables"],
  "CD-51": ["Tokens, Lexemes & Patterns", "Longest-Match Rule & Maximal Munch"],
  "CD-52": ["Parse Trees & Dependency Graphs", "S-Attributed vs L-Attributed Definitions", "Evaluation Order of Semantic Rules"],
  "CD-53": ["Abstract Syntax Trees & DAGs", "Three-Address Code & Static Single Assignment (SSA)", "Basic Blocks, Leaders & Control Flow Graphs"],
  "CD-54": ["Peephole & Loop Optimizations", "Reaching Definitions & Available Expressions", "Live Variable Analysis & Register Allocation (Graph Colouring)"],
  "CD-55": ["Activation Records & Stack Allocation", "Static (Access) Links vs Dynamic (Control) Links"],

  // Operating Systems
  "OS-56": ["Critical Section Requirements", "Peterson's & Test-and-Set Hardware Locks", "Counting/Binary Semaphores & Mutex", "Deadlock/Starvation Analysis in Concurrent Code"],
  "OS-57": ["FCFS, SJF & SRTF", "Round Robin & Priority Scheduling (Aging)", "Multi-Level Feedback Queue & Gantt Averages"],
  "OS-58": ["4 Coffman Conditions", "Resource Allocation Graphs (Single/Multi-Instance)", "Banker's Safety Algorithm & Min Resources Formula"],
  "OS-59": ["Contiguous Allocation & Fragmentation", "Paging, Multi-Level Page Tables & Inverted Tables", "TLB Effective Memory Access Time (EMAT)", "Segmentation + Paging"],
  "OS-60": ["Demand Paging & Effective Access Time", "FIFO (Belady's Anomaly), LRU & Optimal Replacement", "Thrashing & Working-Set Model"],
  "OS-61": ["Indexed Allocation (Unix Inodes) & Max File Size", "FAT & Contiguous/Linked File Systems", "Disk Scheduling: FCFS, SSTF, SCAN, C-SCAN, LOOK"],
  "OS-62": ["Process States & PCB / Context Switch", "fork(), exec(), wait() Process Trees", "User-Level vs Kernel-Level Threads & IPC"],

  // DBMS
  "DBMS-63": ["Attribute Closures (X+) & Candidate Keys", "Canonical Cover (Minimal Cover) of FDs", "1NF, 2NF, 3NF & BCNF Testing", "Lossless-Join & Dependency-Preserving Decomposition"],
  "DBMS-64": ["Joins (Inner, Left/Right/Full Outer, Natural)", "GROUP BY, HAVING & Aggregate Functions", "Correlated/Uncorrelated Subqueries, EXISTS & IN", "Three-Valued Logic (NULL / UNKNOWN)"],
  "DBMS-65": ["ACID Properties & Transaction States", "Conflict & View Serializability (Precedence Graph)", "2PL, Strict 2PL & Timestamp Ordering", "Recoverable, Cascadeless & Strict Schedules"],
  "DBMS-66": ["Selection, Projection, Cartesian Product & Joins", "Division Operator & Set Operations", "Tuple & Domain Relational Calculus", "Query Equivalence & Optimization Rules"],
  "DBMS-67": ["Blocking Factor & Block Count Calculations", "Primary, Clustering & Secondary Indexes", "B-Tree & B+ Tree Order, Keys & Level Counts"],
  "DBMS-68": ["Strong/Weak Entities & Attributes", "Cardinality Ratios & Participation Constraints", "ER-to-Relational Table Reduction Rules"],

  // Computer Networks
  "CN-69": ["Classful vs Classless (CIDR) Addressing", "Subnetting, Supernetting & Host Calculations", "Longest Prefix Match in Routing Tables"],
  "CN-70": ["Stop-and-Wait, Go-Back-N & Selective Repeat", "TCP 3-Way Handshake, Sequence & Ack Numbers", "TCP Congestion Control (Slow Start, AIMD, cwnd)"],
  "CN-71": ["Framing & Byte/Bit Stuffing", "CRC Modulo-2 Division & Hamming Distance/Correction", "CSMA/CD Min Frame Size & Exponential Backoff", "Nyquist & Shannon Channel Capacity"],
  "CN-72": ["Distance Vector (Bellman-Ford) & Count-to-Infinity", "Link State (OSPF / Dijkstra) & Path Vector (BGP)"],
  "CN-73": ["DNS Hierarchy & Iterative/Recursive Queries", "Persistent vs Non-Persistent HTTP RTTs", "SMTP, POP3, IMAP & FTP Control/Data Connections"],
  "CN-74": ["IPv4 Header, Fragmentation & 8-Byte Offset", "ARP, RARP, DHCP, NAT & ICMP", "IPv6 Header Basics & MAC Addressing"],
};
