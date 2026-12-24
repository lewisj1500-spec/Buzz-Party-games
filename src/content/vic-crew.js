// Vic against his crew. Nobody ever hears the crew: Sandra (floor manager), Gary (stagehand), the camera operators ('camera') and the control room ('booth') answer with cue cards, hands and faces.
// CREW = { version: { stages: [exchange, …] } }, stages as in vic-clean.js and vic-dirty.js. An exchange is a list of beats in order: { sign: 'TEXT ON THE CARD', by? (Sandra if left out) }, or a line of Vic's: text or [text, performed]. Every line is a recording, a card is not.
// An exchange is played whole or not at all (src/host/crew.js), never twice in a show, nor within the next two.
export const CREW = {
  clean: {
    '0': [
      [{ sign: "SLOWER" }, "Slower? I'm being slow! This is slow!", { sign: "SLOWER" }],
      [{ sign: "WRONG CAMERA" }, "Which one? This one? No? Up there?", { sign: "THAT IS A LAMP" }],
      [{ sign: "SMILE" }, "I'm smiling! This is my smile! It's been insured since 1994!"],
      [{ sign: "READ THE CARD" }, "I am reading the card! It says, 'Read the card'!"],
      ["Sandra, am I in shot? Am I in shot?", { sign: "YES" }, "Was I in shot before?", { sign: "NO" }],
      [{ sign: "STOP POINTING" }, "I'm not pointing! That's just where my finger lives!"],
      [{ sign: "LESS" }, "Less what? Less me? You can't have less me!", { sign: "TRY" }],
      ["Gary, love, you're in the picture! He's in the picture!", { sign: "SORRY", by: 'gary' }],
      [{ sign: "30 SECONDS" }, "Thirty seconds? I've got a story that takes forty!", { sign: "NO" }],
      ["We've rehearsed this! Haven't we rehearsed this?", { sign: "WE HAVE NOT" }],
    ],
    '1': [
      [{ sign: "NO MORE COFFEE" }, "It's not coffee! It's hot brown confidence!", { sign: "IT IS COFFEE" }],
      [{ sign: "BREATHE" }, "I'll breathe on Thursday, Sandra!"],
      [{ sign: "STAND STILL" }, "I am still! Everything else is moving!"],
      [{ sign: "WE CAN HEAR YOUR HEART" }, "That's not my heart! That's the band! Isn't that the band?", { sign: "WE HAVE NO BAND" }],
      [{ sign: "BLINK" }, "I blinked at rehearsal!"],
      ["Gary, stop hiding the mugs! I've got a system!", { sign: "THERE ARE 14", by: 'gary' }],
      [{ sign: "THEY ARE SCARED" }, "They're not scared! They're thrilled! That's what thrilled looks like!"],
      [{ sign: "GET OFF THE DESK" }, "I'm not on the desk! Oh! I'm on the desk!"],
      [{ sign: "PLEASE SIT DOWN" }, "Sit down? Me? In front of all these people?"],
      ["Why is everybody whispering? Are you whispering about me?", { sign: "YES", by: 'camera' }],
    ],
  },
  dirty: {
    '1': [
      [{ sign: "SMILE" }, "This is it. This is the smile."],
      [{ sign: "MORE ENERGY" }, "I haven't got any, Sandra. I left it in the nineties."],
      [{ sign: "LOOK AT THE CAMERA" }, "I don't like the way it looks at me."],
      [{ sign: "IS THAT WATER?" }, "Yes. It's Scottish water.", { sign: "PUT IT DOWN" }],
      [{ sign: "STICK TO THE SCRIPT" }, "I've read the script. That's why I'm drinking."],
      [{ sign: "THEY CAN HEAR YOU" }, "Good. Then somebody can."],
      [{ sign: "SAY SOMETHING NICE" }, "...Nice shoes.", { sign: "ABOUT THEM" }],
      [{ sign: "5 MINUTES LEFT" }, "Of the show, or of me?"],
      ["Gary's eating a sandwich. I'm doing the best work of my life here, and Gary's eating a sandwich.", { sign: "IT IS EGG", by: 'gary' }],
      [{ sign: "BE CHARMING" }, "I was charming in 1994, Sandra. You missed it."],
      ["Don't roll your eyes at me, Sandra. I can hear them."],
      [{ sign: "WE ARE LIVE" }, "Speak for yourself."],
    ],
    '2': [
      [{ sign: "STOP DRINKING" }, "I have stopped! I stopped, and then I started again!"],
      [{ sign: "WE ARE GETTING COMPLAINTS" }, "Who's complaining? Is it my mother?", { sign: "YES" }],
      [{ sign: "214 COMPLAINTS" }, "Two hundred and fourteen people are watching? That's our best night!"],
      [{ sign: "NO SWEARING" }, "I haven't fucking sworn!", { sign: "215" }],
      [{ sign: "THAT IS A PLANT" }, "Well, it's a better listener than you are, Sandra."],
      [{ sign: "WHERE ARE THE CARDS?" }, "I ate one.", { sign: "WHICH ONE?", by: 'gary' }],
      [{ sign: "GIVE GARY THE GLASS" }, "Gary's not having it. Gary, get your own."],
      [{ sign: "YOUR FLY" }, "What about it? Oh. Oh, that's been down since Tuesday."],
      [{ sign: "LAWYER ON LINE 2" }, "Tell him I'm dead. Tell her as well."],
      ["What's he pointing at? Why's he pointing? Has he got a question?", { sign: "BEHIND YOU", by: 'camera' }],
      [{ sign: "YOU ALREADY SAID THAT" }, "Then it must've been good!"],
      [{ sign: "DRINK THIS (COFFEE)" }, "Coffee? What have I done to you?", { sign: "SEE LIST" }],
      [{ sign: "PLEASE. MY MORTGAGE.", by: 'gary' }, "Don't cry on the set, Gary. It's rented."],
    ],
    '3': [
      [{ sign: "STOP DRINKING!!!" }, "Can't read it. It's gone all swimmy."],
      [{ sign: "CHANNEL BOSS IS HERE" }, "Where? Him? Hello, sweetheart! You're a prick!", { sign: "THAT IS A PLANT" }],
      [{ sign: "CHANNEL BOSS HAS LEFT" }, "Good. Is his drink still there?"],
      [{ sign: "GO HOME, VIC" }, "I haven't got one, Sandra. She got the home."],
      [{ sign: "WE ARE STILL ON AIR" }, "Are we? Fuck. Hello!"],
      [{ sign: "1,408 COMPLAINTS" }, "Read me the nice one.", { sign: "THERE IS NO NICE ONE" }],
      [{ sign: "STAND UP" }, "I am up. This is up."],
      [{ sign: "WHO IS WINNING?" }, "Not me, Sandra. Not for years."],
      [{ sign: "I QUIT" }, "You can't quit. You're my emergency contact.", { sign: "I KNOW" }],
      ["Gary, Gary, Gary. Come here. You're like a son to me. What's your name?", { sign: "GARY", by: 'gary' }],
      [{ sign: "PLEASE" }, "She said please. Did you see that? Twenty years, and she said please."],
      [{ sign: "WRAP IT UP" }, "Wrap what up? Is it a present?"],
      [{ sign: "TAXI IS HERE" }, "Tell it I'm working. Am I working?", { sign: "NOT REALLY" }],
      [{ sign: "THERE IS NO NEXT SEASON" }, "...Then nobody's going to mind if I have this one."],
    ],
  },
};
/** cards that turn up alone, at the back of a picture or at its edge. Never while a question is open or a result is being read */
export const SIGNS = {
  clean: {
    '0': [
      "APPLAUSE", "LOUDER", "WAVE", "KEEP CLAPPING", "NOT YET", "NOW", "OTHER WAY", "HE IS FINE", "NOBODY TOUCH THAT", "GOOD LUCK",
    ],
    '1': [
      "HIDE THE COFFEE", "WHO GAVE HIM SUGAR?", "DO NOT MAKE EYE CONTACT", "STILL TALKING", "NO SUDDEN MOVES", "HE HAS BEEN UP SINCE 4", "KETTLE CONFISCATED", "CUP 15", "CLAP OR HE STARTS AGAIN", "SEND BISCUITS",
    ],
  },
  dirty: {
    '1': [
      "APPLAUSE (PLEASE)", "IT IS ONLY WATER", "IT IS NOT WATER", "PRETEND TO LAUGH", "HE USED TO BE FAMOUS", "BAR IS CLOSED", "WE COULD NOT AFFORD ANYONE ELSE", "DO NOT ASK ABOUT THE DIVORCE", "WHICH DIVORCE?", "KEEP GOING",
    ],
    '2': [
      "STOP DRINKING", "WE ARE GETTING COMPLAINTS", "WHO GAVE HIM THE BOTTLE?", "IT WAS GARY", "IT WAS NOT GARY", "CUT TO THE PLANT", "APPLAUD SO HE STOPS", "THE SPONSOR HAS LEFT", "WE NO LONGER HAVE A SPONSOR", "HIDE THE OTHER BOTTLE", "MUM RANG", "LOOK NORMAL",
    ],
    '3': [
      "HELP", "SEND HELP", "DOES ANYONE HERE HOST?", "LAWYERS ARE WATCHING", "2,000 COMPLAINTS", "NOW HIRING: HOST", "NOW HIRING: EVERYONE", "JUST CLAP", "IS HE BREATHING?", "HE IS BREATHING", "WE ARE SO SORRY", "NOT HIS REAL HAIR", "THIS IS FINE", "I TRAINED AS A NURSE", "EVERYONE STAY CALM",
    ],
  },
};
