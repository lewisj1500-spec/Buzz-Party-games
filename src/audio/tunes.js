// Name-that-tune melodies. Keyed in by hand from memory of the original scores: no MIDI files, recordings or modern arrangements.
// Checked note by note against published scores: beethoven5 hallelujah elise nachtmusik turca toreador danube mountainking spring lullaby entertainer.
// From memory only: ode tell cancan bride valkyries sugarplum jingle twinkle. The Wedding March and Entry of the Gladiators were left out as doubtful;
// Wagner's Bridal Chorus (died 1883) stands in for the former.
// Every composer died by 1945 and every piece was in print by 1930. Bar lines are checked by tools/audio-check.mjs.
// notes: [[midi, beats], …], midi null = rest. w: three plausible wrong answers. bars: how many bars of the original.
import { parse } from './score.js';
const T = (id, title, composer, bpm, voice, w, src, o = {}) => { const { notes, bars } = parse(src, o.tr || 0); return { id, title, composer, ...(o.aka ? { aka: o.aka } : {}), bpm, voice, notes, w, meter: o.meter, bars, secs: Math.round(notes.reduce((s, n) => s + n[1], 0) * 600 / bpm) / 10 }; };

export const TUNES = [
  T('beethoven5', 'Symphony No. 5', 'Beethoven', 200, 'strings', ['Ride of the Valkyries', 'The William Tell Overture', 'Night on the Bare Mountain'],
    '-:.5 G4 G4 G4 | Eb4:2@4 | -:.5 F4 F4 F4 | D4:2 | ~:2@4 | -:.5 G4 G4 G4 | Eb4:.5 Ab4 Ab4 Ab4 | G4:.5 Eb5 Eb5 Eb5 | C5:2 | -:.5 G4 G4 G4 | D4:.5 Ab4 Ab4 Ab4 | G4:.5 F5 F5 F5 | D5:2 | ~:.5 G5 G5 F5 | Eb5:2 | D5:.5 G5 G5 F5 | Eb5:2 | D5:.5 G5 G5 F5 | Eb5:1 -:1 | C5:1 -:1 | G5:2@4', { meter: 2, aka: 'Beethoven’s Fifth' }),
  T('hallelujah', 'Hallelujah Chorus', 'Handel', 100, 'brass', ['Zadok the Priest', 'The Arrival of the Queen of Sheba', 'Ode to Joy'],
    'D5:1.5 A4:.5 B4 A4 -:1 | D5:1.5 A4:.5 B4 A4 - D5:.25 D5 | D5:.5 D5 - D5:.25 D5 D5:.5 D5 - D5 | C#5 D5:1 C#5:.5 D5:1 -:1 | E5:1.5 A4:.5 F#5 E5 -:1 | E5:1.5 A4:.5 F#5 E5 - E5:.25 E5 | F#5:.5 E5 - E5:.25 E5 F#5:.5 E5 - E5 | F#5 E5 D5:1 C#5 -:1', { meter: 4, aka: 'from Messiah' }),
  T('elise', 'Für Elise', 'Beethoven', 70, 'piano', ['Moonlight Sonata', 'Clair de Lune', 'Minute Waltz'],
    'E5:.25 D#5 | E5 D#5 E5 B4 D5 C5 | A4:.5 -:.25 C4 E4 A4 | B4:.5 -:.25 E4 G#4 B4 | C5:.5 -:.25 E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4:.5 -:.25 C4 E4 A4 | B4:.5 -:.25 E4 C5 B4 | A4:.5 -:.25 B4 C5 D5 | E5:.75 G4:.25 F5 E5 | D5:.75 F4:.25 E5 D5 | C5:.75 E4:.25 D5 C5 | B4:.75', { meter: 1.5 }),
  T('ode', 'Ode to Joy', 'Beethoven', 144, 'brass', ['Jerusalem', 'Land of Hope and Glory', 'The Hallelujah Chorus'],
    'F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4:1.5 E4:.5 E4:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2 | E4:1 E4 F#4 D4 | E4 F#4:.5 G4 F#4:1 D4 | E4 F#4:.5 G4 F#4:1 E4 | D4 E4 A3 F#4 | ~:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2', { meter: 4 }),
  T('nachtmusik', 'Eine kleine Nachtmusik', 'Mozart', 126, 'strings', ['The Marriage of Figaro', 'The Four Seasons: Spring', 'The Blue Danube'],
    'G5:1 -:.5 D5 G5:1 -:.5 D5 | G5 D5 G5 B5 D6:1 -:1 | C6:1 -:.5 A5 C6:1 -:.5 A5 | C6 A5 F#5 A5 D5:1 -:1 | G5:.5 - G5:1.5 B5:.5 A5 G5 | G5 F#5 F#5:1.5 A5:.5 C6 F#5 | A5 G5 G5:1.5 B5:.5 A5 G5 | G5 F#5 F#5:1.5 A5:.5 C6 F#5 | G5 G5 F#5 E5:.25 F#5 G5:.5 G5 A5 G5:.25 A5 | B5:.5 B5 C6 B5:.25 C6 D6:1 -:1', { meter: 4, aka: 'A Little Night Music' }),
  T('turca', 'Rondo alla Turca', 'Mozart', 126, 'piano', ['Flight of the Bumblebee', 'The Sabre Dance', 'Hungarian Dance No. 5'],
    'B4:.25 A4 G#4 A4 | C5:.5 -:.5 D5:.25 C5 B4 C5 | E5:.5 -:.5 F5:.25 E5 D#5 E5 | B5 A5 G#5 A5 B5 A5 G#5 A5 | C6:1 A5:.5 C6 | B5 A5 G5 A5 | B5 A5 G5 A5 | B5 A5 G5 F#5 | E5:1 E5:.5 F5 | G5 G5 A5:.25 G5 F5 E5 | D5:1 E5:.5 F5 | G5 G5 A5:.25 G5 F5 E5 | D5:1 C5:.5 D5 | E5 E5 F5:.25 E5 D5 C5 | B4:1 C5:.5 D5 | E5 E5 F5:.25 E5 D5 C5 | B4:1', { meter: 2, aka: 'the Turkish March' }),
  T('tell', 'William Tell Overture', 'Rossini', 144, 'brass', ['The Radetzky March', 'The Can-Can', 'The Light Cavalry Overture'],
    'B4:.25 B4 | B4:.5 B4:.25 B4 B4:.5 B4:.25 B4 | E5:.5 F#5 G#5 B4:.25 B4 | B4:.5 B4:.25 B4 B4:.5 E5:.25 G#5 | F#5:.5 D#5 B4 B4:.25 B4 | B4:.5 B4:.25 B4 B4:.5 B4:.25 B4 | E5:.5 F#5 G#5 E5:.25 G#5 | B5:1.25 A5:.25 G#5 F#5 | E5:.5 G#5 E5 B4:.25 B4 | B4:.5 B4:.25 B4 B4:.5 B4:.25 B4 | E5:.5 F#5 G#5 B4:.25 B4 | B4:.5 B4:.25 B4 B4:.5 E5:.25 G#5 | F#5:.5 D#5 B4 B4:.25 B4 | B4:.5 B4:.25 B4 B4:.5 B4:.25 B4 | E5:.5 F#5 G#5 E5:.25 G#5 | B5:1.25 A5:.25 G#5 F#5 | E5:.5 G#5 E5', { meter: 2 }),
  T('cancan', 'The Can-Can', 'Offenbach', 150, 'organ', ['The Radetzky March', 'The Entertainer', 'The Barber of Seville Overture'],
    'D5:2 | E5:.5 G5 F#5 E5 | A5:1 A5 | A5:.5 B5 F#5 G5 | E5:1 E5 | E5:.5 G5 F#5 E5 | D5 D6 C#6 B5 | A5 G5 F#5 E5 | D5:2 | E5:.5 G5 F#5 E5 | A5:1 A5 | A5:.5 B5 F#5 G5 | E5:1 E5 | E5:.5 G5 F#5 E5 | D5 A5 E5 F#5 | D5:1 -:1', { meter: 2, aka: 'the Galop from Orpheus in the Underworld' }),
  T('toreador', 'Toreador Song', 'Bizet', 104, 'brass', ['La donna è mobile', 'The Anvil Chorus', 'Funiculì, Funiculà'],
    'C5:1 D5:.75 C5:.25 | A4:1 A4 | A4:.75 G4:.25 A4:.75 Bb4:.25 | A4:2 | Bb4:1 G4:.75 C5:.25 | A4:2 | F4:1 D4:.75 G4:.25 | C4:2 | G4:2 | ~:.5 D5 C5 Bb4 | A4 G4 A4 Bb4 | A4:2 | E4:1 A4 | A4 G#4:.75 B4:.25 | E5:2 | ~:1.5 -:.5', { meter: 2, aka: 'the March of the Toreadors from Carmen' }),
  T('bride', 'Bridal Chorus', 'Wagner', 72, 'organ', ['Mendelssohn’s Wedding March', 'Pachelbel’s Canon', 'Jesu, Joy of Man’s Desiring'],
    'F4:1 Bb4:.75 Bb4:.25 | Bb4:2 | F4:1 C5:.75 A4:.25 | Bb4:2 | F4:1 Bb4:.75 Eb5:.25 | Eb5:1 D5:.75 C5:.25 | Bb4:1 A4:.75 Bb4:.25 | C5:2', { meter: 2, aka: 'Here Comes the Bride' }),
  T('valkyries', 'Ride of the Valkyries', 'Wagner', 126, 'brass', ['The Imperial March', 'Mars, from The Planets', 'Beethoven’s Fifth Symphony'],
    'B4:.75 F#4:.25 B4:.5 D5:1.5 B4 | D5:.75 B4:.25 D5:.5 F#5:1.5 D5 | F#5:.75 D5:.25 F#5:.5 A5:1.5 A4 | D5:.75 A4:.25 D5:.5 F#5:3', { meter: 4.5 }),
  T('danube', 'The Blue Danube', 'Johann Strauss II', 168, 'strings', ['The Waltz of the Flowers', 'The Skaters’ Waltz', 'The Radetzky March'],
    'D4:1 | D4 F#4 A4 | A4:2 A5:1 | A5:2 F#5:1 | F#5:2 D4:1 | D4 F#4 A4 | A4:2 A5:1 | A5:2 G5:1 | G5:2 C#4:1 | C#4 E4 B4 | B4:2 B5:1 | B5:2 G5:1 | G5:2 C#4:1 | C#4 E4 B4 | B4:2 B5:1 | B5:2 F#5:1 | F#5:2', { meter: 3 }),
  T('sugarplum', 'Dance of the Sugar Plum Fairy', 'Tchaikovsky', 52, 'chime', ['The Aquarium', 'The Dying Swan', 'The Waltz of the Snowflakes'],
    'G6:.25 E6 | G6:.5 F#6 D#6 E6 | D6:.25 D6 D6:.5 C#6:.25 C#6 C#6:.5 | C6:.25 C6 C6:.5 B5:.25 E6 C6 E6 | B5:1', { meter: 2 }),
  T('mountainking', 'In the Hall of the Mountain King', 'Grieg', 132, 'reed', ['The Sorcerer’s Apprentice', 'Danse Macabre', 'Night on the Bare Mountain'],
    'B3:.5 C#4 D4 E4 F#4 D4 F#4:1 | F4:.5 C#4 F4:1 E4:.5 C4 E4:1 | B3:.5 C#4 D4 E4 F#4 D4 F#4 B4 | A4 F#4 D4 F#4 A4:2 | F#4:.5 G#4 A#4 B4 C#5 A#4 C#5:1 | D5:.5 A#4 D5:1 C#5:.5 A#4 C#5:1 | F#4:.5 G#4 A#4 B4 C#5 A#4 C#5:1 | D5:.5 A#4 D5:1 C#5:2', { meter: 4 }),
  T('spring', 'Spring, from The Four Seasons', 'Vivaldi', 100, 'strings', ['Water Music', 'Brandenburg Concerto No. 3', 'Eine kleine Nachtmusik'],
    'E5:.5 | G#5:.5 G#5 G#5 F#5:.25 E5 B5:1.5 B5:.25 A5 | G#5:.5 G#5 G#5 F#5:.25 E5 B5:1.5 B5:.25 A5 | G#5:.5 A5:.25 B5 A5:.5 G#5 F#5 D#5 B4 E5 | G#5:.5 G#5 G#5 F#5:.25 E5 B5:1.5 B5:.25 A5 | G#5:.5 G#5 G#5 F#5:.25 E5 B5:1.5 B5:.25 A5 | G#5:.5 A5:.25 B5 A5:.5 G#5 F#5:1 -:.5 E5 | B5 A5:.25 G#5 A5:.5 B5 C#6 B5:1 E5:.5 | B5 A5:.25 G#5 A5:.5 B5 C#6 B5:1 E5:.5 | C#6 B5:1 A5:.5 G#5 F#5:.25 E5 F#5:1 | E5:1', { meter: 4 }),
  T('lullaby', 'Brahms’ Lullaby', 'Brahms', 84, 'chime', ['Rock-a-bye Baby', 'Silent Night', 'Hush, Little Baby'],
    'E4:.5 E4 | G4:1.5 E4:.5 E4:1 | G4:2 E4:.5 G4 | C5:1 B4:1.5 A4:.5 | A4:1 G4 D4:.5 E4 | F4:1 D4 D4:.5 E4 | F4:2 D4:.5 F4 | B4 A4 G4:1 B4 | C5:2 C4:.5 C4 | C5:2 A4:.5 F4 | G4:2 E4:.5 C4 | F4:1 G4 A4 | G4:2 C4:.5 C4 | C5:2 A4:.5 F4 | G4:2 E4:.5 C4 | F4:1 E4 D4 | C4:2', { meter: 3, tr: 3, aka: 'Cradle Song' }),
  T('entertainer', 'The Entertainer', 'Scott Joplin', 76, 'piano', ['Maple Leaf Rag', 'The Can-Can', 'Alexander’s Ragtime Band'],
    'D4:.25 D#4 | E4 C5:.5 E4:.25 C5:.5 E4:.25 C5 | ~:1.25 C5:.25 D5 D#5 | E5 C5 D5 E5:.5 B4:.25 D5:.5 | C5:1.5 D4:.25 D#4 | E4 C5:.5 E4:.25 C5:.5 E4:.25 C5 | ~:1.5 A4:.25 G4 | F#4 A4 C5 E5:.5 D5:.25 C5 A4 | D5:1.5 D4:.25 D#4 | E4 C5:.5 E4:.25 C5:.5 E4:.25 C5 | ~:1.25 C5:.25 D5 D#5 | E5 C5 D5 E5:.5 B4:.25 D5:.5 | C5:1.5 C5:.25 D5 | E5 C5 D5 E5:.5 C5:.25 D5 C5 | E5 C5 D5 E5:.5 C5:.25 D5 C5 | E5 C5 D5 E5:.5 B4:.25 D5:.5 | C5:1.5', { meter: 2 }),
  T('jingle', 'Jingle Bells', 'James Pierpont', 184, 'chime', ['Deck the Halls', 'We Wish You a Merry Christmas', 'Good King Wenceslas'],
    'B4:1 B4 B4:2 | B4:1 B4 B4:2 | B4:1 D5 G4:1.5 A4:.5 | B4:4 | C5:1 C5 C5:1.5 C5:.5 | C5:1 B4 B4 B4:.5 B4 | B4:1 A4 A4 B4 | A4:2 D5 | B4:1 B4 B4:2 | B4:1 B4 B4:2 | B4:1 D5 G4:1.5 A4:.5 | B4:4 | C5:1 C5 C5:1.5 C5:.5 | C5:1 B4 B4 B4:.5 B4 | D5:1 D5 C5 A4 | G4:4', { meter: 4 }), // the chorus as sung since the 1890s, not Pierpont's 1857 one
  T('twinkle', 'Twinkle, Twinkle, Little Star', 'French traditional', 132, 'chime', ['Row, Row, Row Your Boat', 'Frère Jacques', 'London Bridge Is Falling Down'],
    'C5:1 C5 G5 G5 | A5 A5 G5:2 | F5:1 F5 E5 E5 | D5 D5 C5:2 | G5:1 G5 F5 F5 | E5 E5 D5:2 | G5:1 G5 F5 F5 | E5 E5 D5:2 | C5:1 C5 G5 G5 | A5 A5 G5:2 | F5:1 F5 E5 E5 | D5 D5 C5:2', { meter: 4, aka: 'Ah! vous dirai-je, maman' }),
];
// Never offer 'Baa, Baa, Black Sheep' or 'The Alphabet Song' as a wrong answer to Twinkle: they are the same melody.
