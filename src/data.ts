export type EmissionKey = 'red' | 'green' | 'blue' | 'pink';

export interface EmissionFact {
  formula: string;
  range: string;
  color: string;
  copy: string;
}

export const emissionFacts: Record<EmissionKey, EmissionFact> = {
  red: {
    formula: 'O',
    range: 'POWYŻEJ 200 KM',
    color: '#ff5d82',
    copy: 'W bardzo rozrzedzonej atmosferze tlen atomowy może świecić głęboką czerwienią. Emisja pojawia się zwykle wysoko nad zielonym pasmem.',
  },
  green: {
    formula: 'O',
    range: '100–200 KM',
    color: '#60f2b1',
    copy: 'Najczęstsza zieleń pochodzi od tlenu atomowego. Jest dobrze widoczna tam, gdzie atmosfera nie jest jeszcze zbyt rzadka.',
  },
  blue: {
    formula: 'N₂⁺',
    range: '100–200 KM',
    color: '#789dff',
    copy: 'Zjonizowany azot wnosi chłodne błękity i fiolety. Ich udział rośnie w bardziej energetycznych fragmentach zorzy.',
  },
  pink: {
    formula: 'N₂',
    range: 'PONIŻEJ 100 KM',
    color: '#ff73bc',
    copy: 'Na dolnej krawędzi kurtyny wzbudzony azot tworzy krótkie różowe i purpurowe pasma — często podczas silnych pokazów.',
  },
};

export const chapterLabels = new Map<string, readonly [string, string]>([
  ['borealis', ['01', 'Światło północy']],
  ['kolor', ['02', 'Kolor zorzy']],
  ['australis', ['03', 'Światło południa']],
  ['bieguny', ['04', 'Dwa bieguny']],
]);

export const energyFacts = [
  {
    label: 'SPOKOJNA',
    energy: '.32',
    copy: 'Przy spokojniejszych warunkach owale są węższe i skupione bliżej regionów polarnych.',
  },
  {
    label: 'UMIARKOWANA',
    energy: '.55',
    copy: 'Owale zorzowe otaczają oba bieguny magnetyczne. Przy silniejszej aktywności rozszerzają się ku niższym szerokościom geograficznym.',
  },
  {
    label: 'SILNA',
    energy: '.9',
    copy: 'Silniejsze zaburzenia magnetosfery mogą rozszerzyć owale. Zorza staje się wtedy widoczna dalej od biegunów.',
  },
] as const;
