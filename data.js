// Everything the needle knows. Scores run from 0 to 100 and are planning judgement, not official figures.
// Months run from January to December.

const QUESTIONS = {
  type: {
    title: "What are we making?",
    options: [
      ["conference", "Conference", "Name badges, coffee, a stage"],
      ["incentive", "Incentive trip", "A thank you with luggage"],
      ["retreat", "Leadership retreat", "Few people, big talks, good socks"],
      ["congress", "Congress", "Many days, many rooms, many lanyards"],
      ["launch", "Product launch", "One moment that has to land"],
      ["board", "Board meeting", "Short, quiet, exact"]
    ]
  },
  boat: {
    title: "Pick a boat.",
    sub: "It says a lot about how your group likes to travel.",
    options: [
      ["longship", "The longship", "Everybody on board, everybody rowing"],
      ["rib", "The speedboat", "Small, fast, somebody will scream"],
      ["cutter", "The fishing cutter", "Slow, honest, smells of coffee"],
      ["expedition", "The expedition ship", "Far. Then a bit further"]
    ]
  },
  treasure: {
    title: "What are they really coming for?",
    options: [
      ["energy", "Engineers and big machines", "Energy, technology, how things are made"],
      ["fjord", "The fjord", "The postcard, but with wind in it"],
      ["aurora", "The Arctic", "Strange light, big silence"],
      ["alpine", "The mountains", "Cold air, tired legs, sauna"],
      ["coast", "Islands and boats", "Warm rocks, shellfish, salt in the hair"],
      ["culture", "Music, food, old walls", "A city evening with a story in it"]
    ]
  },
  hall: {
    title: "Where is the last dinner?",
    options: [
      ["modern", "Glass and timber", "New building, good sound, proper kitchen"],
      ["wharf", "An old wharf", "Crooked floors and three hundred years of stories"],
      ["rorbu", "A fishing cabin", "One long table, sea under the floor"],
      ["salon", "An Art Nouveau room", "Turrets, sea light, everybody dressed up"]
    ]
  },
  must: {
    title: "Does anything beat everything else?",
    sub: "Pick as many as you like, or none.",
    options: [
      ["reach", "Easy to reach", "Direct flights, short transfers"],
      ["step", "Step-free", "Everybody can join everything"],
      ["foot", "A small footprint", "Shorter drives, fewer extra flights"],
      ["price", "Kind to the budget", "Norway, with the brakes on"],
      ["rare", "Nobody has been", "Something to talk about for years"]
    ]
  }
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const PLACES = [
  {
    id: "oslo", name: "Oslo", where: "The capital",
    line: "The easy one. Everybody lands here anyway.",
    warm: "Up the marble roof of the opera house at sunset, then dinner by the fjord.",
    cold: "A floating sauna next to the opera house, a jump in the fjord, and dinner with pink cheeks.", coldMonths: [10, 11, 0, 1, 2],
    catch: "It is a city break with a fjord attached. Plan one evening nobody saw coming.",
    sweet: 400, max: 2500, nights: 1, reach: 98, step: 96, foot: 92, rare: 40, price: 3,
    month: [70, 70, 72, 78, 90, 94, 88, 92, 90, 82, 72, 84],
    type: { conference: 96, incentive: 62, retreat: 58, congress: 95, launch: 92, board: 90 },
    boat: { longship: 96, rib: 52, cutter: 52, expedition: 28 },
    treasure: { energy: 72, fjord: 58, aurora: 6, alpine: 42, coast: 50, culture: 96 },
    hall: { modern: 97, wharf: 60, rorbu: 20, salon: 58 }
  },
  {
    id: "bergen", name: "Bergen", where: "The west coast",
    line: "Seven mountains, one old wharf and weather with a personality.",
    warm: "A day on the fjord, then long tables in the old wooden wharf.",
    cold: "Fish soup, candles and long tables in the old wooden wharf, while it rains properly outside.", coldMonths: [9, 10, 11, 0, 1, 2],
    catch: "It rains. Buy good umbrellas and put them in the programme.",
    sweet: 250, max: 1200, nights: 1, reach: 84, step: 70, foot: 86, rare: 58, price: 3,
    month: [58, 58, 62, 76, 92, 94, 92, 92, 86, 72, 58, 66],
    type: { conference: 88, incentive: 88, retreat: 78, congress: 84, launch: 74, board: 72 },
    boat: { longship: 78, rib: 82, cutter: 90, expedition: 46 },
    treasure: { energy: 46, fjord: 98, aurora: 5, alpine: 52, coast: 66, culture: 88 },
    hall: { modern: 70, wharf: 99, rorbu: 46, salon: 72 }
  },
  {
    id: "stavanger", name: "Stavanger", where: "The south-west",
    line: "White wooden houses on one side of the harbour, energy people on the other.",
    warm: "Breakfast on Preikestolen, 604 metres above the fjord. For those who prefer to sit, the boat underneath.",
    cold: "A boat into Lysefjord, under 600 metres of rock, with something hot in the cup.", coldMonths: [10, 11, 0, 1, 2],
    catch: "Preikestolen is a real hike, about four hours there and back. Plan something equally good for the people who stay down.",
    sweet: 300, max: 1500, nights: 1, reach: 84, step: 86, foot: 80, rare: 55, price: 3,
    month: [56, 58, 64, 78, 90, 94, 94, 92, 86, 72, 58, 58],
    type: { conference: 92, incentive: 74, retreat: 66, congress: 90, launch: 86, board: 82 },
    boat: { longship: 84, rib: 84, cutter: 70, expedition: 40 },
    treasure: { energy: 99, fjord: 78, aurora: 5, alpine: 42, coast: 72, culture: 66 },
    hall: { modern: 86, wharf: 80, rorbu: 30, salon: 50 }
  },
  {
    id: "trondheim", name: "Trondheim", where: "Trøndelag",
    line: "A cathedral, a tech university and very good things to eat.",
    warm: "A choir in Nidaros Cathedral just for your group, then dinner by the river.",
    catch: "Fewer direct flights than Oslo or Bergen. Many guests will change planes, so do not start with a speech.",
    sweet: 250, max: 1200, nights: 1, reach: 76, step: 84, foot: 94, rare: 54, price: 2,
    month: [62, 64, 68, 76, 88, 94, 92, 92, 86, 74, 62, 68],
    type: { conference: 88, incentive: 64, retreat: 78, congress: 94, launch: 70, board: 78 },
    boat: { longship: 86, rib: 50, cutter: 84, expedition: 40 },
    treasure: { energy: 80, fjord: 60, aurora: 14, alpine: 46, coast: 44, culture: 95 },
    hall: { modern: 84, wharf: 88, rorbu: 38, salon: 58 }
  },
  {
    id: "tromso", name: "Tromsø", where: "Northern Norway",
    line: "A proper city with proper bars, about 350 km north of the Arctic Circle.",
    warm: "On the mountain above the city at midnight, in sunglasses.",
    cold: "Dinner in a lavvo with a fire in the middle, until somebody looks up and everybody runs outside.", coldMonths: [8, 9, 10, 11, 0, 1, 2],
    catch: "The good weeks sell out long before the rest of Norway. Book rooms first, ideas later.",
    sweet: 120, max: 700, nights: 3, reach: 66, step: 62, foot: 66, rare: 84, price: 3,
    month: [94, 97, 96, 70, 62, 84, 88, 76, 88, 92, 90, 90],
    type: { conference: 78, incentive: 97, retreat: 86, congress: 66, launch: 80, board: 70 },
    boat: { longship: 58, rib: 86, cutter: 76, expedition: 92 },
    treasure: { energy: 28, fjord: 56, aurora: 99, alpine: 62, coast: 46, culture: 72 },
    hall: { modern: 78, wharf: 62, rorbu: 72, salon: 40 }
  },
  {
    id: "bodo", name: "Bodø", where: "Nordland",
    line: "The quiet cousin of Tromsø, with a whirlpool.",
    warm: "A fast boat to Saltstraumen when the tide turns, then fish on the quay.",
    catch: "Beds run out before ideas do. Above 350 people the group sleeps in several hotels.",
    sweet: 150, max: 600, nights: 2, reach: 64, step: 74, foot: 84, rare: 80, price: 2,
    month: [82, 88, 90, 72, 74, 90, 92, 84, 88, 84, 72, 74],
    type: { conference: 80, incentive: 86, retreat: 84, congress: 66, launch: 80, board: 70 },
    boat: { longship: 60, rib: 97, cutter: 82, expedition: 76 },
    treasure: { energy: 40, fjord: 74, aurora: 88, alpine: 58, coast: 74, culture: 76 },
    hall: { modern: 86, wharf: 68, rorbu: 68, salon: 42 }
  },
  {
    id: "lofoten", name: "Lofoten", where: "The islands",
    line: "Mountains straight out of the sea, red cabins on stilts, no phones after the first evening.",
    warm: "A sail into Trollfjord, then a long table and whatever the boat brought in.",
    cold: "Red cabins, a stove, and the whole group outside in slippers because the sky started to move.", coldMonths: [8, 9, 10, 11, 0, 1, 2],
    catch: "The last leg is long and the weather has a vote. Keep half a day free.",
    sweet: 40, max: 180, nights: 3, reach: 42, step: 38, foot: 70, rare: 94, price: 3,
    month: [66, 86, 92, 72, 74, 94, 92, 90, 88, 72, 54, 56],
    type: { conference: 44, incentive: 94, retreat: 97, congress: 28, launch: 66, board: 82 },
    boat: { longship: 30, rib: 84, cutter: 98, expedition: 82 },
    treasure: { energy: 14, fjord: 90, aurora: 86, alpine: 72, coast: 84, culture: 56 },
    hall: { modern: 40, wharf: 72, rorbu: 99, salon: 42 }
  },
  {
    id: "svalbard", name: "Longyearbyen", where: "Svalbard",
    line: "Closer to the North Pole than to Oslo.",
    warm: "A boat to a glacier front, with walrus on the way, if the walrus agree.", 
    cold: "Husky dogs, headlamps and a white valley with nobody else in it.", coldMonths: [9, 10, 11, 0, 1, 2, 3],
    catch: "Nobody leaves town without a guide and polar bear protection. Beds are few, so book a year ahead.",
    sweet: 30, max: 150, nights: 3, reach: 28, step: 30, foot: 34, rare: 100, price: 4,
    month: [52, 78, 94, 96, 84, 84, 90, 88, 66, 48, 44, 46],
    type: { conference: 36, incentive: 90, retreat: 90, congress: 22, launch: 62, board: 88 },
    boat: { longship: 20, rib: 62, cutter: 56, expedition: 100 },
    treasure: { energy: 34, fjord: 44, aurora: 96, alpine: 64, coast: 20, culture: 40 },
    hall: { modern: 52, wharf: 42, rorbu: 64, salon: 24 }
  },
  {
    id: "hemsedal", name: "Hemsedal", where: "The mountains",
    line: "Proper mountains, three hours from Oslo by road.",
    warm: "A ridge walk, lunch on a mountain farm and a sauna before dinner.",
    cold: "Up the mountain at dusk, dinner at the top, sauna after, and for the brave the snow.", coldMonths: [11, 0, 1, 2, 3],
    catch: "The road is part of the plan. In winter, give the coach an extra hour.",
    sweet: 90, max: 400, nights: 2, reach: 60, step: 60, foot: 78, rare: 66, price: 2,
    month: [94, 95, 96, 84, 48, 74, 84, 84, 84, 56, 46, 88],
    type: { conference: 72, incentive: 88, retreat: 93, congress: 36, launch: 62, board: 82 },
    boat: { longship: 54, rib: 70, cutter: 44, expedition: 60 },
    treasure: { energy: 24, fjord: 40, aurora: 10, alpine: 99, coast: 6, culture: 24 },
    hall: { modern: 76, wharf: 28, rorbu: 76, salon: 34 }
  },
  {
    id: "alesund", name: "Ålesund", where: "Sunnmøre",
    line: "Burned down in 1904, rebuilt in Art Nouveau, looking better for it.",
    warm: "A day in Geirangerfjord, then black tie in a town full of turrets.",
    cold: "Black tie in a town full of turrets, with a storm outside doing the lighting.", coldMonths: [9, 10, 11, 0, 1, 2, 3],
    catch: "Most guests change planes on the way. Let them land, eat and look at the sea first.",
    sweet: 150, max: 600, nights: 2, reach: 60, step: 68, foot: 80, rare: 78, price: 3,
    month: [52, 54, 58, 72, 90, 96, 94, 94, 84, 64, 52, 56],
    type: { conference: 74, incentive: 92, retreat: 84, congress: 52, launch: 82, board: 74 },
    boat: { longship: 62, rib: 80, cutter: 86, expedition: 62 },
    treasure: { energy: 32, fjord: 96, aurora: 6, alpine: 74, coast: 78, culture: 76 },
    hall: { modern: 62, wharf: 78, rorbu: 52, salon: 100 }
  },
  {
    id: "kristiansand", name: "Kristiansand", where: "The south coast",
    line: "White houses, warm rocks and boats with picnic baskets.",
    warm: "Old wooden boats out to an island, shellfish, and a swim nobody had planned.",
    cold: "A concert at Kilden, the theatre with the big oak wave, then dinner by the water.", coldMonths: [9, 10, 11, 0, 1, 2, 3],
    catch: "Norwegians holiday here too. In July, book before they do.",
    sweet: 180, max: 800, nights: 1, reach: 68, step: 88, foot: 84, rare: 58, price: 2,
    month: [38, 38, 42, 60, 82, 96, 98, 94, 72, 52, 38, 42],
    type: { conference: 80, incentive: 84, retreat: 80, congress: 60, launch: 68, board: 74 },
    boat: { longship: 66, rib: 78, cutter: 88, expedition: 28 },
    treasure: { energy: 42, fjord: 60, aurora: 4, alpine: 30, coast: 99, culture: 72 },
    hall: { modern: 80, wharf: 82, rorbu: 56, salon: 56 }
  }
];
