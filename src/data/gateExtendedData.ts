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

export interface GateSyllabusSection {
  id: string;
  sectionNumber: string;
  title: string;
  subtitle: string;
  topicIds: string[];
}

/**
 * Exact GATE 2027 CS (IIT Madras) Syllabus Section & Topic Learning Order.
 */
export const GATE_2027_SYLLABUS_SECTIONS: GateSyllabusSection[] = [
  {
    id: "SEC-1",
    sectionNumber: "Section 1",
    title: "Engineering Mathematics",
    subtitle: "Discrete Mathematics, Linear Algebra, Calculus, Probability & Statistics",
    topicIds: [
      "DM-17",
      "DM-16",
      "DM-18",
      "DM-19",
      "DM-14",
      "DM-15",
      "EM-10",
      "EM-09",
      "EM-11",
      "EM-12",
      "EM-08",
      "EM-13",
    ],
  },
  {
    id: "SEC-2",
    sectionNumber: "Section 2",
    title: "Digital Logic",
    subtitle: "Boolean algebra & minimization, K-map, combinational, sequential, fixed/floating point",
    topicIds: ["DL-24", "DL-20", "DL-22", "DL-23", "DL-21"],
  },
  {
    id: "SEC-3",
    sectionNumber: "Section 3",
    title: "Computer Organization & Architecture",
    subtitle: "ISA & addressing, ALU, control unit, memory/cache hierarchy, I/O, pipelining",
    topicIds: ["COA-28", "COA-27", "COA-29", "COA-25", "COA-31", "COA-30", "COA-26"],
  },
  {
    id: "SEC-4",
    sectionNumber: "Section 4",
    title: "Programming & Data Structures",
    subtitle: "C programming, recursion, arrays, stacks, queues, linked lists, trees, BST, heaps, graphs",
    topicIds: ["PDS-32", "PDS-34", "PDS-35", "PDS-36", "PDS-33", "PDS-38", "PDS-37"],
  },
  {
    id: "SEC-5",
    sectionNumber: "Section 5",
    title: "Algorithms",
    subtitle: "Asymptotics, searching/sorting, greedy, DP, divide-and-conquer, graph traversals, MST, shortest paths",
    topicIds: ["ALGO-39", "ALGO-40", "ALGO-42", "ALGO-43", "ALGO-44", "ALGO-41"],
  },
  {
    id: "SEC-6",
    sectionNumber: "Section 6",
    title: "Theory of Computation",
    subtitle: "Regular expressions & finite automata, CFG & PDA, pumping lemma, Turing machines & undecidability",
    topicIds: ["TOC-45", "TOC-49", "TOC-46", "TOC-47", "TOC-48"],
  },
  {
    id: "SEC-7",
    sectionNumber: "Section 7",
    title: "Compiler Design",
    subtitle: "Lexical analysis, parsing, SDT, runtime environments, intermediate code, local optimisation & data flow",
    topicIds: ["CD-51", "CD-50", "CD-52", "CD-55", "CD-53", "CD-54"],
  },
  {
    id: "SEC-8",
    sectionNumber: "Section 8",
    title: "Operating System",
    subtitle: "System calls, processes, threads, IPC, concurrency/sync, deadlock, scheduling, memory, virtual memory, file systems",
    topicIds: ["OS-62", "OS-56", "OS-58", "OS-57", "OS-59", "OS-60", "OS-61"],
  },
  {
    id: "SEC-9",
    sectionNumber: "Section 9",
    title: "Databases",
    subtitle: "ER-model, relational algebra & tuple calculus, SQL, integrity & normal forms, indexing (B/B+), transactions",
    topicIds: ["DBMS-68", "DBMS-66", "DBMS-64", "DBMS-63", "DBMS-67", "DBMS-65"],
  },
  {
    id: "SEC-10",
    sectionNumber: "Section 10",
    title: "Computer Networks",
    subtitle: "Layering, switching, data link/MAC/Ethernet, routing (DV/LS), IPv4 fragmentation/CIDR/NAT, TCP/sockets, DNS & HTTP",
    topicIds: ["CN-71", "CN-72", "CN-74", "CN-69", "CN-70", "CN-73"],
  },
  {
    id: "SEC-GA",
    sectionNumber: "General Aptitude",
    title: "General Aptitude (15 Marks)",
    subtitle: "Verbal, Quantitative, Analytical & Spatial Aptitude",
    topicIds: ["GA-01", "GA-02", "GA-03", "GA-04", "GA-05", "GA-06", "GA-07"],
  },
];

/**
 * Maps each of the 74 grouped concepts to concrete official GATE 2027 CS syllabus subtopics
 * in the exact PDF sequence so the Syllabus section, Subject Hub & 60-Day Plan match GATE 2027.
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

  // Section 1: Engineering Mathematics
  "EM-08": ["Random variables", "Mean, median, mode and standard deviation", "Conditional probability and Bayes theorem"],
  "EM-09": ["Eigenvalues and eigenvectors", "Trace, determinant & matrix powers", "Cayley-Hamilton & diagonalization"],
  "EM-10": ["Matrices & determinants", "System of linear equations (Ax=b)", "LU decomposition & rank-nullity"],
  "EM-11": ["Limits", "Continuity and differentiability", "Mean value theorem (Rolle's & Lagrange) & L'Hopital"],
  "EM-12": ["Maxima and minima", "Integration (definite & indefinite)", "Partial derivatives & optimization"],
  "EM-13": ["Uniform distribution", "Normal distribution", "Exponential, Poisson and binomial distributions"],

  // Section 1: Discrete Mathematics
  "DM-14": ["Connectivity, cut-vertices & bridges", "Matching & bipartite graphs", "Colouring & planar Euler bounds"],
  "DM-15": ["Counting (sum/product rule, stars-and-bars, PIE)", "Recurrence relations", "Generating functions & pigeonhole"],
  "DM-16": ["Sets & power sets", "Relations & equivalence classes", "Functions (injective, surjective, bijective & counts)"],
  "DM-17": ["Propositional logic & equivalence", "First order logic & quantifiers", "Rules of inference & validity"],
  "DM-18": ["Partial orders & Hasse diagrams", "Maximal/minimal/greatest/least elements", "Lattices & Boolean algebras"],
  "DM-19": ["Monoids & semigroups", "Groups, subgroups & Lagrange's theorem"],

  // Section 2: Digital Logic
  "DL-20": ["Boolean algebra and minimization – algebraic technique", "Karnaugh map (2/3/4/5-var & don't cares)", "Tabular method (Quine-McCluskey) & prime implicants"],
  "DL-21": ["Number representation (radix & 1's/2's complement)", "Fixed and floating point arithmetic", "Signed overflow detection"],
  "DL-22": ["Combinational circuits: MUX & DEMUX", "Decoders, encoders & comparators", "Adders, subtractors & carry-lookahead"],
  "DL-23": ["Flip-flops (SR, JK, D, T) & excitation tables", "Counters (ripple, synchronous, mod-N, Johnson)", "Registers & finite state machines"],
  "DL-24": ["Logic gates & universal gates (NAND/NOR)", "Counting Boolean functions & self-dual functions", "Gate delay & fan-out"],

  // Section 3: Computer Organization and Architecture
  "COA-25": ["Memory interfacing and hierarchy: performance", "Cache memory mapping (direct, set/fully-associative)", "Write policies, replacement & AMAT"],
  "COA-26": ["Instruction pipelining & speedup", "Pipeline hazards (structural, data, control)", "Forwarding & stall CPI calculations"],
  "COA-27": ["Design of arithmetic and logic unit (ALU)", "Fixed/floating-point IEEE-754 representation", "Booth's multiplication & signed arithmetic"],
  "COA-28": ["Instruction set architecture (ISA) & formats", "Addressing modes & effective address", "Expanding opcodes & RISC vs CISC"],
  "COA-29": ["Single-cycle & multi-cycle datapath", "Design of control unit – hardwired", "Design of control unit – microprogrammed"],
  "COA-30": ["I/O interface & programmed I/O", "Interrupt-driven I/O & daisy chaining", "DMA cycle stealing & burst mode"],
  "COA-31": ["Disk geometry (tracks, sectors, cylinders)", "Seek time, rotational latency & transfer time"],

  // Section 4: Programming and Data Structures
  "PDS-32": ["Programming in C (pointers, arrays, strings, structs)", "Recursion & call stack tracing"],
  "PDS-33": ["Trees & traversals", "Binary search trees (BST) & AVL", "Binary heaps & heapify"],
  "PDS-34": ["Call by value, reference & name", "Static vs dynamic scoping", "Recursion stack frame semantics"],
  "PDS-35": ["Stacks (expressions, monotonic, permutations)", "Queues (circular, priority)"],
  "PDS-36": ["Linked lists (singly, doubly, circular)", "Pointer reversal, cycle detection & merging"],
  "PDS-37": ["Hash functions & load factor", "Collision resolution (chaining & linear/quadratic/double probing)"],
  "PDS-38": ["Graphs representation (adjacency list/matrix)", "Disjoint set union-find & DS operation complexity"],

  // Section 5: Algorithms
  "ALGO-39": ["Asymptotic worst case time and space complexity", "Master theorem & recurrence relations", "Recursion trees & substitution"],
  "ALGO-40": ["Searching (binary search & variants)", "Sorting (merge, quick, heap, counting) & lower bounds"],
  "ALGO-41": ["Graph traversals (BFS, DFS, topological sort)", "Minimum spanning trees (Prim, Kruskal)", "Shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall)"],
  "ALGO-42": ["Greedy design technique", "Huffman coding, activity selection & fractional knapsack"],
  "ALGO-43": ["Dynamic programming (LCS, 0/1 knapsack)", "Matrix chain multiplication & optimal substructure"],
  "ALGO-44": ["Divide-and-conquer paradigm", "P, NP, NP-completeness & polynomial reductions"],

  // Section 6: Theory of Computation
  "TOC-45": ["Regular expressions", "Finite automata (DFA, NFA, epsilon-NFA)", "State minimisation & equivalence"],
  "TOC-46": ["Context-free grammars & ambiguity", "Push-down automata (DPDA vs NPDA)", "Chomsky normal form (CNF)"],
  "TOC-47": ["Regular and context-free languages", "Pumping lemma (regular & CFL)", "Closure properties across language classes"],
  "TOC-48": ["Turing machines & variants", "Decidable vs semi-decidable languages", "Undecidability, halting problem & Rice's theorem"],
  "TOC-49": ["Counting strings of length N", "Language construction & minimal string"],

  // Section 7: Compiler Design
  "CD-50": ["Parsing: FIRST/FOLLOW & LL(1)", "Bottom-up LR(0), SLR, LALR & CLR(1) conflicts"],
  "CD-51": ["Lexical analysis", "Tokenisation & longest-match rule"],
  "CD-52": ["Syntax-directed translation (SDT)", "S-attributed & L-attributed definitions"],
  "CD-53": ["Intermediate code generation (3-address code, DAG, SSA)", "Basic blocks, leaders & control flow graphs"],
  "CD-54": ["Local optimisation", "Data flow analyses: constant propagation & common sub-expression elimination", "Liveness analysis & register allocation"],
  "CD-55": ["Runtime environments", "Activation records, access & control links"],

  // Section 8: Operating System
  "OS-56": ["Concurrency and synchronization", "Critical section, mutex & semaphores", "Peterson's & hardware locks"],
  "OS-57": ["CPU scheduling (FCFS, SJF, SRTF, RR, priority)", "I/O scheduling & turnaround/waiting times"],
  "OS-58": ["Deadlock conditions & resource allocation graphs", "Deadlock avoidance (Banker's algorithm) & min resources"],
  "OS-59": ["Memory management (paging, multi-level tables)", "TLB effective access time (EMAT) & segmentation"],
  "OS-60": ["Virtual memory & demand paging", "Page replacement (FIFO, LRU, Optimal, Belady's) & thrashing"],
  "OS-61": ["File systems (inodes, FAT, allocation)", "Disk scheduling (SSTF, SCAN, C-SCAN)"],
  "OS-62": ["System calls & fork()/exec()", "Processes & threads", "Inter-process communication (IPC)"],

  // Section 9: Databases
  "DBMS-63": ["Integrity constraints & candidate keys", "Functional dependencies & canonical cover", "Normal forms (1NF, 2NF, 3NF, BCNF) & decomposition"],
  "DBMS-64": ["SQL queries (joins, GROUP BY, HAVING)", "Nested/correlated subqueries & NULL semantics"],
  "DBMS-65": ["Transactions (ACID & serializability)", "Concurrency control (2PL, strict 2PL, timestamp ordering)"],
  "DBMS-66": ["Relational model & relational algebra", "Tuple calculus & query equivalence"],
  "DBMS-67": ["File organization & blocking factor", "Indexing (primary, clustering, secondary, B and B+ trees)"],
  "DBMS-68": ["ER-model (entities, relationships, cardinality)", "ER-to-relational table mapping"],

  // Section 10: Computer Networks
  "CN-69": ["CIDR notation & IP addressing", "Subnetting, supernetting & longest-prefix match"],
  "CN-70": ["TCP flow control & sliding window (GBN/SR)", "TCP congestion control (slow start, AIMD)", "Socket API & 3-way handshake"],
  "CN-71": ["Principles of layering & basics of switching (circuit, packet, virtual circuit)", "Performance metrics (delay, throughput, capacity)", "Data link layer: error detection (CRC, Hamming)", "Medium Access Control (CSMA/CD) & Ethernet"],
  "CN-72": ["Distance vector routing (Bellman-Ford, count-to-infinity)", "Link state routing (OSPF / Dijkstra)"],
  "CN-73": ["DNS hierarchy & resolution", "HTTP (persistent vs non-persistent) & application protocols"],
  "CN-74": ["IPv4 fragmentation & header offsets", "Network Address Translation (NAT), ARP & ICMP"],
};
