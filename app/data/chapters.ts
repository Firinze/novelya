export interface Chapter {
  id: number;
  number: number;
  title: string;
  volume: string;
  read: boolean;
  locked: boolean;
  date: string;
}

export interface Volume {
  name: string;
  chapters: Chapter[];
}

export const sampleVolumes: Volume[] = [
  {
    name: 'Volume 1: The Weakest Hunter',
    chapters: Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      number: i + 1,
      title: i === 0 ? 'Prologue' : `Chapter ${i + 1}`,
      volume: 'Volume 1',
      read: i < 20,
      locked: false,
      date: '2021-03-15',
    })),
  },
  {
    name: 'Volume 2: The Dungeon',
    chapters: Array.from({ length: 40 }, (_, i) => ({
      id: i + 31,
      number: i + 31,
      title: `Chapter ${i + 31}`,
      volume: 'Volume 2',
      read: i < 15,
      locked: false,
      date: '2021-06-20',
    })),
  },
  {
    name: 'Volume 3: The Rise',
    chapters: Array.from({ length: 50 }, (_, i) => ({
      id: i + 71,
      number: i + 71,
      title: `Chapter ${i + 71}`,
      volume: 'Volume 3',
      read: false,
      locked: i > 30,
      date: '2021-10-10',
    })),
  },
  {
    name: 'Volume 4: The Shadow Monarch',
    chapters: Array.from({ length: 60 }, (_, i) => ({
      id: i + 121,
      number: i + 121,
      title: `Chapter ${i + 121}`,
      volume: 'Volume 4',
      read: false,
      locked: true,
      date: '2022-02-05',
    })),
  },
];
