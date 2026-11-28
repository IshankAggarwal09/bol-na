// Hardcoded state machine for the manager scenario
export const managerScenario = {
  id: "manager",
  title: "Ask your strict manager for a deadline extension",
  difficulty: "Hard",
  duration: "2 min",
  turns: [
    {
      aiLine: "You already took leave last month. Why exactly do you need an extension now?",
      keywords: ["medical", "emergency", "certificate", "doctor", "health"],
    },
    {
      aiLine: "Medical reasons? Do you have a doctor's certificate to show me?",
      keywords: ["yes", "have", "bring", "submit", "tomorrow", "send"],
    },
    {
      aiLine: "Fine. I will give you one extra day. But this cannot become a habit, understood?",
      keywords: [],
    },
  ],
};

export const allScenarios = [
  {
    id: "manager",
    title: "Ask your strict manager for a deadline extension",
    difficulty: "Hard",
    duration: "2 min",
    turnsCount: 3,
    available: true,
  },
  {
    id: "landlord",
    title: "Negotiate rent with a stubborn landlord",
    difficulty: "Hard",
    duration: "2 min",
    turnsCount: 3,
    available: false,
  },
  {
    id: "meeting",
    title: "Speak up in a meeting where seniors are dominating",
    difficulty: "Moderate",
    duration: "2 min",
    turnsCount: 3,
    available: false,
  },
];
