export type DynamicRecord = Record<string, unknown>;

export interface ParseErrorDetail {
  message: string;
  lineNumber: number | null;
}

export type TokenType =
  | "LBRACKET"
  | "RBRACKET"
  | "LBRACE"
  | "RBRACE"
  | "COLON"
  | "COMMA"
  | "STRING"
  | "NUMBER"
  | "BOOLEAN"
  | "NULL"
  | "IDENTIFIER";

export interface Token {
  type: TokenType;
  value: string;
  line: number;
}

export interface ThemeColors {
  bgMain: string;
  bgPanel: string;
  bgInput: string;
  border: string;
  primary: string;
  primaryHover: string;
  accent: string;
  textMain: string;
  textMuted: string;
  codeText: string;
}

export interface ThemePalette {
  id: string;
  name: string;
  category: "Dark" | "Cold" | "Nature" | "Popular" | "Custom";
  preview: [string, string, string, string];
  colors: ThemeColors;
}

export const DEFAULT_CODE = `// Route-6 consumer reading list with phase from 402_2.docx (3 records)
const apiRecords =[
  {
    "id": 1001,
    "title": "Jurassic Park",
    "year": 1993,
    "runningTime": "2h 7m",
    "description": "A pragmatic paleontologist touring an almost complete theme park on an island in Central America is tasked with protecting a couple of kids after a power failure causes the park's cloned dinosaurs to run loose.",
    "genre": [
      "Adventure",
      "Action",
      "Sci-Fi"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/jurassic-park.jpg",
    "slug": "jurassic-park"
  },
  {
    "id": 1002,
    "title": "Ferris Bueller's Day Off",
    "year": 1986,
    "runningTime": "1h 43m",
    "description": "A high school wise guy is determined to have a day off from school, despite what the Principal thinks of that.",
    "genre": [
      "Comedy"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/ferris-buellers-day-off.jpg",
    "slug": "ferris-buellers-day-off"
  },
  {
    "id": 1003,
    "title": "The Matrix",
    "year": 1999,
    "runningTime": "2h 16m",
    "description": "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth - the life he knows is the elaborate deception of an evil cyber-intelligence.",
    "genre": [
      "Action",
      "Sci-Fi"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-matrix.jpg",
    "slug": "the-matrix"
  },
  {
    "id": 1004,
    "title": "Ocean's Eleven",
    "year": 2001,
    "runningTime": "1h 56m",
    "description": "Danny Ocean and his ten accomplices plan to rob three Las Vegas casinos simultaneously.",
    "genre": [
      "Crime",
      "Thriller"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/oceans-eleven.jpg",
    "slug": "oceans-eleven"
  },
  {
    "id": 1005,
    "title": "The Fate of the Furious",
    "year": 2017,
    "runningTime": "2h 16m",
    "description": "When a mysterious woman seduces Dominic Toretto into the world of terrorism and a betrayal of those closest to him, the crew face trials that will test them as never before.",
    "genre": [
      "Action",
      "Crime",
      "Thriller"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-fate-of-the-furious.jpg",
    "slug": "the-fate-of-the-furious"
  },
  {
    "id": 1006,
    "title": "JFK",
    "year": 1991,
    "runningTime": "3h 26m",
    "description": "New Orleans District Attorney Jim Garrison discovers there's more to the Kennedy assassination than the official story.",
    "genre": [
      "Drama",
      "History",
      "Thriller"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/jfk.jpg",
    "slug": "jfk"
  },
  {
    "id": 1007,
    "title": "The Lord of the Rings: The Fellowship of the Ring",
    "year": 2001,
    "runningTime": "2h 58m",
    "description": "A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.",
    "genre": [
      "Adventure",
      "Drama",
      "Fantasy"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-fellowship-of-the-ring.jpg",
    "slug": "the-fellowship-of-the-ring"
  },
  {
    "id": 1008,
    "title": "No Time to Die",
    "year": 2021,
    "runningTime": "2h 43m",
    "description": "James Bond has left active service. His peace is short-lived when Felix Leiter, an old friend from the CIA, turns up asking for help, leading Bond onto the trail of a mysterious villain armed with dangerous new technology.",
    "genre": [
      "Action",
      "Adventure",
      "Thriller"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/no-time-to-die.jpg",
    "slug": "no-time-to-die"
  },
  {
    "id": 1009,
    "title": "The Godfather",
    "year": 1973,
    "runningTime": "2h 55m",
    "description": "The aging patriarch of an organized crime dynasty in postwar New York City transfers control of his clandestine empire to his reluctant youngest son.",
    "genre": [
      "Crime",
      "Drama"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-godfather.jpg",
    "slug": "the-godfather"
  },
  {
    "id": 1010,
    "title": "Rocky",
    "year": 1976,
    "runningTime": "2h",
    "description": "A small-time Philadelphia boxer gets a supremely rare chance to fight the world heavyweight champion in a bout in which he strives to go the distance for his self-respect.",
    "genre": [
      "Drama",
      "Sport"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/rocky.jpg",
    "slug": "rocky"
  },
  {
    "id": 1011,
    "title": "Spider-Man: No Way Home",
    "year": 2021,
    "runningTime": "2h 30m",
    "description": "With Spider-Man's identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man.",
    "genre": [
      "Action",
      "Adventure",
      "Fantasy"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/spider-man-no-way-home.jpg",
    "slug": "spider-man-no-way-home"
  },
  {
    "id": 1012,
    "title": "Terminator 2: Judgment Day",
    "year": 1991,
    "runningTime": "2h 17m",
    "description": "A cyborg, identical to the one who failed to kill Sarah Connor, must now protect her ten-year-old son John from a more advanced and powerful cyborg.",
    "genre": [
      "Action",
      "Sci-Fi"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/terminator-2-judgment-day.jpg",
    "slug": "terminator-2-judgment-day"
  },
  {
    "id": 1013,
    "title": "The Exorcist",
    "year": 1973,
    "runningTime": "2h 20m",
    "description": "When a 12-year-old girl is possessed by a mysterious entity, her mother seeks the help of two priests to save her.",
    "genre": [
      "Horror"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-exorcist.jpg",
    "slug": "the-exorcist"
  },
  {
    "id": 1014,
    "title": "Superman",
    "year": 2025,
    "runningTime": "2h 9m",
    "description": "Superman must reconcile his alien Kryptonian heritage with his human upbringing as reporter Clark Kent. As the embodiment of truth, justice and the human way he soon finds himself in a world that views these as old-fashioned.",
    "genre": [
      "Action",
      "Adventure",
      "Sci-Fi"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/superman.jpg",
    "slug": "superman"
  },
  {
    "id": 1015,
    "title": "My Cousin Vinny",
    "year": 1992,
    "runningTime": "2h",
    "description": "Two New Yorkers accused of murder in rural Alabama while on their way back to college call in the help of one of their cousins, a loudmouth lawyer with no trial experience.",
    "genre": [
      "Comedy",
      "Crime"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/my-cousin-vinny.jpg",
    "slug": "my-cousin-vinny"
  },
  {
    "id": 1016,
    "title": "The Lion King",
    "year": 1994,
    "runningTime": "1h 28m",
    "description": "Lion prince Simba and his father are targeted by his bitter uncle, who wants to ascend the throne himself.",
    "genre": [
      "Animation",
      "Adventure",
      "Drama"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-lion-king.jpg",
    "slug": "the-lion-king"
  },
  {
    "id": 1017,
    "title": "Gone in 60 Seconds",
    "year": 2000,
    "runningTime": "1h 58m",
    "description": "A retired master car thief must come back to the industry and steal fifty cars with his crew in one night to save his brother's life.",
    "genre": [
      "Action",
      "Crime",
      "Thriller"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/gone-in-60-seconds.jpg",
    "slug": "gone-in-60-seconds"
  },
  {
    "id": 1018,
    "title": "Titanic",
    "year": 1999,
    "runningTime": "3h 14m",
    "description": "A seventeen-year-old aristocrat falls in love with a kind but poor artist aboard the luxurious, ill-fated R.M.S. Titanic.",
    "genre": [
      "Drama",
      "Romance"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/titanic.jpg",
    "slug": "titanic"
  },
  {
    "id": 1019,
    "title": "Avengers: Infinity War",
    "year": 2018,
    "runningTime": "2h 29m",
    "description": "The Avengers and their allies must be willing to sacrifice all in an attempt to defeat the powerful Thanos before his blitz of devastation and ruin puts an end to the universe.",
    "genre": [
      "Action",
      "Adventure",
      "Fantasy"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/avengers-infinity-war.jpg",
    "slug": "avengers-infinity-war"
  },
  {
    "id": 1020,
    "title": "Robocop",
    "year": 1987,
    "runningTime": "1h 42m",
    "description": "In a dystopic and crime-ridden Detroit, a terminally wounded cop returns to the force as a powerful cyborg haunted by submerged memories.",
    "genre": [
      "Action",
      "Crime",
      "Sci-Fi"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/robocop.jpg",
    "slug": "robocop"
  },
  {
    "id": 1021,
    "title": "The Grand Budapest Hotel",
    "year": 2014,
    "runningTime": "1h 39m",
    "description": "A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy in the hotel's glorious years under an exceptional concierge.",
    "genre": [
      "Comedy",
      "Adventure",
      "Crime"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-grand-budapest-hotel.jpg",
    "slug": "the-grand-budapest-hotel"
  },
  {
    "id": 1022,
    "title": "The Batman",
    "year": 2022,
    "runningTime": "2h 59m",
    "description": "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption and question his family's involvement.",
    "genre": [
      "Action",
      "Crime",
      "Drama"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-batman.jpg",
    "slug": "the-batman"
  },
  {
    "id": 1023,
    "title": "The Remains of the Day",
    "year": 1993,
    "runningTime": "2h 14m",
    "description": "A butler who sacrificed body and soul to service in the years leading up to World War II realizes too late how misguided his loyalty was to his lordly employer.",
    "genre": [
      "Drama",
      "Romance"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-remains-of-the-day.jpg",
    "slug": "the-remains-of-the-day"
  },
  {
    "id": 1024,
    "title": "The Shining",
    "year": 1980,
    "runningTime": "2h 26m",
    "description": "A family heads to an isolated hotel for the winter where a sinister presence influences the father into violence, while his psychic son sees horrific forebodings from both past and future.",
    "genre": [
      "Drama",
      "Horror"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-shining.jpg",
    "slug": "the-shining"
  },
  {
    "id": 1025,
    "title": "Star Wars Episode III: Revenge of the Sith",
    "year": 2005,
    "runningTime": "2h 26m",
    "description": "Three years into the Clone Wars, the Jedi rescue Palpatine from Count Dooku. As Obi-Wan pursues a new threat, Anakin acts as a double agent between the Jedi Council and Palpatine and is lured into a sinister plan to rule the galaxy.",
    "genre": [
      "Action",
      "Adventure",
      "Fantasy"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/revenge-of-the-sith.jpg",
    "slug": "revenge-of-the-sith"
  },
  {
    "id": 1026,
    "title": "Casablanca",
    "year": 1942,
    "runningTime": "1h 42m",
    "description": "A cynical expatriate American cafe owner struggles to decide whether or not to help his former lover and her fugitive husband escape the Nazis in French Morocco.",
    "genre": [
      "Drama",
      "Romance",
      "War"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/casablanca.jpg",
    "slug": "casablanca"
  },
  {
    "id": 1027,
    "title": "Back to the Future",
    "year": 1985,
    "runningTime": "1h 56m",
    "description": "Marty McFly, a 17-year-old high school student, is accidentally sent 30 years into the past in a time-traveling DeLorean invented by his close friend, the maverick scientist Doc Brown.",
    "genre": [
      "Adventure",
      "Comedy",
      "Sci-Fi"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/back-to-the-future.jpg",
    "slug": "back-to-the-future"
  },
  {
    "id": 1028,
    "title": "The Others",
    "year": 2001,
    "runningTime": "1h 41m",
    "description": "A woman who lives in her darkened old family house with her two photosensitive children becomes convinced that the home is haunted.",
    "genre": [
      "Horror",
      "Mystery",
      "Thriller"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-others.jpg",
    "slug": "the-others"
  },
  {
    "id": 1029,
    "title": "Toy Story 3",
    "year": 2010,
    "runningTime": "1h 43m",
    "description": "The toys are mistakenly delivered to a day-care center instead of the attic right before Andy leaves for college, and it's up to Woody to convince the other toys that they weren't abandoned and to return home.",
    "genre": [
      "Animation",
      "Adventure",
      "Comedy"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/toy-story-3.jpg",
    "slug": "toy-story-3"
  },
  {
    "id": 1030,
    "title": "The Devil Wears Prada",
    "year": 2006,
    "runningTime": "1h 49m",
    "description": "A smart but sensible new graduate lands a job as an assistant to Miranda Priestly, the demanding editor-in-chief of a high fashion magazine.",
    "genre": [
      "Comedy",
      "Drama"
    ],
    "poster": "https://raw.githubusercontent.com/mrspecht/media/main/img/the-devil-wears-prada.jpg",
    "slug": "the-devil-wears-prada"
  }
]`;

export const COLOR_PALETTES: ThemePalette[] = [
  {
    id: "forest-teal",
    name: "Forest Mint Teal",
    category: "Dark",
    preview: ["#182622", "#1F302B", "#146653", "#64C8B4"],
    colors: {
      bgMain: "#182622",
      bgPanel: "#1F302B",
      bgInput: "#14201C",
      border: "#2C423B",
      primary: "#146653",
      primaryHover: "#197B64",
      accent: "#64C8B4",
      textMain: "#F0F9F6",
      textMuted: "#84A399",
      codeText: "#7CE0CC",
    },
  },
  {
    id: "midnight-cyan",
    name: "Midnight Teal Cyan",
    category: "Cold",
    preview: ["#040D12", "#183D3D", "#5C8374", "#93B1A6"],
    colors: {
      bgMain: "#040D12",
      bgPanel: "#0B1B21",
      bgInput: "#061217",
      border: "#183D3D",
      primary: "#183D3D",
      primaryHover: "#225353",
      accent: "#93B1A6",
      textMain: "#EAF4F1",
      textMuted: "#7FA195",
      codeText: "#A8D5C5",
    },
  },
  {
    id: "abyss-aqua",
    name: "Abyss Navy Aqua",
    category: "Cold",
    preview: ["#070F2B", "#1B1A55", "#3B526B", "#53B8BB"],
    colors: {
      bgMain: "#070F2B",
      bgPanel: "#10193A",
      bgInput: "#09122E",
      border: "#23315E",
      primary: "#284B63",
      primaryHover: "#356280",
      accent: "#53B8BB",
      textMain: "#F1F6FA",
      textMuted: "#8B9EC2",
      codeText: "#6CE5E8",
    },
  },
  {
    id: "crimson-noir",
    name: "Crimson Velvet Noir",
    category: "Dark",
    preview: ["#09122C", "#872341", "#BE3144", "#E17564"],
    colors: {
      bgMain: "#09122C",
      bgPanel: "#131C3A",
      bgInput: "#0C1530",
      border: "#362549",
      primary: "#872341",
      primaryHover: "#A32B4F",
      accent: "#E17564",
      textMain: "#FDF2F4",
      textMuted: "#A69BB8",
      codeText: "#F29F8F",
    },
  },
  {
    id: "olive-earth",
    name: "Olive Moss Gold",
    category: "Nature",
    preview: ["#1A2417", "#2C3927", "#7D6B2D", "#C8C582"],
    colors: {
      bgMain: "#1A2417",
      bgPanel: "#243020",
      bgInput: "#161F13",
      border: "#3A4B34",
      primary: "#6E5E24",
      primaryHover: "#87742E",
      accent: "#C8C582",
      textMain: "#F6F7EE",
      textMuted: "#9BAE93",
      codeText: "#DEDB96",
    },
  },
  {
    id: "royal-plum",
    name: "Royal Plum Rose",
    category: "Popular",
    preview: ["#1A1230", "#4A2759", "#8E285F", "#C7366D"],
    colors: {
      bgMain: "#17112B",
      bgPanel: "#231A3E",
      bgInput: "#120D22",
      border: "#3D2B63",
      primary: "#8E285F",
      primaryHover: "#AD3375",
      accent: "#E36897",
      textMain: "#FAF2F7",
      textMuted: "#A996C4",
      codeText: "#F48FB6",
    },
  },
  {
    id: "slate-sand",
    name: "Obsidian Slate Sand",
    category: "Dark",
    preview: ["#1A1D24", "#2C303A", "#7B6B59", "#CFC4B0"],
    colors: {
      bgMain: "#181B22",
      bgPanel: "#222630",
      bgInput: "#13161C",
      border: "#363C4A",
      primary: "#6D5E4E",
      primaryHover: "#857360",
      accent: "#CFC4B0",
      textMain: "#F5F3EF",
      textMuted: "#9BA1B0",
      codeText: "#E2D7C3",
    },
  },
  {
    id: "deep-indigo-berry",
    name: "Indigo Berry Dusk",
    category: "Cold",
    preview: ["#121A3A", "#3B285C", "#7B2859", "#C93B6B"],
    colors: {
      bgMain: "#10162F",
      bgPanel: "#1B2345",
      bgInput: "#0B1024",
      border: "#313B6B",
      primary: "#7B2859",
      primaryHover: "#96326E",
      accent: "#E25B89",
      textMain: "#F7F4FC",
      textMuted: "#9DA4C9",
      codeText: "#F28AB0",
    },
  },
  {
    id: "emerald-canopy",
    name: "Emerald Canopy Leaf",
    category: "Nature",
    preview: ["#102419", "#284B36", "#4F7C59", "#B7D89E"],
    colors: {
      bgMain: "#0F2117",
      bgPanel: "#193324",
      bgInput: "#0A1710",
      border: "#2B4F39",
      primary: "#2F6846",
      primaryHover: "#3B8057",
      accent: "#B7D89E",
      textMain: "#F1F8F3",
      textMuted: "#8FB39C",
      codeText: "#C7E6B0",
    },
  },
  {
    id: "sunset-terracotta",
    name: "Terracotta Amber Clay",
    category: "Nature",
    preview: ["#241610", "#4A2718", "#B55424", "#E59A4C"],
    colors: {
      bgMain: "#21140E",
      bgPanel: "#301E16",
      bgInput: "#170E0A",
      border: "#4D3226",
      primary: "#B55424",
      primaryHover: "#D1632C",
      accent: "#E59A4C",
      textMain: "#FDF6F0",
      textMuted: "#BFA292",
      codeText: "#F2B36D",
    },
  },
  {
    id: "frost-lagoon",
    name: "Frost Lagoon Blue",
    category: "Cold",
    preview: ["#0B1E2D", "#153B52", "#2D7A9C", "#7AD3E8"],
    colors: {
      bgMain: "#0A1926",
      bgPanel: "#12293D",
      bgInput: "#07121C",
      border: "#224663",
      primary: "#236887",
      primaryHover: "#2D80A6",
      accent: "#7AD3E8",
      textMain: "#F0F9FC",
      textMuted: "#8EB2C7",
      codeText: "#97E0F2",
    },
  },
  {
    id: "velvet-charcoal-rose",
    name: "Charcoal Rose Wine",
    category: "Dark",
    preview: ["#171418", "#2B2229", "#6E263D", "#C44569"],
    colors: {
      bgMain: "#151216",
      bgPanel: "#221C23",
      bgInput: "#0E0C0F",
      border: "#3B2F3C",
      primary: "#7D2944",
      primaryHover: "#993354",
      accent: "#D95B7E",
      textMain: "#FAF3F6",
      textMuted: "#A99AA8",
      codeText: "#EB82A0",
    },
  },
  {
    id: "golden-meadow",
    name: "Golden Meadow Moss",
    category: "Popular",
    preview: ["#1B2114", "#364223", "#8E872B", "#D8C85A"],
    colors: {
      bgMain: "#181E12",
      bgPanel: "#242D1B",
      bgInput: "#11160C",
      border: "#3B472B",
      primary: "#7A7322",
      primaryHover: "#948B2A",
      accent: "#D8C85A",
      textMain: "#F8F8EE",
      textMuted: "#A2AD93",
      codeText: "#E5D773",
    },
  },
  {
    id: "sage-cream-light",
    name: "Sage & Cream (Light)",
    category: "Nature",
    preview: ["#F1F0E4", "#E2E1D0", "#5F6F42", "#3B4727"],
    colors: {
      bgMain: "#F3F2E8",
      bgPanel: "#FFFFFF",
      bgInput: "#EAE9DC",
      border: "#D2D0BE",
      primary: "#4E5D34",
      primaryHover: "#3D4928",
      accent: "#5F6F42",
      textMain: "#1E2614",
      textMuted: "#5E694E",
      codeText: "#2F4A1E",
    },
  },
  {
    id: "warm-amber-light",
    name: "Warm Cream Amber (Light)",
    category: "Popular",
    preview: ["#FDF3E7", "#F7E6D2", "#D66824", "#26150A"],
    colors: {
      bgMain: "#FCF4EA",
      bgPanel: "#FFFFFF",
      bgInput: "#F5E8D8",
      border: "#E3CEB4",
      primary: "#C85A17",
      primaryHover: "#A84910",
      accent: "#D97724",
      textMain: "#26150A",
      textMuted: "#785A44",
      codeText: "#9E3E0B",
    },
  },
];

export const DEFAULT_CUSTOM_PALETTE: ThemePalette = {
  id: "custom-user",
  name: "My Custom Theme",
  category: "Custom",
  preview: ["#0F172A", "#1E293B", "#0284C7", "#38BDF8"],
  colors: {
    bgMain: "#0F172A",
    bgPanel: "#1E293B",
    bgInput: "#0B1120",
    border: "#334155",
    primary: "#0284C7",
    primaryHover: "#0369A1",
    accent: "#38BDF8",
    textMain: "#F8FAFC",
    textMuted: "#94A3B8",
    codeText: "#7DD3FC",
  },
};
