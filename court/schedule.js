// Six intentionally sequenced sets. Rotate at midnight Toronto time.
const sets = [
  [35,23,18,29,8,14,5],
  [41,16,24,1,32,9,33],
  [28,4,25,10,17,36,39],
  [37,19,21,3,30,11,40],
  [20,22,34,7,15,0,12],
  [26,31,38,27,6,2,13]
];
export function dailyBoard(bank, date) {
  const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
  return sets[((day%6)+6)%6].map(i=>bank[i]);
}
