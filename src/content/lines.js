import { SCRIPT } from './script.js';
import { VOICE_PACK } from './voicepack.js';
// The lines of the show, by bank. What stands here in full is the script of the first host, Gloria, kept only for her recordings; today's host is Vic Fanfare, see script.js. Keys are banks; Host.line() deals from a shuffled bag so nothing repeats until a bank runs dry.
// Every line is performed and recorded in advance (tools/voice.md), so a changed line needs a new recording: without one it is only a caption.
// {who} is the character's name, recorded once for each of the twelve. A typed name can't be recorded, so it never appears here.
// House rules: write for the mouth. Short bursts, big words late, one joke. Reactions stay under three seconds. Gloria is grand, wicked and overdressed; Bongo, her robot floor manager, is to blame.
// Tease the leader, the question, the budget or Gloria. Never anyone's brains, looks or voice.
const RECORDED = {
  open: ['Welcome, welcome, welcome, to Kerfuffle! I am Gloria Fanfare, and yes, this is all my own hair!', 'Lights! Music! Hair! Oh, it is good to be back! Welcome to Kerfuffle!', 'Good evening, and brace yourselves! Tonight, friendships will end. On television!', 'Oh, look at you all! So hopeful! So doomed! Welcome to Kerfuffle!', 'Ladies, gentlemen, and whoever is on the sofa! It is time, for Kerfuffle!'],
  join: ['Ooh! It is {who}!', 'Make way! Make way for {who}!'],
  right: ['Yes! Oh, yes!', 'Correct! Oh, I felt that in my sequins!', 'That is it! Take a bow!', 'Ha! Right! How dare you!', 'Ooh, clever! I hate it!', 'Bravo! Bravissimo!', 'Right! And with such style!', 'Oh, that was delicious!', 'Correct! Bongo, more lights!', 'Spot on! Now stop showing off!', 'Yes! The crowd goes wild!', 'Magnificent! Do it again!'],
  wrong: ['Wrong! Oh, magnificently, spectacularly wrong!', 'No! No, no, no!', 'Oh, dear. Oh, dear, oh, dear!', 'Ooh, that is painful to watch!', 'Wrong! But what confidence!', 'Absolutely not!', 'Oh! And it was all going so well!', 'No! I had to look away!', 'Wrong! Somebody hold me!', 'Ouch! That one left a mark!'],
  allright: ['All of you? Every single one? Ugh! How dull!', 'Everybody got it! Right. No more nice Gloria!', 'A clean sweep! Bongo! Fetch the nasty questions!', 'All correct! I am furious!'],
  allwrong: ['Nobody? Nobody! Oh, this is marvellous!', 'All wrong! Every last one of you! Ha!', 'Not one! Not a single one! Oh, I am thrilled!', 'Oh, the silence! The shame! I love it!'],
  streak: ['{who} is on fire! Not really, Bongo! Put that down!', 'Again! Will nobody stop {who}?'],
  leader: ['{who} is in the lead! Oh, somebody do something!', 'Top of the board, it is {who}! Enjoy it. It will not last!', 'All eyes on {who}! Get them!'],
  last: ['{who} is in last place! But I smell revenge!', 'Oh, {who}! Down there, all alone! Fight back!'],
  halfway: ['Halfway! And nobody has cried yet. We must try harder!', 'That was the easy half! Mwah ha ha ha!'],
  beforefinale: ['One round left. One! And nobody is safe!', 'This is it! Everything you have done so far? Worthless! Nearly.', 'Here it comes! The final round! Oh, my heart!'],
  tie: ['A tie? A tie! Oh, you impossible people!', 'Dead level! I only bought one trophy!'],
  winner: ['{who}! It is {who}! The champion of Kerfuffle!', 'Your winner! Is! {who}!'],
  goodbye: ['Goodnight, my gorgeous losers! And one winner!', 'Again? Oh, go on! Again!', 'I am Gloria Fanfare, and you have been magnificent! Goodnight!'],
  minigood: ['We have a winner! Oh, that was savage!', 'Last one standing! Glorious!', 'Victory! Sweet, sticky victory!', 'And the crowd goes wild!', 'What a finish! I am shaking!', 'Ruthless! Oh, I approve!'],
  minibad: ['Nobody won? Nobody! What a beautiful disaster!', 'Chaos! Utter chaos! I loved every second!', 'The jungle wins again! Ha!', 'Well! That was a catastrophe!'],
  out: ['Out!', 'Out! Oh, how delicious!', 'And you are out!', 'Oh! Goodbye!', 'Ooh, that looked expensive!', 'Gone! Just like that!', 'Ha! Off you pop!', 'Oh no! Oh, how awful! Next!', 'Farewell! You will be mocked!', 'Out! Do not cry on the set!'],
  outwho: ['{who} is out!'],
  lasttwo: ['Ooh! Last two standing! I can hardly look!', 'Last two! Oh, this is personal now!', 'And then there were two!', 'Two left! Finish it!'],
  sinking: ['Down they go! Oh, somebody save them! Not you, Bongo!', 'Ooh, the cream is getting closer!', 'Faster! Sink faster! Ha ha!'],
  spare: ['All of you at once? Again! Do it again!', 'Everybody fails! So nobody goes! Again!'],

  intro_warmup: ['A gentle one to start. Enjoy it! It is the last kindness you will get!', 'Wake up those thumbs! Four colours, one right answer!', 'Easy ones first! And then, I turn on you!'],
  intro_dibs: ['Know it? Hit it! Be first, or be furious!', 'Quick thumbs win! Wrong thumbs, get the mallet!'],
  intro_stampede: ['Wrong? Flattened! Slow? Also flattened!', 'Here they come! Be right, or be a rug!'],
  intro_inline: ['Four things, in a terrible muddle! Put them in order!', 'First to last! Get one wrong, and it all falls down!'],
  intro_nearenough: ['Nobody knows this one! So guess! Guess beautifully!', 'Watch the pointer. Wait for it. Wait for it! Now!'],
  intro_fingers: ['Get it right, and then, rob a friend! Ooh, lovely!', 'Hide your points! There are thieves in this room!'],
  intro_pudding: ['It is hot! It wobbles! And it is going to explode!', 'One steaming pudding. No spoons. No mercy!'],
  intro_brass: ['How sure are you? Really? Then put your points on it!', 'Feeling brave? Bet big! Oh, bet stupidly!'],
  intro_heights: ['Going up is bad! Be right, and everyone else goes through the roof!', 'Mind your heads! Actually, no. Mind theirs!'],
  intro_tune: ['Ears open! Name that tune, before I start singing!', 'The band has learned a song! One! Can you tell which?'],
  intro_pies: ['Get it right, win a pie! Then choose a face!', 'Custard! At speed! At your friends!'],
  intro_finale: ['This is for everything! Everybody sinks! Last one up, takes the show!', 'Your points buy you height. Now watch it all, go down!'],
  intro_swan: ['She is sinking! First to jump is a chicken. Last to jump, is wet!', 'Hold your nerve! Hold it! Hold it!'],
  intro_quickdraw: ['Wait for the burp! Too early? She eats you! Too slow? She eats you!', 'Nobody move! Until everybody moves!'],
  intro_photo: ['Dance! Dance! And when it flashes, freeze!', 'Smile for the camera! Move, and you are cardboard!'],
  intro_baby: ['Oh, what a sweet baby! What, is that noise?', 'Pass the baby! Pass it! Pass it!'],
  intro_sandwich: ['Watch the order! Copy the order! Or become, the order!', 'The slowest chef, is on the menu!'],
  intro_butler: ['Tea is served! Badly! Watch those corners!', 'Drop the china, and you will wear the teacup!'],
  intro_timber: ['Knock it out! From the bottom! And do not look up!', 'Smash it down! Last tower standing, is out!'],
  intro_yak: ['Scrub! Scrub like mad! But if he looks, you are a statue!', 'He is filthy! He is enormous! And he is waking up!'],
  intro_bridge: ['Pick a bridge! The crowded one snaps! Oh, trust nobody!', 'Two falls, and the river keeps you!'],
  intro_zap: ['Fastest thumb picks the victim! Oh, I adore this one!', 'Buzz first, and fry a friend! No hard feelings!'],
  intro_windows: ['Stare! Stare harder! One of them is about to change!', 'Something moved! Did you see it? Did you?'],
  intro_summit: ['Climb! Climb! There is a storm coming, and it wants you!', 'Race to the top! And whatever you do, do not look down!'],
};

/** Vic's words are in script.js and openings.js. The lines above are heard only with the old recordings (VOICE_PACK in voicepack.js) */
export const NEW_HOST = VOICE_PACK !== 'gloria';
const jokes = {}, TO = {}, MOOD = {}; Object.keys(SCRIPT).forEach((k) => { jokes[k] = SCRIPT[k].map(([t, to, mood]) => { TO[t] = to; MOOD[t] = mood; return t; }); });
export const LINES = NEW_HOST ? jokes : { ...jokes, ...RECORDED };
/** whom a line is said to: 'one' | 'all' | 'self' (see script.js). The old recordings know only two kinds */
export const toOf = (t) => TO[t] || (/\{(who|colour)\}/.test(t) ? 'one' : 'all');
export const moodOf = (t) => MOOD[t];
