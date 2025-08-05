export const goalOptions = [
  "Write a research paper",
  "Prepare for Upcoming Exams",
  "Build a Study Habit", 
  "Reduce Distractions During Study",
  "Improve Concept Clarity",
  "Finish Pending Assignments"
];

export const timeOptions = [
  { label: "1 hr", value: 1 },
  { label: "2 hr", value: 2 },
  { label: "3 hr", value: 3 },
  { label: "4 hr", value: 4 },
  { label: "5 hr", value: 5 }
];

export const sampleTasks = [
  {
    id: 1,
    title: "Understand the Assignment",
    description: "Lorem Ipsum is simply dummy text of the Lorem Ipsum is simply",
    date: "24 Dec 2025",
    duration: "1 hrs"
  },
  {
    id: 2,
    title: "Understand the Assignment", 
    description: "Lorem Ipsum is simply dummy text of the Lorem Ipsum is simply",
    date: "24 Dec 2025",
    duration: "16 Min"
  }
];

export const researchPaperPhases = [
  {
    id: 1,
    name: "Planning",
    description: "Foundation work - topic selection and initial research",
    color: "#e3f2fd"
  },
  {
    id: 2,
    name: "Research & Structuring", 
    description: "Deep research and organization of ideas",
    color: "#f3e5f5"
  },
  {
    id: 3,
    name: "Writing",
    description: "Creating the actual content of your paper",
    color: "#e8f5e8"
  },
  {
    id: 4,
    name: "Finalizing",
    description: "Polishing, citations, and final preparation",
    color: "#fff3e0"
  }
];

export const researchPaperTemplate = [
  {
    id: 1,
    title: "Choose Your Topic",
    phase: 1,
    subtasks: [
      {
        id: "1a",
        title: "Skim syllabus and assignment prompts for topic ideas",
        timeEstimate: 15,
        unit: "min",
        example: "Review your course syllabus or assignment guidelines to spot key themes or recurring topics. For example, you might see repeated mentions of economic shifts, leading you to explore 'economic impacts of war.'"
      },
      {
        id: "1b", 
        title: "List 3-5 broad topics that interest you",
        timeEstimate: 15,
        unit: "min",
        example: "Brainstorm a few general topics that align with your interests and course focus. For example, jot down ideas like 'climate change,' 'AI in education,' or 'WWII economy.'"
      },
      {
        id: "1c",
        title: "Narrow down to one specific, researchable topic", 
        timeEstimate: 15,
        unit: "min",
        example: "Take your broad topic and narrow it to a specific, researchable question or angle. For instance, refine 'WWII economy' into 'impact of WWII on American women in the workforce.'"
      },
      {
        id: "1d",
        title: "Write a one-sentence version of your topic",
        timeEstimate: 15,
        unit: "min",
        example: "Craft a single clear sentence that captures your intended topic. For example: 'WWII transformed women's roles in the American workforce.'"
      }
    ]
  },
  {
    id: 2,
    title: "Preliminary Research",
    phase: 1,
    subtasks: [
      {
        id: "2a",
        title: "Search for 2 relevant articles using JSTOR/Google Scholar",
        timeEstimate: 15,
        unit: "min",
        example: "Start searching academic databases for 1–2 articles directly related to your topic. For example, use JSTOR to find peer-reviewed articles about women working in factories during WWII."
      },
      {
        id: "2b",
        title: "Skim and summarize each article briefly",
        timeEstimate: 30,
        unit: "min",
        example: "Skim each article to get a sense of its argument, evidence, and relevance to your topic. For instance: 'Article A explains how women replaced male workers in munitions factories during the war.'"
      },
      {
        id: "2c",
        title: "Repeat for 2–3 more sources",
        timeEstimate: 30,
        unit: "min",
        example: "Repeat your research for a few more sources to get a broader perspective. For example: 'Article B focuses on government propaganda encouraging women to work.'"
      },
      {
        id: "2d",
        title: "Take notes on 3 key ideas from your best articles",
        timeEstimate: 30,
        unit: "min",
        example: "From the sources you've read, pull out key facts, quotes, or data that directly support your topic. For example: 'Women comprised 36% of the workforce in 1944 (Smith, 2020).'"
      }
    ]
  },
  {
    id: 3,
    title: "Refine Topic & Thesis",
    phase: 1,
    subtasks: [
      {
        id: "3a",
        title: "List patterns or interesting findings from your notes",
        timeEstimate: 15,
        unit: "min",
        example: "Analyze your research notes to identify patterns or key themes. For instance, you might notice a recurring idea about postwar employment decline for women."
      },
      {
        id: "3b",
        title: "Write 2-3 potential thesis statements",
        timeEstimate: 15,
        unit: "min",
        example: "Draft 2–3 possible thesis statements that make a clear, arguable claim. For example: 'WWII permanently changed women's role in the U.S. economy.'"
      },
      {
        id: "3c",
        title: "Evaluate each thesis for clarity, specificity, and arguability",
        timeEstimate: 15,
        unit: "min",
        example: "Review your thesis drafts and check for clarity, specificity, and whether they can be supported with evidence. For instance: 'Thesis 2 is vague, Thesis 3 is focused and arguable.'"
      },
      {
        id: "3d",
        title: "Choose the strongest one and revise it slightly",
        timeEstimate: 15,
        unit: "min",
        example: "Select the best version and revise it for clarity and strength. For example: 'WWII catalyzed a lasting shift in women's economic participation in the U.S.'"
      }
    ]
  },
  {
    id: 4,
    title: "Create a Detailed Outline",
    phase: 2,
    subtasks: [
      {
        id: "4a",
        title: "Write headers for major sections (Intro, Body, Conclusion)",
        timeEstimate: 15,
        unit: "min",
        example: "Create major section headers like Introduction, Body, and Conclusion to give your paper structure. Example: Introduction → Argument 1 → Counterargument → Conclusion."
      },
      {
        id: "4b",
        title: "List bullet points under each section",
        timeEstimate: 30,
        unit: "min",
        example: "List bullet points or topic sentences under each section to capture your main arguments. Example: Argument 1 — 'Women took over factory jobs previously held by men.'"
      },
      {
        id: "4c",
        title: "Place at least one quote or source under each major argument",
        timeEstimate: 30,
        unit: "min",
        example: "Link each main point to at least one quote or statistic from your sources. For example: 'Rosie the Riveter ads boosted female recruitment by 25%.'"
      },
      {
        id: "4d",
        title: "Review and adjust the flow of your outline",
        timeEstimate: 15,
        unit: "min",
        example: "Review the flow of your outline and make adjustments to improve the logic or progression of ideas. For instance, move your discussion of postwar layoffs after discussing employment gains."
      }
    ]
  },
  {
    id: 5,
    title: "Write the Introduction",
    phase: 3,
    subtasks: [
      {
        id: "5a",
        title: "Draft a hook or attention-grabbing first sentence",
        timeEstimate: 15,
        unit: "min",
        example: "Write an attention-grabbing first line to draw readers in. For example: 'Before WWII, few American women ever set foot on a factory floor.'"
      },
      {
        id: "5b",
        title: "Write 2-3 sentences of background info",
        timeEstimate: 15,
        unit: "min",
        example: "Provide a few background sentences that give context for your topic. For example: 'As men went to war, women filled roles in manufacturing, transport, and administration.'"
      },
      {
        id: "5c",
        title: "Insert key terms or definitions if needed",
        timeEstimate: 15,
        unit: "min",
        example: "Define any key terms or phrases your reader may not understand. For example: 'Rosie the Riveter was a cultural icon symbolizing women in wartime industry.'"
      },
      {
        id: "5d",
        title: "End with your thesis statement",
        timeEstimate: 15,
        unit: "min",
        example: "End your introduction with a clear thesis statement that outlines your main argument. For example: 'WWII redefined women's role in the American labor force permanently.'"
      }
    ]
  },
  {
    id: 6,
    title: "Write the Body Paragraphs",
    phase: 3,
    subtasks: [
      {
        id: "6a",
        title: "Outline one body paragraph (topic sentence + 2 supporting ideas)",
        timeEstimate: 15,
        unit: "min",
        example: "Start each body paragraph with a clear topic sentence that introduces one argument. For example: 'Wartime labor shortages opened industrial jobs to women for the first time.'"
      },
      {
        id: "6b",
        title: "Write a full draft of one paragraph",
        timeEstimate: 30,
        unit: "min",
        example: "Write a full paragraph with facts, examples, and analysis to support your argument. For instance: 'Women earned only 60% of men's wages, but still gained financial independence.'"
      },
      {
        id: "6c",
        title: "Add evidence (quote or stat) and analyze it",
        timeEstimate: 30,
        unit: "min",
        example: "Add a quote, stat, or reference from your sources and explain its significance. Example: 'Smith (2021) notes a 50% rise in female factory workers between 1941–45.'"
      },
      {
        id: "6d",
        title: "Repeat for each paragraph",
        timeEstimate: 45,
        unit: "min",
        example: "Repeat the writing process for your remaining arguments. For example: Argument 2 — postwar decline; Argument 3 — long-term impacts on labor policy."
      }
    ]
  },
  {
    id: 7,
    title: "Address Counterarguments",
    phase: 3,
    subtasks: [
      {
        id: "7a",
        title: "List 2 possible counterarguments",
        timeEstimate: 15,
        unit: "min",
        example: "List opposing views that someone might raise against your thesis. Example: 'Some claim women returned to domestic roles after WWII ended.'"
      },
      {
        id: "7b",
        title: "Find evidence to rebut each",
        timeEstimate: 30,
        unit: "min",
        example: "Find evidence or reasoning to rebut each counterargument. For instance: 'Although layoffs happened, many women stayed in the workforce or re-entered later.'"
      },
      {
        id: "7c",
        title: "Write 2-3 sentences for each rebuttal",
        timeEstimate: 15,
        unit: "min",
        example: "Write a paragraph acknowledging the counterarguments and refuting them clearly. For example: 'While true, the long-term labor trends show increasing female participation.'"
      }
    ]
  },
  {
    id: 8,
    title: "Write the Conclusion",
    phase: 3,
    subtasks: [
      {
        id: "8a",
        title: "Restate your thesis in a new way",
        timeEstimate: 15,
        unit: "min",
        example: "Restate your thesis in a new way to reinforce your central message. Example: 'WWII marked a pivotal point in shaping women's roles in the economy.'"
      },
      {
        id: "8b",
        title: "Summarize your 2-3 main arguments",
        timeEstimate: 15,
        unit: "min",
        example: "Summarize your main points briefly to remind readers of your arguments. For example: 'Factory work, economic independence, and cultural shifts all played a role.'"
      },
      {
        id: "8c",
        title: "Write a closing insight or future direction",
        timeEstimate: 15,
        unit: "min",
        example: "Conclude with a larger insight, implication, or question for future research. For instance: 'The groundwork laid during WWII fueled later feminist movements.'"
      }
    ]
  },
  {
    id: 9,
    title: "Cite Your Sources",
    phase: 4,
    subtasks: [
      {
        id: "9a",
        title: "Use a tool like Zotero or Citation Machine to create bibliography",
        timeEstimate: 30,
        unit: "min",
        example: "Use tools like Zotero or Citation Machine to format your bibliography. For example: Export a citation for 'Smith, J. The Wartime Workforce, 2020.'"
      },
      {
        id: "9b",
        title: "Check in-text citations in your paper",
        timeEstimate: 30,
        unit: "min",
        example: "Review your paper and insert in-text citations where needed. For example: '(Smith, 2020)' after a referenced statistic."
      },
      {
        id: "9c",
        title: "Ensure citation format matches style guide",
        timeEstimate: 15,
        unit: "min",
        example: "Check that your formatting matches the required style (APA, MLA, etc.). For example: MLA requires a hanging indent for each entry."
      }
    ]
  },
  {
    id: 10,
    title: "Proofread and Revise",
    phase: 4,
    subtasks: [
      {
        id: "10a",
        title: "Read your paper out loud to catch errors",
        timeEstimate: 30,
        unit: "min",
        example: "Read your paper aloud slowly to catch grammar mistakes or awkward phrasing. For instance, revise: 'WWII gave rise…' to 'WWII sparked…'"
      },
      {
        id: "10b",
        title: "Fix grammar and awkward phrasing",
        timeEstimate: 30,
        unit: "min",
        example: "Fix common grammar errors like subject-verb agreement, missing punctuation, or incorrect word usage. For example: change 'their' to 'there' in 'put it over their.'"
      },
      {
        id: "10c",
        title: "Check logical flow between paragraphs",
        timeEstimate: 15,
        unit: "min",
        example: "Review how each paragraph transitions to the next to ensure logical flow. Example: 'This shift paved the way for…' bridges two sections."
      }
    ]
  },
  {
    id: 11,
    title: "Final Review and Submission",
    phase: 4,
    subtasks: [
      {
        id: "11a",
        title: "Format title page, margins, and page numbers",
        timeEstimate: 15,
        unit: "min",
        example: "Format your document with correct font, spacing, and headers before submission. For instance: '12-pt font, double-spaced, Times New Roman.'"
      },
      {
        id: "11b",
        title: "Double-check bibliography and citations",
        timeEstimate: 15,
        unit: "min",
        example: "Ensure every source in your bibliography is cited in your paper and vice versa. Example: Check that 'Smith 2020' appears both in-text and in works cited."
      },
      {
        id: "11c",
        title: "Submit according to class instructions",
        timeEstimate: 15,
        unit: "min",
        example: "Submit your paper via the correct platform (e.g., Canvas or email) before the deadline. For example: 'Lastname_ResearchPaper_Final.docx'"
      }
    ]
  }
];