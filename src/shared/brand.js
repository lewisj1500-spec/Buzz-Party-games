// Name, colours and characters: the design pass owns this file.
export const SHOW = { name: 'Kerfuffle!', tagline: 'The end-of-the-pier quiz', host: 'Baxter Beak' };
export const MAX_PLAYERS = 12;
export const PLAYER_LOOKS = [['#e4002b', '#fff', 'Red']].concat([1,2,3,4,5,6,7,8,9,10,11].map((i) => [`hsl(${i * 30} 80% 45%)`, '#fff', 'P' + i])).map(([color, ink, name]) => ({ color, ink, name }));
export const ANSWERS = ['triangle', 'diamond', 'circle', 'square'];
