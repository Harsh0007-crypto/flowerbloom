export interface PetalMessage {
  id: number;
  label: string;
  message: string;
}

export interface BloomConfig {
  siteTitle: string;
  opening: {
    eyebrow: string;
    leadLine: string;
    subLine: string;
    buttonLabel: string;
  };
  petals: PetalMessage[];
  petalPrompt: string;
  surpriseButtonLabel: string;
  envelope: {
    sealPrompt: string;
    letterHeading: string;
    paragraphs: string[];
    closing: string;
    continueButtonLabel: string;
  };
  finalScene: {
    lines: string[];
    subtitle: string;
  };
}

/**
 * BLOOM — JUST FOR YOU
 * Edit any text, petal message, or envelope note below to personalize your gift.
 */
export const bloomConfig: BloomConfig = {
  siteTitle: 'BLOOM — JUST FOR YOU',
  opening: {
    eyebrow: 'A little digital garden',
    leadLine: 'I MADE A LITTLE SOMETHING FOR YOU...',
    subLine: 'SOME THINGS ARE JUST BETTER WHEN THEY BLOOM.',
    buttonLabel: 'GROW SOMETHING BEAUTIFUL',
  },
  petals: [
    {
      id: 1,
      label: 'Petal I',
      message: 'You have a lovely smile.',
    },
    {
      id: 2,
      label: 'Petal II',
      message: 'You make ordinary moments feel special.',
    },
    {
      id: 3,
      label: 'Petal III',
      message: 'Never stop being yourself.',
    },
    {
      id: 4,
      label: 'Petal IV',
      message: 'A little reminder that you deserve happiness.',
    },
    {
      id: 5,
      label: 'Petal V',
      message: 'Keep shining in your own way.',
    },
    {
      id: 6,
      label: 'Petal VI',
      message: 'Hope this made you smile.',
    },
  ],
  petalPrompt: 'Tap each petal to reveal a little note',
  surpriseButtonLabel: "THERE'S A LITTLE MORE...",
  envelope: {
    sealPrompt: 'Tap the envelope to open',
    letterHeading: 'Just for you',
    paragraphs: [
      'Just wanted to create something different for you.',
      'Hope this little flower brings a smile to your day.',
    ],
    closing: 'Stay wonderful. 🌷',
    continueButtonLabel: 'SEE THE FULL BLOOM',
  },
  finalScene: {
    lines: [
      'SOME FLOWERS BLOOM IN GARDENS.',
      'THIS ONE BLOOMED JUST FOR YOU.',
    ],
    subtitle: 'Tap any petal anytime to revisit its note.',
  },
};
