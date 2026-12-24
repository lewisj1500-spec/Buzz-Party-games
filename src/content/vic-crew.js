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
      [{ sign: "NO SWEARING" }, ["I haven't started.", "[affronted] I haven't STARTED."]],
      [{ sign: "SMILE MORE" }, ["This is more.", "[flat, cold] This IS more."]],
      [{ sign: "THAT IS YOUR THIRD" }, ["Third what?", "[innocently, flat] THIRD what?"]],
      [{ sign: "SPEED UP" }, ["You speed up.", "[irritated] YOU speed up."]],
    ],
    '2': [
      [{ sign: "NO SWEARING" }, ["Who the fuck's swearing?", "[drunk] [outraged] Who the FUCK'S swearing?"]],
      [{ sign: "WE ARE GETTING COMPLAINTS" }, ["Oh, good. Somebody's watching.", "[drunk] [slurring, pleased] Oh, GOOD. Somebody's watching."]],
      [{ sign: "LOOK AT THE CAMERA" }, ["I'm looking at both of them.", "[drunk] [slurring, irritated] I'm looking at BOTH of them."]],
      [{ sign: "PUT IT DOWN" }, ["I've only just picked it up.", "[drunk] [hurt] I've only just picked it UP."]],
      [{ sign: "DRINK SOME WATER" }, ["I'm not thirsty.", "[drunk] [slurring, politely] I'm not THIRSTY."]],
    ],
    '3': [
      [{ sign: "GO HOME" }, ["Can I?", "[very drunk, slurring heavily] [hopefully] CAN I?"]],
      [{ sign: "WHO IS WINNING?" }, ["Are we playing something?", "[very drunk, slurring heavily] [surprised] Are we playin' shomethin'?"]],
      [{ sign: "THE CAMERA IS ON" }, ["Is it? Turn it off, then.", "[very drunk, slurring heavily] IZZIT? [helpfully] Turn it off, then."]],
      [{ sign: "PUT YOUR SHOE ON" }, ["It is on.", "[very drunk, slurring heavily] [patiently] It ISH on."], { sign: "ON YOUR FOOT" }],
      [{ sign: "PLEASE STOP" }, ["Nearly finished.", "[very drunk, slurring heavily] [reassuring] Nearly finished."]],
      [{ sign: "WAKE UP" }, ["I'm up. I'm up. What is it?", "[very drunk, slurring heavily] [startled] I'm up. I'm UP! [mumbling] Wha' ish it?"]],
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
