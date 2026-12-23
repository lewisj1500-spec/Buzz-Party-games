// Tall Tales: true and unlikely, with one gap. id | the sentence with ___ | what really goes there, other ways to say it after '=' | fakes for the robots and to fill the board | a word more for the reveal.
// Everything here is on record; popular "facts" that turn out to be myths have been left out.
const RAW = `
b-ebay|The first thing ever sold on eBay was a broken ___.|laser pointer=laser pen=laser|toaster;typewriter;guitar;wedding ring;umbrella;garden gnome|The buyer collected broken laser pointers.
b-nokia|Long before phones, Nokia's first business was making ___.|paper=toilet paper=wood pulp=pulp=toilet roll|fishing nets;sledges;clogs;pickled herring;saunas;skis|It began in 1865 as a paper mill. Rubber boots came later.
b-flam|A group of flamingos is called a ___.|flamboyance|blush;wobble;cabaret;ballet;sunset;gossip|
b-pig|In 1386 a French town put a ___ on trial for murder, and hanged it.|pig=sow|donkey;goose;scarecrow;wolf;church bell;goat|The sow of Falaise is said to have been dressed as a man for it.
b-wombat|Wombats are the only animals whose poo is shaped like ___.|cubes=cube=dice=squares=bricks=boxes|stars;corkscrews;pancakes;acorns;little hats;sausages|
b-pringle|Some of the ashes of the man behind the Pringles tube are buried in a ___.|Pringles tube=pringles can=crisp tube=tube of pringles=pringles tin|cannon;violin case;biscuit tin;Ford Fiesta;golf bag;teapot|His children stopped at a shop on the way to the funeral.
b-tittle|The dot over a small letter i is called a ___.|tittle|jib;speck;flea;pipkin;twit;nubbin|
b-urine|Fashionable Romans whitened their teeth with ___.|urine=wee=pee=piss|goose fat;chalk and vinegar;volcanic ash;olive stones;snail slime;goat's milk|The Portuguese kind was thought to be best.
b-octo|An octopus has three ___.|hearts=heart|brains;stomachs;eyelids;tongues;noses;bottoms|Two for the gills, one for everything else.
b-stool|The courtier who helped Henry VIII on the lavatory was the Groom of the ___.|Stool|Seat;Privy Purse;Royal Flush;Throne;Bottom;Chamber Pot|It was a sought-after job.
b-playdoh|Play-Doh was first sold as something to clean ___.|wallpaper=walls=wall paper|teeth;typewriters;false legs;piano keys;saucepans;horses|It took the soot off.
b-bubble|Bubble wrap was invented as a kind of ___.|wallpaper=wall paper=wall covering|swimming aid;mattress;ladies' corset;roof tile;insect trap;raincoat|
b-peas|In London's East End, Mary Smith woke people for work by shooting ___ at their windows.|dried peas=peas=pea|gravel;corks;rice;boiled sweets;arrows;walnuts|She used a pea shooter and charged sixpence a week.
b-barcode|The first thing ever scanned at a shop till was a pack of ___.|chewing gum=gum=wrigleys gum=juicy fruit|cigarettes;sausages;light bulbs;nappies;teabags;playing cards|Ohio, 1974. Wrigley's Juicy Fruit.
b-eiffel|In 1925 a conman sold the Eiffel Tower to a dealer in ___.|scrap metal=scrap=scrap iron|antiques;lightning rods;radio parts;Swiss clocks;circus tents;bridges|Victor Lustig got away with it, so he tried again.
b-mouse|The case of the first computer mouse was made of ___.|wood=wooden=timber|cheese wax;brass;cardboard;a tobacco tin;soap;ivory|
b-otter|Sea otters often sleep holding ___.|hands=paws=each others hands=each others paws|a favourite stone;their breath;their own tail;a dead fish;a grudge;seaweed pillows|It keeps them from drifting apart.
b-sturgeon|By a law of 1324, the crown can claim any whale or ___ taken in British waters.|sturgeon|mermaid;lobster;giant squid;swordfish;oyster;pirate|
b-holt|Harold Holt, the Australian prime minister who vanished while swimming, has a ___ named after him.|swimming pool=pool=swimming centre=swim centre|shark;lighthouse;lifeboat;fish and chip shop;brand of trunks;sandwich|The Harold Holt Swim Centre in Melbourne.
b-owls|A group of owls is called a ___.|parliament|library;committee;midnight;jury;faculty;stare-in|
b-ferret|A group of ferrets is called a ___.|business|trouserful;scandal;tangle;pipeline;fidget;panic|
b-olympic|Until 1948 you could win an Olympic medal for ___.|art=painting=poetry=architecture=sculpture=music=literature=town planning=drawing|ironing;ballooning;knitting;whistling;hat throwing;cooking|There were medals for painting, poems, music and town planning.
b-pigeon|At the 1900 Paris Games they held a contest shooting live ___.|pigeons=pigeon=birds|rats;hares;fish;frogs;foxes;balloons|
b-pitch|An experiment running since 1927 is simply waiting for ___ to drip.|pitch=tar=bitumen|honey;candle wax;a glacier;custard;lava;a tap in Brussels|Nine drops so far.
b-dolly|Dolly the sheep was named after ___.|Dolly Parton|the scientist's mother;a toy pram;Dolly Blue soap;a Scottish ferry;Hello, Dolly!;the milkman's wife|She was cloned from a cell of a sheep's udder.
b-heroin|In 1898 heroin went on sale as a remedy for ___.|coughs=cough=a cough=coughing|baldness;shyness;hiccups;bad marriages;sunburn;snoring|
b-ketchup|In the 1830s an American doctor sold tomato ketchup as ___.|medicine=pills=a medicine=a cure for indigestion=tablets|paint;hair dye;shoe polish;rat poison;lipstick;communion wine|
b-seven|The drink we know as 7 Up used to contain ___.|lithium|cocaine;gin;seaweed;aspirin;onion juice;radium|It is also used to steady people's moods.
b-aglet|The tip of a shoelace is called an ___.|aglet|eyelid;orlop;ankret;inkle;ocket;elverpin|
b-guinea|In Switzerland it is against the law to keep only one ___.|guinea pig|cowbell;goldfish spoon;fondue fork;ski;yodeller;cuckoo clock|They get lonely.
b-parma|An Italian bank accepts ___ as security for loans.|Parmesan=cheese=parmesan cheese|football stickers;olive trees;wedding dresses;opera tickets;grandmothers;truffles|It keeps hundreds of thousands of wheels of it.
b-hawking|Stephen Hawking gave a party for ___, and nobody came.|time travellers=time travelers=time traveller|his ex-wives;aliens;flat-earthers;ghosts;left-handed physicists;his bank manager|He sent out the invitations afterwards.
b-cia|In the 1960s the CIA spent millions trying to turn a ___ into a listening device.|cat|pineapple;pigeon;poodle;loaf of bread;snowman;goldfish|It was called Acoustic Kitty. It did not go well.
b-bear|In the Second World War, a Polish army company enlisted a ___.|bear=brown bear|swan;circus strongman;walrus;goat named Steve;opera singer;wolf|Wojtek carried ammunition and liked beer.
b-gum|William Wrigley first gave away chewing gum to people who bought his ___.|baking powder|corsets;false teeth;dog biscuits;Bibles;lamp oil;horseshoes|
b-polar|Henry III kept a ___ at the Tower of London and let it fish in the Thames.|polar bear=white bear|pelican;French duke;crocodile;tame seal;sea eagle;cousin|A present from the King of Norway.
b-newton|To find out how sight works, Isaac Newton poked a ___ round the back of his own eye.|needle=bodkin=blunt needle|quill;fish hook;carrot;candle;walking stick;leek|
b-brahe|The astronomer Tycho Brahe had an ___ that died after too much beer.|elk=moose|uncle;otter;owl;ostrich;assistant;aunt|He had also lost his nose in a duel.
b-byron|Cambridge banned dogs, so Lord Byron brought a ___.|bear=tame bear|duchess;wolf;harpsichord;parrot;monkey butler;fox|He suggested it might sit for a fellowship.
b-dali|In 1969 Salvador Dalí came out of the Paris Métro with an ___ on a lead.|anteater=ant eater=giant anteater|accordionist;ostrich;armchair;alligator;egg;accountant|
b-beer|In 1814 a London street was struck by a deadly flood of ___.|beer=porter|gravy;gin;eels;treacle;vinegar;soap|A vat burst at the brewery on Tottenham Court Road.
b-muscle|The word 'muscle' comes from the Latin for 'little ___'.|mouse|sausage;hill;hero;potato;loaf;melon|Something seemed to run about under the skin.
b-snork|Wales is home to a world championship in bog ___.|snorkelling=snorkeling=snorkel|cricket;ballet;wrestling;ironing;pole vaulting;singing|
b-roach|A cockroach can live for more than a week without its ___.|head|friends;legs;shell;supper;stomach;wings|Thirst gets it in the end.
b-rein|In winter a reindeer's eyes turn from gold to ___.|blue|red;silver;white;purple;tartan;black|
b-war|The shortest war in history was over in about ___ minutes.|38=40=45=38 to 45=forty=thirty eight|7;90;12;3;150;half past two|Britain against Zanzibar, 1896.
b-duck|Before the plastic brick, LEGO's best-known toy was a wooden ___.|duck=pull along duck|leg;herring;Viking;yo-yo;cow;king|
b-goat|Goats have rectangular ___.|pupils=eyes=pupil|teeth;tongues;nostrils;udders;hooves;opinions|They can see nearly all the way round.
`;
/** [{ id, q, a, also, no: [fakes], more }] */
export const BLUFFS = RAW.trim().split('\n').map((l) => { const [id, q, a, no, more] = l.split('|'), [name, ...also] = a.split('='); return { id, q, a: name, also, no: no.split(';'), more: more || '' }; });
export default BLUFFS;
