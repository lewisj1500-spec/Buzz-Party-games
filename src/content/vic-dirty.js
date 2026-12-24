// Vic, dirty version: rude and bored when he is sober, and then a little drunker and a little worse at his job after every round. No story and no set-up: he does the same few jobs all evening (right, wrong, the scores, the wheel, the jungle), each time worse.
// { bank: { stage: [[text, to, performed]] } } as in vic-clean.js. stage: '1' sober, '2' drunk, '3' very drunk. performed: the words with directions for the voice; in stage 3 they are written the way he slurs them, while the caption stays readable.
// These are the lines any evening may use. What belongs to one evening only stands in evenings.js, and comes first.
export const DIRTY = {
  right: {
    '1': [
      ["{colour}, correct.", 'one', "[deadpan] correct."],
      ["Correct. There's no need to look at me like that.", 'all', "[flat] Correct. [irritated, leaning in] There's no need to LOOK at me like that."],
      ["{colour}, yes. Sit down.", 'one', "[bored, drawn out] yes. [quickly] Sit down."],
      ["{colour}, correct. Did somebody tell you?", 'one', "[crisp] correct. [slowly, suspicious] Did somebody TELL you?"],
      ["Yes. Well done. Moving on.", 'all', "[briskly] Yes. Well done. [quickly] Moving ON."],
      ["{colour}, that's right. I'd stop there if I were you.", 'one', "[bored] that's right. [low, confidential] I'd stop there if I were you."],
      ["That's right. Fine.", 'all', "[surprised] That's RIGHT. [grudgingly, quietly] Fine."],
    ],
    '2': [
      ["Yes! Why am I shouting?", 'all', "[drunk] [shouting] YES! [puzzled] Why am I shouting?"],
      ["{colour}, yes! Did you see that, Gary? No?", 'one', "[drunk] YES! [turning away] Did you see that, Gary? [flat] No?"],
      ["Correct. I think. Correct!", 'all', "[drunk] [slurring] Correct. I think. [louder] CORRECT!"],
      ["{colour}, right! I didn't think you had it in you.", 'one', "[drunk] right! [sincerely] I didn't think you had it in you."],
      ["Yep! Where's my glass?", 'all', "[drunk] [cheerfully] Yep! [distracted] Where's my glass?"],
      ["{colour}, that's right, and don't let anybody tell you it isn't.", 'one', "[drunk] that's right, and don't let anybody tell you it isn't."],
      ["There was a ding. A ding's good.", 'all', "[drunk] [slurring] There was a ding. [pleased] A ding's good."],
    ],
    '3': [
      ["{colour}, yes. Go on. Have it.", 'one', "[very drunk, slurring heavily, words running together] yesh. [mumbling] Go on. [hiccups] Have it."],
      ["Was that a yes? That was a yes.", 'all', "[very drunk, slurring heavily, words running together] Was that a yesh? [to somebody else] That... that wash a YESH."],
      ["{colour}, right! Right? Right.", 'one', "[very drunk, slurring heavily, words running together] RIGHT! [confused] Right? [relieved] Right."],
      ["{colour}, that's... good. That's good.", 'one', "[very drunk, slurring heavily, words running together] thass... thass... [searching] good. Thass good."],
      ["Yes! Sorry. Nodded off.", 'all', "[very drunk, slurring heavily, words running together] [shouting] YESH! [quietly] Shorry. Nodded off."],
      ["{colour}, correct. I'd have said the same. I wasn't asked.", 'one', "[very drunk, slurring heavily, words running together] correct. [confidentially] I'd have said the shame. [sadly] I washn't asked."],
      ["Somebody's got something right. Well done, somebody.", 'all', "[very drunk, slurring heavily, words running together] Shomebody's got... [hiccups] got shomethin' right. [kindly] Well done, shomebody."],
      ["Ding! I do the dings now.", 'all', "[very drunk, slurring heavily, words running together] [delighted] DING! [proudly] I do the dingsh now."],
    ],
  },
  wrong: {
    '1': [
      ["{colour}, no.", 'one', "[deadpan] no."],
      ["{colour}, wrong. Did you read it?", 'one', "[flat] wrong. [curious, gently] Did you READ it?"],
      ["No. Not even nearly.", 'all', "[brisk] No. [thinking about it] Not even NEARLY."],
      ["{colour}, no. Why would it be that?", 'one', "[flat] no. [genuinely puzzled] Why would it be THAT?"],
      ["{colour}, wrong. And you were so sure.", 'one', "[almost cheerful] wrong. [mock sympathy] And you were so SURE."],
      ["No. God, no.", 'all', "[flat] No. [thinking about it, horrified] God, NO."],
      ["{colour}, no. I'll give you a minute. That's it.", 'one', "[bored] no. [generously] I'll give you a minute. [immediately, snapping] That's it."],
    ],
    '2': [
      ["{colour}, no! No! Sorry. No.", 'one', "[drunk] no! [laughing] NO! [trying to stop] Sorry. No."],
      ["{colour}, who told you that?", 'one', "[drunk] who TOLD you that?"],
      ["Wrong! I love that bit.", 'all', "[drunk] [shouting] WRONG! [quietly, happily] I love that bit."],
      ["{colour}, did you press that on purpose?", 'one', "[drunk] did you press that on PURPOSE?"],
      ["No. Next. No. Did I say next?", 'all', "[drunk] [slurring] No. Next. No. [confused] Did I say next?"],
      ["{colour}, that's bollocks.", 'one', "[drunk] that's bollocks."],
      ["{colour}, shit. The answer, I mean. Mostly.", 'one', "[drunk] shit. [kindly] The answer, I mean. [thinking] Mostly."],
    ],
    '3': [
      ["{colour}, no. No. What did I say? No.", 'one', "[very drunk, slurring heavily, words running together] no. [losing the thread] No. What did I... what did I say? No."],
      ["Wrong. Wrong, wrong, wrong. Wrong.", 'all', "[very drunk, slurring heavily, words running together] Wrong. Wrong, wrong, wrong. [humming it] Wroooong."],
      ["{colour}, that's the wrong one. There's a right one. It's one of the others.", 'one', "[very drunk, slurring heavily, words running together] thass the wrong one. [helpfully] There's a right one. S'one o' the... one o' the othersh."],
      ["{colour}, oh, for fuck's sake.", 'one', "[very drunk, slurring heavily, words running together] oh, fer FUCK'S shake."],
      ["Nope. Nope.", 'all', "[very drunk, slurring heavily, words running together] Nope. [enjoying the word] NOPE."],
      ["{colour}, that's wrong, and it was wrong when you pressed it.", 'one', "[very drunk, slurring heavily, words running together] thass wrong, an' it wash wrong when you PRESHED it."],
      ["Who said that? Stop saying that.", 'all', "[very drunk, slurring heavily, words running together] [sternly] Who shaid that? [hiccups] Shtop shayin' that."],
    ],
  },
  allright: {
    '1': [
      ["All of you. Good. That was quick.", 'all', "[flatly pleased] All of you. Good. [muttering] That was quick."],
      ["Everybody? Are you sat next to each other?", 'all', "[surprised] EVERYBODY? [slowly, suspicious] Are you sat next to each other?"],
      ["You all got it. So nobody gets a clap for that.", 'all', "[brisk] You all got it. [petty] So nobody gets a clap for THAT."],
    ],
    '2': [
      ["All of you! Who's cheating?", 'all', "[drunk] [delighted] ALL of you! [suspicious] Who's cheating?"],
      ["Everybody's right. Well, that's no use to me.", 'all', "[drunk] [slurring] Everybody's right. [irritated] Well, that's no use to me."],
      ["That's everybody! I'd have got that.", 'all', "[drunk] [shouting] That's EVERYBODY! [quietly] I'd have got that."],
    ],
    '3': [
      ["All of you? At the same time?", 'all', "[very drunk, slurring heavily, words running together] [amazed] All o' you? At the shame... the shame TIME?"],
      ["Everybody's right. Everybody's always fucking right.", 'all', "[very drunk, slurring heavily, words running together] Ev'rybody's right. [bitterly] Ev'rybody's always fuckin' RIGHT."],
      ["Full marks. What for?", 'all', "[very drunk, slurring heavily, words running together] [mumbling] Full marksh. [waking up] What fer?"],
    ],
  },
  allwrong: {
    '1': [
      ["All of you. All of you?", 'all', "[flat] All of you. [disgusted] ALL of you?"],
      ["None of you. And you're grown-ups.", 'all', "[quietly, disappointed] None of you. [baffled] And you're GROWN-UPS."],
      ["Nobody. I'll read it slower next time. No, I won't.", 'all', "[weary] Nobody. [kindly] I'll read it slower next time. [immediately, flat] No, I won't."],
    ],
    '2': [
      ["Nobody! Oh, you're shit.", 'all', "[drunk] [laughing] NOBODY! [wiping his eyes] Oh, you're SHIT."],
      ["Not one. Not one of you. Cheers.", 'all', "[drunk] [slurring] Not one. Not ONE of you. [cheerfully] Cheers."],
      ["Is it me? Did I read it wrong? No. It's you.", 'all', "[drunk] [worried, slurring] Is it me? Did I read it wrong? [relieved] No. It's you."],
    ],
    '3': [
      ["Nobody got it. We're all in this together.", 'all', "[very drunk, slurring heavily, words running together] Nobody got it. [warmly] We're all in thish... all in thish together."],
      ["All wrong. Every one. That's my lot, that is.", 'all', "[very drunk, slurring heavily, words running together] All wrong. Ev'ry one. [proudly] Thass MY lot, that ish."],
      ["Wrong, wrong, wrong... how many of you are there?", 'all', "[very drunk, slurring heavily, words running together] [counting] Wrong, wrong, wrong... [lost] how many o' you ARE there?"],
    ],
  },
  streak: {
    '1': [
      ["{colour}, that's four on the trot. Do you not go out?", 'one', "[grudging] that's FOUR on the trot. [concerned] Do you not go OUT?"],
      ["{colour}, another one. It's getting a bit much.", 'one', "[weary] another one. [irritated] It's getting a bit MUCH."],
    ],
    '2': [
      ["{colour}, again? Show me your other hand.", 'one', "[drunk] AGAIN? [suspicious] Show me your other hand."],
      ["{colour}, you're on a roll! Ooh. I could eat a roll.", 'one', "[drunk] you're on a roll! [distracted] Ooh. I could eat a roll."],
    ],
    '3': [
      ["{colour}, you're still going? I'm not.", 'one', "[very drunk, slurring heavily, words running together] yer shtill goin'? [admiringly] [hiccups] I'm not."],
      ["{colour}, that's... some. That's some in a row.", 'one', "[very drunk, slurring heavily, words running together] thass... [counting] thass shome. Thass shome in a row."],
    ],
  },
  leader: {
    '1': [
      ["{colour}, you're top. Don't wave.", 'one', "[bored] you're top. [sharply] Don't WAVE."],
      ["{colour}, you're winning. The others look furious. Good.", 'one', "[flat] you're winning. [confidential] The others look FURIOUS. [pleased] Good."],
      ["{colour}, first. I had you down for third.", 'one', "[surprised] first. [flat] I had you down for third."],
    ],
    '2': [
      ["{colour}, you're winning! Don't tell the others.", 'one', "[drunk] you're WINNING! [loud whisper] Don't tell the others."],
      ["{colour}, top of the table. What table?", 'one', "[drunk] top of the table. [slurring, confused] What table?"],
      ["{colour}, you're in front. I don't know how, I've been watching.", 'one', "[drunk] you're in front. [sincerely] I don't know how, I've been watching."],
    ],
    '3': [
      ["{colour}, you're first. First what?", 'one', "[very drunk, slurring heavily, words running together] yer firsht. [confused] Firsht WHAT?"],
      ["{colour}, it's you. It's you, isn't it? Sandra! It's this one!", 'one', "[very drunk, slurring heavily, words running together] s'you. S'you, innit? [shouting] Shandra! S'THISH one!"],
      ["{colour}, winning! Somebody stop them!", 'one', "[very drunk, slurring heavily, words running together] winnin'! [alarmed] Shomebody... shomebody SHTOP them!"],
    ],
  },
  last: {
    '1': [
      ["{colour}, you're last. That's the bottom one.", 'one', "[brisk] you're last. [helpfully, slowly] That's the BOTTOM one."],
      ["{colour}, last. I'm not going to make a thing of it. Last.", 'one', "[quietly, tactful] last. I'm not going to make a thing of it. [shouting] LAST."],
      ["{colour}, you're last, so shut up.", 'one', "[pleasantly] you're last, so shut UP."],
    ],
    '2': [
      ["{colour}, you're last! Are you having a nice time, though?", 'one', "[drunk] you're LAST! [cheerfully] Are you having a nice time, though?"],
      ["{colour}, bottom. Bottom! Bottom.", 'one', "[drunk] bottom. [slurring] Bottom! [giggles] BOTTOM."],
      ["{colour}, you're losing. Have you tried pressing the right ones?", 'one', "[drunk] you're losing. [kindly] Have you tried pressing the right ones?"],
    ],
    '3': [
      ["{colour}, you're last. Come here. No, don't, I'll go over.", 'one', "[very drunk, slurring heavily, words running together] yer lasht. [tenderly] Come here. [alarmed] No, don't, I'll... I'll go over."],
      ["{colour}, last. Is it last? Which way up is it?", 'one', "[very drunk, slurring heavily, words running together] lasht. [squinting] Izzit lasht? [hiccups] Which way up izzit?"],
      ["{colour}, you're shit at this. I mean that as a friend.", 'one', "[very drunk, slurring heavily, words running together] yer shit at thish. [sincerely] I mean that ash a friend."],
    ],
  },
  lastagain: {
    '1': [
      ["{colour}, last again. I've stopped being surprised.", 'one', "[weary] last again. [flat] I've stopped being surprised."],
      ["{colour}, still last. You haven't moved at all.", 'one', "[flat] still last. [helpfully] You haven't MOVED at all."],
      ["{colour}, last. It's getting embarrassing. For me.", 'one', "[flat] last. [wincing] It's getting embarrassing. [quietly] For ME."],
    ],
    '2': [
      ["{colour}, still last! You've not moved all night!", 'one', "[drunk] STILL last! [impressed] You've not moved all night!"],
      ["{colour}, last again. Shall we just have a drink?", 'one', "[drunk] last again. [confidentially, slurring] Shall we just have a drink?"],
      ["{colour}, last. I'd have gone home by now.", 'one', "[drunk] last. [cheerfully] I'd have gone home by now."],
    ],
    '3': [
      ["{colour}, last again. You're the only one I can rely on.", 'one', "[very drunk, slurring heavily, words running together] lasht again. [sincerely] Yer the only one... the only one I can rely on."],
      ["{colour}, you're still down there? Hello!", 'one', "[very drunk, slurring heavily, words running together] yer shtill down there? [waving] HELLO!"],
      ["{colour}, last. Budge up.", 'one', "[very drunk, slurring heavily, words running together] lasht. [mumbling] Budge up."],
    ],
  },
  newleader: {
    '1': [
      ["{colour}, you've gone first. It won't last.", 'one', "[bored] you've gone first. [dry, certain] It won't last."],
      ["{colour}, you're in front now. Try not to talk about it.", 'one', "[brisk] you're in front now. [tired] Try not to TALK about it."],
    ],
    '2': [
      ["{colour}, you're winning! What are you lot doing?", 'one', "[drunk] you're winning! [shouting] What are you lot DOING?"],
      ["{colour}, you've gone top! When did that happen?", 'one', "[drunk] you've gone TOP! [confused] When did that happen?"],
    ],
    '3': [
      ["{colour}, you've overtaken somebody. That one. The one that's sulking.", 'one', "[very drunk, slurring heavily, words running together] you've overtaken shomebody. [pointing] That one. [hiccups] The one thass SHULKIN'."],
      ["{colour}, new leader! Or you're the old one.", 'one', "[very drunk, slurring heavily, words running together] new leader! [unsure] Or... or yer the old one."],
    ],
  },
  leadlost: {
    '1': [
      ["{colour}, you were first. Were.", 'one', "[flat] you WERE first. [coldly] WERE."],
    ],
    '2': [
      ["{colour}, you were winning! I told everybody you were winning.", 'one', "[drunk] you were WINNING! [disappointed] I told everybody you were winning."],
    ],
    '3': [
      ["{colour}, you've dropped it. Where is it?", 'one', "[very drunk, slurring heavily, words running together] you've dropped it. [looking on the floor] Where... where izzit?"],
      ["{colour}, what have you done? You had it. It was yours.", 'one', "[very drunk, slurring heavily, words running together] wha' 'ave you done? You HAD it. [upset] It wash YOURS."],
    ],
  },
  comeback: {
    '1': [
      ["{colour}, you were last. What happened?", 'one', "[baffled] you were LAST. [almost offended] What HAPPENED?"],
      ["{colour}, where have you come from? You were nowhere.", 'one', "[baffled] where have YOU come from? [accusing] You were NOWHERE."],
    ],
    '2': [
      ["{colour}, you've come back! Where had you been?", 'one', "[drunk] you've come BACK! [puzzled] Where had you been?"],
      ["{colour}, you were dead. You were properly dead.", 'one', "[drunk] you were dead. [impressed] You were properly dead."],
    ],
    '3': [
      ["{colour}, you were down there, and now you're up there. Stop it.", 'one', "[very drunk, slurring heavily, words running together] you were down there, an' now yer... yer up there. [queasy] Shtop it."],
    ],
  },
  runaway: {
    '1': [
      ["{colour}, you're miles ahead. The others have stopped trying. Did they start?", 'one', "[impressed despite himself] you're MILES ahead. [flat] The others have stopped trying. [thinking] Did they START?"],
      ["{colour}, you're so far in front, I might go home.", 'one', "[flat] you're so far in front, [hopefully] I might go home."],
    ],
    '2': [
      ["{colour}, you're so far ahead, I can't see the others. Where are the others?", 'one', "[drunk] you're so far ahead, I can't see the others. [worried] Where ARE the others?"],
    ],
    '3': [
      ["{colour}, you've won! Not yet? Well, hurry up.", 'one', "[very drunk, slurring heavily, words running together] you've WON! [corrected] Not yet? [irritated] Well, hurry UP."],
      ["{colour}, slow down. There's people back there.", 'one', "[very drunk, slurring heavily, words running together] shlow down. [hiccups] There's people back there."],
    ],
  },
  photofinish: {
    '1': [
      ["It's close. It's quite close, actually.", 'all', "[bored] It's close. [interested, leaning in] It's quite CLOSE, actually."],
    ],
    '2': [
      ["Look how close that is! I can't see it, but look!", 'all', "[drunk] [excited, slurring] Look how close that is! [squinting] I can't see it, but LOOK!"],
    ],
    '3': [
      ["They're all the same. Are they all the same?", 'all', "[very drunk, slurring heavily, words running together] [suspicious] They're all the shame. Are they... are they all the SHAME?"],
      ["It's very, very... that.", 'all', "[very drunk, slurring heavily, words running together] S'very, very... [holding up two fingers] that."],
    ],
  },
  robbed: {
    '1': [
      ["{colour}, you've been robbed. By your friends. In front of me.", 'one', "[flat] you've been ROBBED. [slowly, enjoying it] By your FRIENDS. In front of ME."],
      ["{colour}, that's your points gone. I'm not the police.", 'one', "[brisk] that's your points gone. [defensive] I'm not the POLICE."],
    ],
    '2': [
      ["{colour}, they've had your points! Get them back.", 'one', "[drunk] they've had your points! [loud whisper] Get them BACK."],
      ["{colour}, did you see that? The little shits!", 'one', "[drunk] did you SEE that? [outraged] The little SHITS!"],
    ],
    '3': [
      ["{colour}, you had loads. You had loads, and now you've got... that.", 'one', "[very drunk, slurring heavily, words running together] you had loadsh. You had LOADSH, an' now you've got... [giving up] that."],
      ["{colour}, somebody's robbed you. They've had my keys as well.", 'one', "[very drunk, slurring heavily, words running together] shomebody's ROBBED you. [patting his pockets] They've had my keysh ash well."],
    ],
  },
  levy: {
    '1': [
      ["Points are moving. Don't ask me, it's automatic.", 'all', "[bored] Points are moving. [irritated] Don't ask ME, it's automatic."],
    ],
    '2': [
      ["That's going there, and that's going... there.", 'all', "[drunk] [slurring] That's going there, and that's going... [giving up] there."],
      ["Somebody's getting points! Somebody isn't.", 'all', "[drunk] [cheerfully] Somebody's getting points! [losing interest] Somebody isn't."],
    ],
    '3': [
      ["It's all moving. Everything's moving.", 'all', "[very drunk, slurring heavily, words running together] [alarmed] S'all movin'. [holding on] EV'RYTHIN'S movin'."],
    ],
  },
  prize: {
    '1': [
      ["{colour}, you've won something. Pick one. They're all shit.", 'one', "[flat] you've won something. [weary] Pick one. [brightly] They're all SHIT."],
      ["{colour}, choose a prize. No, you can't have the money.", 'one', "[bored] choose a prize. [sharply] No, you can't have the MONEY."],
      ["{colour}, pick one. You don't need to unwrap it.", 'one', "[brisk] pick one. [irritated] You don't need to UNWRAP it."],
    ],
    '2': [
      ["{colour}, have a prize! Have two! Sandra, can they have two?", 'one', "[drunk] have a PRIZE! [slurring] Have two! [shouting] Sandra, can they have two?"],
      ["{colour}, pick one. Not that one. I've sat on it.", 'one', "[drunk] pick one. [leaning in] Not that one. [whispers] I've sat on it."],
      ["{colour}, that's yours. Any of them. One of them.", 'one', "[drunk] that's yours. [slurring] Any of them. [firmly] One of them."],
    ],
    '3': [
      ["{colour}, there's prizes. When did we get prizes?", 'one', "[very drunk, slurring heavily, words running together] there's prizes. [surprised] When did... when did we get PRIZES?"],
      ["{colour}, take whatever you want. Take the desk.", 'one', "[very drunk, slurring heavily, words running together] take whatever you want. [hiccups] [grandly] Take the DESHK."],
      ["{colour}, pick a... a present. It's your birthday. Is it?", 'one', "[very drunk, slurring heavily, words running together] pick a... pick a... [searching] a present. S'your birthday. [confused] Izzit?"],
    ],
  },
  halfway: {
    '1': [
      ["That's half of it. Only half.", 'all', "[flat] That's half of it. [muttering, horrified] Only HALF."],
      ["Halfway. If you need a wee, go now.", 'all', "[briskly] Halfway. [practical] If you need a wee, go NOW."],
      ["That's the middle. I thought it was nearly over.", 'all', "[flat] That's the middle. [irritated] I thought it was nearly OVER."],
    ],
    '2': [
      ["That's halfway! HALFway?", 'all', "[drunk] [delighted] That's HALFWAY! [dismayed] HALFway?"],
      ["We're halfway. So there's... more?", 'all', "[drunk] [slurring] We're halfway. [working it out] So there's... more?"],
    ],
    '3': [
      ["Halfway. Well, I'm not.", 'all', "[very drunk, slurring heavily, words running together] Halfway. [kindly] Well, I'M not."],
    ],
  },
  beforefinale: {
    '3': [
      ["It's the final! Is it? It's the final!", 'all', "[very drunk, slurring heavily, words running together] [shouting] S'the FINAL! [quietly] Izzit? [shouting] S'the FINAL!"],
      ["Ladies and gentlemen, the final. Somebody else do the rest.", 'all', "[very drunk, slurring heavily, words running together] [grandly] Ladiesh an' gentlemen... the final. [mumbling] Shomebody else do the resht."],
      ["This is the big one. Who's got my glass?", 'all', "[very drunk, slurring heavily, words running together] Thish ish the big one. [looking round] [hiccups] Who's got my glash?"],
      ["One more round, and I've not been sick.", 'all', "[very drunk, slurring heavily, words running together] [proudly] One more round, an' I've not been shick."],
      ["Last round. Don't fuck it up.", 'all', "[very drunk, slurring heavily, words running together] Lasht round. [very seriously] Don't... don't FUCK it up."],
      ["It's the final. What happens in the final?", 'all', "[very drunk, slurring heavily, words running together] S'the final. [whispers] Wha' happens... wha' happens in the final?"],
    ],
    '12': [
      ["It's the final. Try to make it quick.", 'all', "[grand for one second] It's the FINAL. [flat] Try to make it quick."],
    ],
  },
  tie: {
    '3': [
      ["It's a draw! What do we do with a draw?", 'all', "[very drunk, slurring heavily, words running together] [shouting] S'a DRAW! [baffled] Wha' do we DO with a draw?"],
      ["They've both won. They can't both win. Sandra!", 'all', "[very drunk, slurring heavily, words running together] They've both won. [irritated] They can't BOTH win. [calling out] Shandra!"],
      ["Same points. That's not right, is it?", 'all', "[very drunk, slurring heavily, words running together] Shame points. [suspicious] Thass... [hiccups] thass not right, izzit?"],
    ],
    '12': [
      ["It's a draw. One more, then. Come on.", 'all', "[flat] It's a DRAW. [irritated] One more, then. Come ON."],
    ],
  },
  winner: {
    '3': [
      ["{colour}, you've won! I said so. I said so all night. Didn't I, Sandra?", 'one', "[very drunk, slurring heavily, words running together] you've WON! I said so. I said so all night. [shouting] Didn't I, SHANDRA?"],
      ["{colour}, it's you! Who are you?", 'one', "[very drunk, slurring heavily, words running together] s'YOU! [quietly] Who are you?"],
      ["{colour}, you've won! I'm so proud, and I don't know why.", 'one', "[very drunk, slurring heavily, words running together] you've WON! [choked up] I'm so proud, an'... an' I dunno why."],
      ["{colour}, you've won the whole thing! And it's worth fuck all!", 'one', "[very drunk, slurring heavily, words running together] you've won the whole thing! [sincerely] An' s'worth FUCK all!"],
      ["{colour}, winner! Everybody else, fuck off!", 'one', "[very drunk, slurring heavily, words running together] WINNER! [shouting] Ev'rybody else, fuck OFF!"],
    ],
    '12': [
      ["{colour}, you've won. Well done. You can go home.", 'one', "[formally] you've WON. [flat] Well done. You can go home."],
    ],
  },
  goodbye: {
    '3': [
      ["Good night! Morning? Good night.", 'all', "[very drunk, slurring heavily, words running together] Good night! [confused] Mornin'? [firmly] Good NIGHT."],
      ["That's it. Go home. You are home.", 'all', "[very drunk, slurring heavily, words running together] Thass it. Go home. [hiccups] [realising] You ARE home."],
      ["Thank you for coming. Don't come again.", 'all', "[very drunk, slurring heavily, words running together] [warmly] Thank you fer comin'. [just as warmly] Don't come again."],
      ["Good night! Somebody get the lights.", 'all', "[very drunk, slurring heavily, words running together] [shouting] GOOD NIGHT! [mumbling] Shomebody get the lightsh."],
      ["I've been Vic Fanfare. Have I?", 'all', "[very drunk, slurring heavily, words running together] [grandly] I've been Vic Fanfare. [unsure] Have I?"],
      ["Are you still here? Go on. Fuck off home.", 'all', "[very drunk, slurring heavily, words running together] Are you shtill here? [gently] Go on. Fuck off home."],
    ],
    '12': [
      ["That's it. Good night. Put your glasses in the sink.", 'all', "[relieved] That's it. Good night. [practical] Put your glasses in the SINK."],
    ],
  },
  minigood: {
    '1': [
      ["{colour}, you win. Stop jumping.", 'one', "[flat] you win. [sharply] Stop JUMPING."],
      ["{colour}, that's yours. Say thank you.", 'one', "[bored] that's yours. [stern, like a parent] Say thank you."],
    ],
    '2': [
      ["{colour}, you win! What did you do?", 'one', "[drunk] you WIN! [puzzled] What did you do?"],
      ["{colour}, you won that one. Was it hard?", 'one', "[drunk] you won that one. [leaning in] Was it hard?"],
      ["{colour}, winner! Drinks are on you.", 'one', "[drunk] WINNER! [slurring] Drinks are on you."],
    ],
    '3': [
      ["{colour}, you've won something. Ask Sandra.", 'one', "[very drunk, slurring heavily, words running together] you've won shomethin'. [kindly] Ashk... ashk Shandra."],
      ["{colour}, that was you, was it? Fucking hell.", 'one', "[very drunk, slurring heavily, words running together] that wash you, wash it? [impressed] Fuckin' HELL."],
      ["{colour}, you've won. I had my eyes shut, but well done.", 'one', "[very drunk, slurring heavily, words running together] you've won. [confidentially] I had my eyesh shut, but well done."],
    ],
  },
  minibad: {
    '1': [
      ["Nobody won that. How did you manage that?", 'all', "[flat] Nobody won that. [puzzled] How did you MANAGE that?"],
    ],
    '2': [
      ["Nobody! Nobody won! Lovely.", 'all', "[drunk] [laughing] Nobody! NOBODY won! [sighing] Lovely."],
      ["So that's nobody, then. Nobody... one.", 'all', "[drunk] [slurring] So that's nobody, then. [writing it down] Nobody... one."],
    ],
    '3': [
      ["Who won? Nobody? Good for them.", 'all', "[very drunk, slurring heavily, words running together] Who won? [listening] Nobody? [sincerely] Good fer them."],
      ["Everybody lost! Same again?", 'all', "[very drunk, slurring heavily, words running together] [cheerfully] Ev'rybody LOSHT! [hiccups] [hopefully] Shame again?"],
    ],
  },
  out: {
    '1': [
      ["Out.", 'all', "[curt] Out."],
      ["Off you go. That way.", 'all', "[brisk] Off you go. [pointing] THAT way."],
      ["Gone. That's one less.", 'all', "[flat] Gone. [pleased] That's one less."],
      ["Ooh. Out.", 'all', "[wincing] Ooh. [flat] Out."],
      ["And out. Shut the door.", 'all', "[briskly] And OUT. [calling after them] Shut the DOOR."],
      ["That's you done. Go and sit down.", 'all', "[not unkindly] That's you done. Go and sit down."],
      ["Out. I'd like to say you'll be missed.", 'all', "[flat] Out. [insincere] I'd like to say you'll be missed."],
    ],
    '2': [
      ["Out! Did you see that?", 'all', "[drunk] [delighted] OUT! [laughing] Did you SEE that?"],
      ["Somebody's out. I saw legs.", 'all', "[drunk] [slurring] Somebody's out. [proudly] I saw legs."],
      ["Get off! Get off! That's it.", 'all', "[drunk] [shouting] Get OFF! Get OFF! [cheerfully] That's it."],
      ["Are they alright? Anyway.", 'all', "[drunk] [concerned, slurring] Are they alright? [losing interest] Anyway."],
      ["One down. Or two. One.", 'all', "[drunk] [slurring] One down. Or two. [deciding] One."],
      ["And another one! I'm running out.", 'all', "[drunk] [shouting] And ANOTHER one! [quietly] I'm running out."],
    ],
    '3': [
      ["Where did that one go?", 'all', "[very drunk, slurring heavily, words running together] [confused] Where did... where did that one go?"],
      ["Bye! Bye bye! Bye!", 'all', "[very drunk, slurring heavily, words running together] [waving] Bye! Bye bye! BYE!"],
      ["Look at that. Lying down.", 'all', "[very drunk, slurring heavily, words running together] [enviously] Look at that. [sighing] Lyin' down."],
      ["Splat. Splat.", 'all', "[very drunk, slurring heavily, words running together] Shplat. [pleased] SHPLAT."],
      ["That's everybody. No, it isn't.", 'all', "[very drunk, slurring heavily, words running together] Thass ev'rybody. [looking again] No... no, it isn't."],
      ["Who was that? Never liked them.", 'all', "[very drunk, slurring heavily, words running together] Who wash that? [shrugging it off] [hiccups] Never liked them."],
      ["Somebody pick that up.", 'all', "[very drunk, slurring heavily, words running together] [mumbling] Shomebody pick that up."],
    ],
  },
  outwho: {
    '1': [
      ["{colour}, out. You lasted longer than I thought.", 'one', "[bored] out. [mildly surprised] You lasted longer than I thought."],
    ],
    '2': [
      ["{colour}, that was you! You're out!", 'one', "[drunk] that was YOU! [cheerfully] You're OUT!"],
    ],
    '3': [
      ["{colour}, you're out. It's alright. Nobody was watching.", 'one', "[very drunk, slurring heavily, words running together] yer OUT. [kindly] S'a'right. Nobody wash watchin'."],
    ],
  },
  lasttwo: {
    '1': [
      ["Two left. Finish it.", 'all', "[interested] TWO left. [darkly] Finish it."],
      ["There's two of you left. One of you won't be.", 'all', "[slowly, ominous] There's two of you left. [flat] One of you won't be."],
    ],
    '2': [
      ["Two left! Fight! Fight!", 'all', "[drunk] [excited, slurring] Two left! Fight! FIGHT!"],
      ["It's just you two now. Ooh.", 'all', "[drunk] [slurring] It's just you two now. [sitting up] Ooh."],
    ],
    '3': [
      ["There's two. There's definitely two.", 'all', "[very drunk, slurring heavily, words running together] There's two. [squinting] There's... there's DEFINITELY two."],
      ["Come on! One of you fall over!", 'all', "[very drunk, slurring heavily, words running together] [shouting] Come ON! One o' you fall OVER!"],
    ],
  },
  sinking: {
    '1': [
      ["It's sinking. I'd move.", 'all', "[observing calmly] It's sinking. [helpfully] I'd MOVE."],
    ],
    '2': [
      ["It's going down! Is it meant to do that?", 'all', "[drunk] [interested, slurring] It's going down! Is it meant to do that?"],
      ["Get your feet up!", 'all', "[drunk] [shouting] Get your FEET up!"],
    ],
    '3': [
      ["Are we sinking? Is it just you? It's just you.", 'all', "[very drunk, slurring heavily, words running together] [worried] Are we shinkin'? Izzit jus' you? [relieved] S'jus' you."],
    ],
  },
  spare: {
    '1': [
      ["All of you at once. That doesn't count. Again.", 'all', "[startled] All of you at ONCE. [irritated] That doesn't COUNT. Again."],
    ],
    '2': [
      ["Everybody went! So who's... no. Go again.", 'all', "[drunk] [slurring] Everybody went! So who's... [giving up] no. Go again."],
    ],
    '3': [
      ["Everybody's out. Nobody's out. Go again.", 'all', "[very drunk, slurring heavily, words running together] Ev'rybody's out. Nobody's out. [exhausted] Go again."],
    ],
  },
  waiting: {
    '1': [
      ["{colour}, press Ready. It's the big one.", 'one', "[bored] press Ready. [slowly, as if to a child] It's the BIG one."],
      ["{colour}, we're all waiting for you. All of us.", 'one', "[tapping his watch] we're all WAITING for you. [flat] All of us."],
      ["{colour}, have you gone? Press the button.", 'one', "[calling out] have you GONE? [listening] Press the BUTTON."],
      ["{colour}, press Ready. I've got a bus.", 'one', "[impatient] press Ready. [flat] I've got a BUS."],
      ["{colour}, there's one button. One.", 'one', "[slowly, patient] there's one BUTTON. [flat] ONE."],
    ],
    '2': [
      ["{colour}, press it! Press it, press it, press it!", 'one', "[drunk] PRESS it! [slurring] Pressitpressitpressit."],
      ["{colour}, you've not pressed yours. I can see you.", 'one', "[drunk] you've not pressed yours. [narrowing his eyes] I can SEE you."],
      ["{colour}, what are you doing? Is it your mum?", 'one', "[drunk] what are you doing? [interested] Is it your mum?"],
      ["{colour}, press Ready, or I'm coming round there. No, I'm not.", 'one', "[drunk] press Ready, or I'm coming round there. [thinking about it] No, I'm not."],
    ],
    '3': [
      ["{colour}, are you waiting for me? I'm waiting for you.", 'one', "[very drunk, slurring heavily, words running together] are you waitin' fer me? [surprised] I'M waitin' fer YOU."],
      ["{colour}, press the... thing. With your thing.", 'one', "[very drunk, slurring heavily, words running together] presh the... presh the... [searching] thing. With your thing."],
      ["{colour}, go on. You can do it. They can't do it.", 'one', "[very drunk, slurring heavily, words running together] go on. [encouragingly] You can DO it. [quietly] They can't do it."],
      ["{colour}, press it for me, would you? It's too loud.", 'one', "[very drunk, slurring heavily, words running together] presh it fer me, would you? [wincing] S'too LOUD."],
    ],
  },
  allready: {
    '1': [
      ["That's everybody. Go.", 'all', "[brisk] That's everybody. GO."],
      ["Right. All ready. Don't embarrass me.", 'all', "[briskly, clapping his hands] Right. All ready. [low, warning] Don't embarrass me."],
      ["You've all pressed it. So it can be done.", 'all', "[surprised] You've all PRESSED it. [dry] So it CAN be done."],
      ["Right, then.", 'all', "[sighs heavily] Right, then."],
    ],
    '2': [
      ["Here we go! Where do we go?", 'all', "[drunk] [cheerfully] Here we GO! [puzzled] Where do we go?"],
      ["Everybody's ready! I'm not. Right. Go.", 'all', "[drunk] [slurring] Everybody's ready! [swallowing] I'm not. [bravely] Right. Go."],
      ["Hold on to something! I am.", 'all', "[drunk] [shouting] Hold on to something! [quietly] I am."],
      ["All of you? Without being told?", 'all', "[drunk] [slurring] All of you? [impressed] Without being told?"],
    ],
    '3': [
      ["Go! Was that right?", 'all', "[very drunk, slurring heavily, words running together] [shouting] GO! [quietly] Wash that right?"],
      ["Ready, steady... the other one.", 'all', "[very drunk, slurring heavily, words running together] Ready, shteady... [losing it] the other one."],
      ["Off you go. Wake me up after.", 'all', "[very drunk, slurring heavily, words running together] [mumbling] Off you go. [yawning] Wake me up after."],
      ["Are we going? We're going!", 'all', "[very drunk, slurring heavily, words running together] [excited] Are we goin'? [hiccups] We're GOIN'!"],
    ],
  },
  spin: {
    '1': [
      ["{colour}, you're last. You get the wheel. It's that or nothing.", 'one', "[flat] you're last. You get the wheel. [shrugging] It's that or nothing."],
      ["{colour}, spin it. And let go of it.", 'one', "[bored] spin it. [quickly, worried] And let GO of it."],
      ["{colour}, wheel. It's on your phone. Swipe it.", 'one', "[flat] wheel. [patiently] It's on your PHONE. SWIPE it."],
    ],
    '2': [
      ["{colour}, spin it! Wheee. I felt that.", 'one', "[drunk] SPIN it! [following it] Wheee. [stopping] I felt that."],
      ["{colour}, give it a good one. Gary's glued it.", 'one', "[drunk] give it a good one. [slurring] Gary's glued it."],
      ["{colour}, you're last, you poor sod. Have a spin.", 'one', "[drunk] you're last, you poor sod. [kindly] Have a spin."],
    ],
    '3': [
      ["{colour}, spin that. I'll hold this.", 'one', "[very drunk, slurring heavily, words running together] shpin that. [holding on to the desk] I'll hold thish."],
      ["{colour}, your go on the... round thing.", 'one', "[very drunk, slurring heavily, words running together] your go on the... on the... [searching] round thing."],
      ["{colour}, spin it slowly. Slower than that.", 'one', "[very drunk, slurring heavily, words running together] shpin it SHLOWLY. [queasy] Shlower than that."],
    ],
  },
  wheel_held: {
    '1': [
      ["It's stopped. There you go.", 'all', "[bored] It's stopped. [unenthusiastic] There you go."],
    ],
    '2': [
      ["It's stopped! I haven't.", 'all', "[drunk] [slurring] It's stopped! [looking at the floor] I haven't."],
    ],
    '3': [
      ["Don't touch it. It's asleep.", 'all', "[very drunk, slurring heavily, words running together] [whispers] Don't touch it. S'ashleep."],
    ],
  },
  wheel_nudge: {
    '1': [
      ["{colour}, you moved it by one. I saw that.", 'one', "[slowly] you moved it by ONE. [coldly] I SAW that."],
    ],
    '2': [
      ["{colour}, did you just... you cheeky sod.", 'one', "[drunk] did you just... [admiringly] you cheeky sod."],
    ],
    '3': [
      ["{colour}, leave it alone.", 'one', "[very drunk, slurring heavily, words running together] leave it ALONE."],
    ],
  },
  tojungle: {
    '1': [
      ["Right, the jungle. Off you go. I'm not coming.", 'all', "[brisk] Right, the jungle. Off you go. [firmly] I'm not coming."],
      ["You're monkeys for a bit. That's what it says here.", 'all', "[reading slowly, puzzled] You're MONKEYS for a bit. [flat] That's what it says here."],
      ["Jungle next. Try not to break anything.", 'all', "[weary] Jungle next. Try not to BREAK anything."],
    ],
    '2': [
      ["Monkeys! This is the good bit. You all leave.", 'all', "[drunk] [cheerfully] MONKEYS! [rubbing his hands] This is the good bit. You all leave."],
      ["It's through the leaves and turn left. Left?", 'all', "[drunk] [slurring] It's through the leaves and turn left. [unsure] Left?"],
      ["Don't feed them! Oh. It's you.", 'all', "[drunk] [shouting after them] Don't feed them! [realising] Oh. It's you."],
    ],
    '3': [
      ["You're going? Already?", 'all', "[very drunk, slurring heavily, words running together] [hurt] Yer goin'? ALREADY?"],
      ["Off you go. Ring me when you get there.", 'all', "[very drunk, slurring heavily, words running together] Off you go. [waving] Ring me... [hiccups] ring me when you get there."],
      ["It's the trees one. Go to the trees.", 'all', "[very drunk, slurring heavily, words running together] [mumbling] S'the treesh one. Go t' the treesh."],
      ["The monkeys are back. Nobody move.", 'all', "[very drunk, slurring heavily, words running together] [whispers] The monkeys are back. [louder] Nobody MOVE."],
    ],
  },
  tostudio: {
    '1': [
      ["Questions. Phones out.", 'all', "[curt] Questions. Phones OUT."],
      ["Back to the quiz. There's still a quiz.", 'all', "[flat] Back to the quiz. [sighing] There's STILL a quiz."],
      ["Next round. Think first this time.", 'all', "[brisk] Next round. [pointedly] THINK first this time."],
    ],
    '2': [
      ["Quiz! You like a quiz.", 'all', "[drunk] [pointing at them, slurring] Quiz! You like a QUIZ."],
      ["More questions! I've not read them. We'll find out together.", 'all', "[drunk] [cheerfully] More questions! I've not read them. We'll find out together."],
      ["Right, concentrate. Me, I mean.", 'all', "[drunk] [slurring] Right, concentrate. [long breath] Me, I mean."],
    ],
    '3': [
      ["It's questions now. I've lost the answers.", 'all', "[very drunk, slurring heavily, words running together] [confidentially] S'queshtions now. I've losht the ANSWERS."],
      ["The next round is... is that an M?", 'all', "[very drunk, slurring heavily, words running together] The nexsht round ish... [reading] ish that an M?"],
      ["Next! What is next?", 'all', "[very drunk, slurring heavily, words running together] [shouting] NEXSHT! [quietly] What ISH nexsht?"],
      ["Another round? Oh, go on, then.", 'all', "[very drunk, slurring heavily, words running together] Another round? [brightening] Oh, go ON, then."],
    ],
  },
  fromjungle: {
    '1': [
      ["You're back. Did you touch anything?", 'all', "[flat] You're back. [suspicious] Did you TOUCH anything?"],
      ["That's enough of that. Sit down.", 'all', "[stern] That's enough of that. Sit DOWN."],
      ["Welcome back. One of you won, I'm told.", 'all', "[flat] Welcome back. [no interest at all] One of you won, I'm told."],
    ],
    '2': [
      ["Jesus! Hello. Welcome back.", 'all', "[drunk] [startled] JESUS! [recovering] Hello. Welcome back."],
      ["How was it? Good.", 'all', "[drunk] [cheerfully] How was it? [not waiting] Good."],
      ["There's leaves everywhere. Gary! Leaves!", 'all', "[drunk] [slurring] There's leaves EVERYWHERE. [shouting] Gary! LEAVES!"],
    ],
    '3': [
      ["Look who it is! Who is it?", 'all', "[very drunk, slurring heavily, words running together] [overjoyed] Look who it ISH! [quietly] Who izzit?"],
      ["You were gone for ages. Were you?", 'all', "[very drunk, slurring heavily, words running together] You were gone fer AGES. [unsure] Were you?"],
      ["I've not touched anything.", 'all', "[very drunk, slurring heavily, words running together] [guilty] I've not... [hiccups] I've not touched anythin'."],
    ],
  },
  grill: {
    '1': [
      ["{colour}, what do you do? Right. Right.", 'one', "[polite] what do you DO? [not listening] Right. [moving on] Right."],
      ["{colour}, you've not said much. It's been lovely.", 'one', "[flat] you've not said much. [sincerely] It's been LOVELY."],
    ],
    '2': [
      ["{colour}, have we met? We've met.", 'one', "[drunk] have we met? [insisting] We've MET."],
      ["{colour}, do you like it here? I don't.", 'one', "[drunk] do you like it here? [sincerely] I don't."],
    ],
    '3': [
      ["{colour}, who brought you?", 'one', "[very drunk, slurring heavily, words running together] who brought YOU?"],
      ["{colour}, say something. That's enough.", 'one', "[very drunk, slurring heavily, words running together] shay shomethin'. [listening] Thass enough."],
    ],
  },
  grill_lead: {
    '1': [
      ["{colour}, you're winning, and nobody's said well done. I've noticed that.", 'one', "[flat] you're winning, and nobody's said well done. [quietly, meaning it] I've NOTICED that."],
      ["{colour}, are you like this at home?", 'one', "[curious, appalled] are you like this at HOME?"],
    ],
    '2': [
      ["{colour}, you know a lot. What do you want?", 'one', "[drunk] you know a lot. [suspicious, slurring] What do you WANT?"],
      ["{colour}, you're clever. Can you do a tax return?", 'one', "[drunk] you're clever. [leaning in] Can you do a tax return?"],
    ],
    '3': [
      ["{colour}, you're the clever one. What day is it?", 'one', "[very drunk, slurring heavily, words running together] yer the clever one. [urgently] Wha' day izzit?"],
      ["{colour}, you're winning, so you're in charge. Sandra! They're in charge!", 'one', "[very drunk, slurring heavily, words running together] yer winnin', so yer in charge. [shouting, relieved] Shandra! They're in CHARGE!"],
    ],
  },
  grill_last: {
    '1': [
      ["{colour}, is it the questions? Is it the phone? Or is it you?", 'one', "[gently, like a doctor] is it the questions? Is it the PHONE? [flat] Or is it YOU?"],
      ["{colour}, have you ever won anything? No. Sorry.", 'one', "[interested] have you ever WON anything? [looking at them, flat] No. Sorry."],
    ],
    '2': [
      ["{colour}, are you letting them win? Say yes.", 'one', "[drunk] are you letting them win? [kindly, slurring] Say yes."],
      ["{colour}, what are you good at? Take your time.", 'one', "[drunk] what are you good at? [waiting] Take your time."],
    ],
    '3': [
      ["{colour}, give me your phone. Give it here. No. Too far.", 'one', "[very drunk, slurring heavily, words running together] gimme your phone. [reaching] Give it here. [giving up] No. Too far."],
      ["{colour}, come and work here. You'd fit right in.", 'one', "[very drunk, slurring heavily, words running together] come an' work here. [sincerely] You'd fit right in."],
    ],
  },
  noanswer: {
    '1': [
      ["{colour}, nothing. Not even a wrong one.", 'one', "[flat] nothing. [impressed] Not even a WRONG one."],
      ["{colour}, you didn't press anything. That's always wrong.", 'one', "[puzzled] you didn't press ANYTHING. [explaining] That's ALWAYS wrong."],
      ["{colour}, was that too fast for you?", 'one', "[mock concern] was that too FAST for you?"],
    ],
    '2': [
      ["{colour}, did you fall asleep? Lucky.", 'one', "[drunk] did you fall ASLEEP? [jealous] Lucky."],
      ["{colour}, there's four of them! Just hit one!", 'one', "[drunk] there's four of them! [slurring] Just HIT one!"],
      ["{colour}, hello? Hello?", 'one', "[drunk] hello? [knocking on the desk] HELLO?"],
    ],
    '3': [
      ["{colour}, nothing? Good. Don't let them tell you what to do.", 'one', "[very drunk, slurring heavily, words running together] nuthin'? [respectfully] Good. Don't let them tell you wha' t' do."],
      ["{colour}, are you... is that one switched on?", 'one', "[very drunk, slurring heavily, words running together] are you... are you... [peering] ish that one shwitched on?"],
    ],
  },
  early: {
    '1': [
      ["{colour}, quick, and wrong. Read it next time.", 'one', "[brisk] quick, and WRONG. [flat] Read it next time."],
    ],
    '2': [
      ["{colour}, you pressed that before I'd finished! I'd not started.", 'one', "[drunk] you pressed that before I'd FINISHED! [realising] I'd not started."],
    ],
    '3': [
      ["{colour}, that was fast. Do it again, slower.", 'one', "[very drunk, slurring heavily, words running together] that wash fasht. [dizzy] Do it again, shlower."],
    ],
  },
  late: {
    '1': [
      ["{colour}, all that time. All that time, for that.", 'one', "[slowly] all that time. [slower, amazed] All that TIME, for THAT."],
    ],
    '2': [
      ["{colour}, what were you waiting for? Me?", 'one', "[drunk] what were you waiting for? [sincerely] Me?"],
    ],
    '3': [
      ["{colour}, we've moved on. Sandra, have we moved on?", 'one', "[very drunk, slurring heavily, words running together] we've moved on. [shouting] Shandra, have we moved on?"],
    ],
  },
  herd: {
    '1': [
      ["You all said the same, and you were all wrong. That takes organising.", 'all', "[flat] You all said the same, and you were all WRONG. [almost admiring] That takes ORGANISING."],
    ],
    '2': [
      ["All of you! The same one! You absolute twats.", 'all', "[drunk] [laughing] ALL of you! The SAME one! [wheezing] You absolute TWATS."],
    ],
    '3': [
      ["You all said it, so it's right. It's not right?", 'all', "[very drunk, slurring heavily, words running together] You ALL said it, so s'right. [listening] S'not right?"],
      ["Everybody wrong. Same wrong. Like a family.", 'all', "[very drunk, slurring heavily, words running together] Ev'rybody wrong. Shame wrong. [touched] Like a FAMILY."],
    ],
  },
  lone: {
    '1': [
      ["{colour}, only you got that. Nobody likes it.", 'one', "[flat] only YOU got that. [dry] Nobody likes it."],
    ],
    '2': [
      ["{colour}, just you! Look at that. That's an adult.", 'one', "[drunk] just YOU! [to the rest] Look at that. That's an ADULT."],
    ],
    '3': [
      ["{colour}, you knew that? Who are you?", 'one', "[very drunk, slurring heavily, words running together] you KNEW that? [suspicious] Who ARE you?"],
    ],
  },
  silly: {
    '1': [
      ["{colour}, I'm not reading that out. I've read it. It's staying with me.", 'one', "[reading, going quiet] I'm not reading that out. [darkly] I'VE read it. It's staying with me."],
    ],
    '2': [
      ["{colour}, did you mean to type that?", 'one', "[drunk] did you MEAN to type that?"],
      ["{colour}, that's not a word. Is that a word?", 'one', "[drunk] that's not a word. [unsure] Is that a word?"],
    ],
    '3': [
      ["{colour}, that's the best answer all night! Is it right? Oh.", 'one', "[very drunk, slurring heavily, words running together] thass the BESHT answer all night! [listening] Izzit right? [disappointed] Oh."],
    ],
  },
  byfriend: {
    '1': [
      ["{colour}, that was your friend. Remember that.", 'one', "[flat] that was your FRIEND. [darkly] Remember that."],
      ["{colour}, they did that to you. I'd have a word.", 'one', "[scandalised] THEY did that to you. [low] I'd have a WORD."],
    ],
    '2': [
      ["{colour}, they pushed you! On purpose! I saw it!", 'one', "[drunk] they PUSHED you! [delighted] On PURPOSE! I SAW it!"],
      ["{colour}, don't stand for that. Get them.", 'one', "[drunk] don't stand for that. [loud whisper] GET them."],
    ],
    '3': [
      ["{colour}, who did that? Was it you? Was it you?", 'one', "[very drunk, slurring heavily, words running together] who did that? [pointing round the room] Wash it you? Wash it YOU?"],
      ["{colour}, they got you from behind, the bastards.", 'one', "[very drunk, slurring heavily, words running together] they got you from behind, the BASHTARDS."],
    ],
  },
  selfout: {
    '1': [
      ["{colour}, nobody did that. Only you.", 'one', "[baffled] nobody DID that. [flat] Only YOU."],
      ["{colour}, that was all your own work.", 'one', "[mock admiration] that was all your OWN work."],
    ],
    '2': [
      ["{colour}, you fell off! There was nobody there!", 'one', "[drunk] you fell OFF! [laughing] There was nobody THERE!"],
      ["{colour}, you walked off the edge. Where were you going?", 'one', "[drunk] you walked off the edge. [puzzled] Where were you GOING?"],
    ],
    '3': [
      ["{colour}, I do that. I do that all the time.", 'one', "[very drunk, slurring heavily, words running together] I do that. [sincerely] I do that all the time."],
    ],
  },
  drink: {
    '1': [
      ["It's been a long day. It's not been that long.", 'self', "[weary] It's been a LONG day. [checking his watch, disappointed] It's not been that long."],
      ["Just the one. That's not one. That's one.", 'self', "[muttering] Just the one. [looking at it] That's not one. [pouring, satisfied] THAT'S one."],
      ["Somebody left this here. Finders keepers.", 'self', "[innocent] Somebody left this HERE. [drinks, smacks his lips] Finders keepers."],
      ["It's for my throat.", 'self', "[muttering, defensive] It's for my THROAT."],
    ],
    '2': [
      ["Cheers! Nobody? Cheers.", 'self', "[drunk] [shouting] CHEERS! [looking round] Nobody? Cheers."],
      ["That one was small. That one was very small.", 'self', "[drunk] [slurring] That one was small. [pouring] That one was VERY small."],
      ["Don't tell Sandra. Sandra, it's fine!", 'self', "[drunk] [loud whisper] Don't tell Sandra. [shouting] Sandra, it's FINE!"],
      ["Who's been drinking this? Oh.", 'self', "[drunk] [slurring] Who's been drinking this? [realising] Oh."],
      ["I'm counting them, Sandra. That's... I'm counting them.", 'self', "[drunk] [slurring] I'm counting them, Sandra. [checking] That's... I'm counting them."],
    ],
    '3': [
      ["I'm stopping after this one. After the next one.", 'self', "[very drunk, slurring heavily, words running together] I'm shtoppin' after thish one. [thinking] After the... after the NEXSHT one."],
      ["It's empty. It was full when I met it.", 'self', "[very drunk, slurring heavily, words running together] [hurt] S'empty. [sadly] It wash full when I met it."],
      ["I can't feel my... what are they called?", 'self', "[very drunk, slurring heavily, words running together] I can't feel my... my... [searching] what are they called?"],
      ["Is this mine? Yes.", 'self', "[very drunk, slurring heavily, words running together] Ish thish mine? [drinks, gulping] Yesh."],
      ["There's a straw in this. Look at that. A straw.", 'self', "[very drunk, slurring heavily, words running together] [mumbling] There's a shtraw in thish. [admiring] Look at that. A SHTRAW."],
    ],
  },
  aside: {
    '1': [
      ["I turned down a cruise for this.", 'self', "[muttering, bitter] I turned down a CRUISE for this."],
      ["I had to iron this shirt on the desk.", 'self', "[flat, dignified] I had to iron this shirt on the DESK."],
      ["Forty minutes. I can do forty minutes.", 'self', "[muttering, bracing himself] FORTY minutes. I can do forty minutes."],
      ["I've got a degree, you know. Nobody's ever asked.", 'self', "[proudly] I've got a DEGREE, you know. [muttering] Nobody's ever asked."],
      ["Six weeks, my agent said. That was eleven years ago.", 'self', "[muttering] SIX WEEKS, my agent said. [flat] That was eleven YEARS ago."],
    ],
    '2': [
      ["I've not opened my post since August.", 'self', "[drunk] [confidentially, slurring] I've not opened my post since August."],
      ["I'm doing very well, actually. I've got a kettle.", 'self', "[drunk] [cheerfully] I'm doing very well, actually. I've got a KETTLE."],
      ["Keith made me a sandwich for today. It was a really good sandwich.", 'self', "[drunk] [slurring] Keith made me a sandwich for today. [irritated] It was a really GOOD sandwich."],
      ["She got the house. I got the parking ticket.", 'self', "[drunk] [slurring] She got the house. [brightly] I got the parking ticket."],
      ["The neighbours love me. They've stopped knocking.", 'self', "[drunk] [slurring] The neighbours love me. [thinking] They've stopped knocking."],
    ],
    '3': [
      ["I slept in the car last night. It wasn't my car.", 'self', "[very drunk, slurring heavily, words running together] I shlept in the car lasht night. [thinking] It washn't MY car."],
      ["I love this song. There isn't one.", 'self', "[very drunk, slurring heavily, words running together] [blissful] I love thish shong. [listening] There ISN'T one."],
      ["I'm going to ring her. That's a remote control.", 'self', "[very drunk, slurring heavily, words running together] I'm gonna RING her. [squinting] Thass... thass a remote control."],
      ["Nobody tells you when it's going badly. Oh. They do. They're holding it up.", 'self', "[very drunk, slurring heavily, words running together] Nobody tells you when s'goin' badly. [looking up] Oh. They do. They're holdin' it up."],
      ["These aren't my shoes.", 'self', "[very drunk, slurring heavily, words running together] [mumbling] These aren't my shoesh."],
    ],
  },
  huh: {
    '1': [
      ["What was that?", 'self', "[alarmed] What was THAT?"],
      ["That's not supposed to happen.", 'self', "[muttering, worried] That's not supposed to HAPPEN."],
    ],
    '2': [
      ["Did you see that? Did I?", 'self', "[drunk] [slurring] Did you see that? [unsure] Did I?"],
      ["Hang on. No.", 'self', "[drunk] [confused, slurring] Hang on. [giving up] No."],
    ],
    '3': [
      ["What? What?", 'self', "[very drunk, slurring heavily, words running together] What? [louder] WHAT?"],
      ["I'm not cleaning that up.", 'self', "[very drunk, slurring heavily, words running together] [mumbling] I'm not cleanin' that up."],
    ],
  },
  join: {
    '1': [
      ["{colour}, hello. Sit anywhere.", 'one', "[bored] hello. [flat] Sit anywhere."],
      ["{colour}, you made it. Oh, good.", 'one', "[flat] you MADE it. [no enthusiasm at all] Oh, good."],
      ["{colour}, is that another one? How many are coming?", 'one', "[weary] is that ANOTHER one? [worried] How many are COMING?"],
      ["{colour}, come in, shut the door.", 'one', "[brisk] come in, shut the DOOR."],
      ["{colour}, hello. You're not allergic to anything, are you?", 'one', "[polite] hello. [concerned] You're not allergic to anything, are you?"],
    ],
  },
  intro_warmup: {
    '1': [
      ["Right. Easy ones first. Press the right one, and be quick. They're not that easy.", 'all', "[brisk] Right. EASY ones first. Press the right one, and be quick. [confiding] They're not THAT easy."],
    ],
  },
  intro_subject: {
    '1': [
      ["Four questions, one subject. Quick ones score more. I didn't pick it.", 'all', "[brisk] FOUR questions, ONE subject. Quick ones score more. [defensive] I didn't pick it."],
    ],
    '23': [
      ["Four questions, all about... that. You can read. Be quick.", 'all', "[drunk] [slurring] Four questions, all about... [squinting] that. You can read. Be quick."],
    ],
  },
  intro_dibs: {
    '1': [
      ["First on the buzzer gets to answer. Get it wrong, and you lose points. So know it first.", 'all', "[briskly] First on the BUZZER gets to answer. Get it WRONG, and you LOSE points. [dry] So know it first."],
    ],
    '23': [
      ["Hit the buzzer, then tell me. If it's wrong, you lose points. I'd risk it.", 'all', "[drunk] [slurring] Hit the buzzer, THEN tell me. If it's wrong, you lose points. [cheerfully] I'd risk it."],
    ],
  },
  intro_stampede: {
    '1': [
      ["Press the right one. If you're wrong, or you're slowest, you're out. Last one left wins.", 'all', "[flat] Press the RIGHT one. If you're WRONG, or you're SLOWEST, you're OUT. [ominous] Last one left wins."],
    ],
    '23': [
      ["Be right, and don't be slowest. The slow one gets... you'll see. Last one left wins.", 'all', "[drunk] [slurring] Be right, and don't be slowest. The slow one gets... [waving it away] you'll see. Last one left wins."],
    ],
  },
  intro_fingers: {
    '1': [
      ["When the right answer comes up, buzz. First one robs somebody of five hundred.", 'all', "[brisk] When the RIGHT answer comes up, BUZZ. [pleased] First one ROBS somebody of five hundred."],
    ],
    '23': [
      ["Wait for the right one, then buzz, and you can rob somebody. Lovely round.", 'all', "[drunk] [slurring] Wait for the right one, then BUZZ, and you can rob somebody. [warmly] Lovely round."],
    ],
  },
  intro_heights: {
    '1': [
      ["First one right stays where they are. Everybody else goes up. Hit the roof, and you're out.", 'all', "[explaining, weary] First one RIGHT stays where they are. Everybody ELSE goes up. [flat] Hit the ROOF, and you're out."],
    ],
    '23': [
      ["If you're not first, you go up. Hit the roof, you're out. I'm staying down here.", 'all', "[drunk] [slurring] If you're not first, you go up. Hit the roof, you're out. [looking up, queasy] I'm staying down here."],
    ],
  },
  intro_pies: {
    '1': [
      ["First one right gets to throw a pie at somebody. Hit twice, and you're out.", 'all', "[flat, disbelieving] First one RIGHT gets to throw a PIE at somebody. [matter of fact] Hit TWICE, and you're out."],
    ],
    '23': [
      ["Get it right first, and you can throw a pie! Hit twice, you're out! What sort of pie?", 'all', "[drunk] [delighted, slurring] Get it right first, and you can throw a PIE! Hit twice, you're out! [hungry] What sort of pie?"],
    ],
  },
  intro_pudding: {
    '1': [
      ["Get it wrong, and you get the pudding. It blows up. Don't have it when it blows up.", 'all', "[flat] Get it WRONG, and you get the PUDDING. [casually] It blows up. [firmly] Don't HAVE it when it blows up."],
    ],
    '23': [
      ["If you're wrong, you get the pudding, and the pudding goes bang. I don't know who thinks of these.", 'all', "[drunk] [slurring] If you're wrong, you get the pudding, and the pudding goes BANG. [sincerely] I don't know who thinks of these."],
    ],
  },
  intro_inline: {
    '1': [
      ["Put the four of them in order, first to last. It says which order. Read it.", 'all', "[briskly] Put the four of them in ORDER, first to last. [flat] It SAYS which order. [impatient] READ it."],
    ],
    '23': [
      ["Put them in order. First one first, last one... last.", 'all', "[drunk] [slurring] Put them in order. First one first, last one... [waiting] last."],
    ],
  },
  intro_nearenough: {
    '1': [
      ["The answer's a number. Stop the pointer on it. Closest gets the most.", 'all', "[explaining] The answer's a NUMBER. Stop the pointer on it. [flat] CLOSEST gets the most."],
    ],
    '23': [
      ["It's a number. Stop it when it's near. It's going... it's going... somebody stop it.", 'all', "[drunk] [slurring] It's a number. Stop it when it's near. [watching it] It's going... it's going... [queasy] somebody STOP it."],
    ],
  },
  intro_brass: {
    '1': [
      ["Bet your points on the question. Right, you win it. Wrong, you don't. I wouldn't.", 'all', "[brisk] BET your points on the question. RIGHT, you win it. WRONG, you don't. [quietly, dry] I wouldn't."],
    ],
    '23': [
      ["Put your points on it. If you're right, you get more. Put it all on. Go on.", 'all', "[drunk] [slurring] Put your points on it. If you're right, you get more. [confidentially] Put it ALL on. Go on."],
    ],
  },
  intro_tune: {
    '1': [
      ["If you know the tune, buzz. The sooner you buzz, the more you get. Wrong, and you lose some.", 'all', "[brisk] If you know the TUNE, buzz. The SOONER you buzz, the MORE you get. [flat] WRONG, and you lose some."],
    ],
    '23': [
      ["Name the tune. Buzz as soon as you know it. I'll be singing along, and I'll be wrong.", 'all', "[drunk] [slurring] Name the tune. Buzz as soon as you know it. [warning] I'll be singing along, and I'll be wrong."],
    ],
  },
  intro_topfive: {
    '1': [
      ["Guess the top five answers. You take turns. Get it wrong twice, and you're out.", 'all', "[briskly] Guess the top FIVE answers. You take TURNS. [flat] Get it wrong TWICE, and you're out."],
    ],
    '23': [
      ["There's five answers up there. Say one of them. Wrong twice, and you're... bye.", 'all', "[drunk] [slurring] There's five answers up there. Say one of them. Wrong twice, and you're... [waving] bye."],
    ],
  },
  intro_obscure: {
    '1': [
      ["Give me a right answer the others won't think of. The rarer, the better.", 'all', "[explaining] Give me a RIGHT answer the others WON'T think of. [flat] The RARER, the better."],
    ],
    '23': [
      ["It's got to be right, but nobody else can have said it. So don't tell me.", 'all', "[drunk] [slurring] It's got to be right, but nobody else can have said it. [loud whisper] So don't tell ME."],
    ],
  },
  intro_hunted: {
    '1': [
      ["One of you runs, the rest of you chase. A right answer's a step. Don't get caught.", 'all', "[briskly] ONE of you runs, the REST of you chase. A right answer's a STEP. [flat] Don't get caught."],
    ],
    '23': [
      ["One of you's the fox. The rest of you... aren't. Right answers, one step. Run.", 'all', "[drunk] [slurring] One of you's the fox. The rest of you... aren't. Right answers, one step. RUN."],
    ],
  },
  intro_bluff: {
    '1': [
      ["Write a lie. Then find the truth. If somebody falls for yours, you score.", 'all', "[confidential] Write a LIE. Then find the TRUTH. [pleased] If somebody FALLS for yours, you score."],
    ],
    '23': [
      ["Make something up, make it good, then pick the true one. Not your own, you idiot.", 'all', "[drunk] [slurring] Make something up, make it GOOD, then pick the true one. [sternly] Not your own, you idiot."],
    ],
  },
  intro_dare: {
    '1': [
      ["Say how many you can name. Whoever says the most has to do it.", 'all', "[briskly] Say how many you can NAME. [enjoying it] Whoever says the MOST has to DO it."],
    ],
    '23': [
      ["Say a number. Go on. The biggest number has to actually do it. They always forget that.", 'all', "[drunk] [slurring] Say a number. Go on. The biggest number has to actually DO it. [laughing] They always forget that."],
    ],
  },
  intro_finale: {
    '3': [
      ["It's the final! Right answers, you go up. Hit the bottom, you're out. Last one up wins the lot!", 'all', "[very drunk, slurring heavily, words running together] [shouting] S'the FINAL! Right answers, you go UP. [hiccups] Hit the bottom, yer OUT. Las' one up wins the LOT!"],
      ["Be right, and you go up. Don't be, and you... oh. Last one up wins the show.", 'all', "[very drunk, slurring heavily, words running together] Be RIGHT, an' you go up. Don't be, an' you... [following it down] oh. Las' one up wins the show."],
    ],
  },
  intro_paint: {
    '1': [
      ["Wherever you walk, it goes your colour. Least paint, and you're out.", 'all', "[flat] Wherever you WALK, it goes your COLOUR. [brisk] LEAST paint, and you're OUT."],
    ],
    '23': [
      ["You walk, it paints. Lots of paint, good. Little bit of paint, out.", 'all', "[drunk] [slurring] You walk, it paints. LOTS of paint, good. Little bit of paint, out."],
    ],
  },
  intro_shove: {
    '1': [
      ["Push each other off. Fall in three times, and you're out. That's all it is.", 'all', "[brisk] PUSH each other off. Fall in THREE times, and you're out. [shrugging] That's all it is."],
    ],
    '23': [
      ["Shove! Everybody shove! Three times in the water, and you're out!", 'all', "[drunk] [gleefully, slurring] SHOVE! Everybody SHOVE! Three times in the water, and you're out!"],
    ],
  },
  intro_hornets: {
    '1': [
      ["That's a hornets' nest. Touch somebody, and it's theirs. Don't have it when it bursts.", 'all', "[alarmed] That's a HORNETS' nest. [quickly] TOUCH somebody, and it's THEIRS. [flat] Don't have it when it BURSTS."],
    ],
    '23': [
      ["One of you's got hornets. Give them to somebody. Quick! Before it goes!", 'all', "[drunk] [slurring] One of you's got hornets. Give them to somebody. [urgently] QUICK! Before it goes!"],
    ],
  },
  intro_heist: {
    '1': [
      ["Carry bananas to your nest. Knock people over and take theirs. Fullest nest wins.", 'all', "[brisk] Carry BANANAS to your nest. Knock people OVER and take theirs. [flat] FULLEST nest wins."],
    ],
    '23': [
      ["Get bananas. Take them home. Not your bananas. Theirs. Fullest nest wins.", 'all', "[drunk] [slurring] Get bananas. Take them home. Not YOUR bananas. THEIRS. Fullest nest wins."],
    ],
  },
  intro_creep: {
    '1': [
      ["Get the fruit. When the cat's awake, stand still. No fruit, you're out.", 'all', "[whispers] Get the FRUIT. When the CAT'S awake, stand STILL. [flat, normal voice] No fruit, you're out."],
    ],
    '23': [
      ["There's a cat. A big cat. Get the fruit, and when it wakes up, stand still. Still!", 'all', "[drunk] [loud whisper] There's a cat. A BIG cat. Get the fruit, and when it wakes up, stand still. [shouting] STILL!"],
    ],
  },
  intro_vines: {
    '1': [
      ["One of you runs on the log. The rest of you drop fruit on them. Hit them, and it's your go.", 'all', "[briskly] ONE of you runs on the log. The REST of you drop FRUIT on them. [pleased] HIT them, and it's YOUR go."],
    ],
    '23': [
      ["Drop fruit on that one's head. Hit them, and you get the log. That's a real job.", 'all', "[drunk] [slurring] Drop fruit on that one's HEAD. Hit them, and you get the log. [impressed] That's a real job."],
    ],
  },
  intro_chase: {
    '1': [
      ["There's a boulder behind you. Buzz to jump the logs. Trip three times, and you're out.", 'all', "[casually] There's a BOULDER behind you. [brisk] Buzz to JUMP the logs. Trip THREE times, and you're out."],
    ],
    '23': [
      ["There's a massive rock! Run! Buzz to jump! I'm alright, I'm not in it. Run!", 'all', "[drunk] [alarmed, slurring] There's a MASSIVE rock! RUN! Buzz to jump! [calmer] I'm alright, I'm not in it. RUN!"],
    ],
  },
  h5_top: {
    '1': [
      ["{colour}, that's the top one. Congratulations, you're like everybody else.", 'one', "[flat] that's the TOP one. [dry] Congratulations, you're like everybody else."],
    ],
    '2': [
      ["{colour}, top answer! I was going to say that.", 'one', "[drunk] TOP answer! [proudly] I was going to say that."],
    ],
    '3': [
      ["{colour}, that's the big one! It went... ding.", 'one', "[very drunk, slurring heavily, words running together] thass the BIG one! It went... it went... [happily] ding."],
    ],
  },
  h5_miss: {
    '1': [
      ["{colour}, it's not up there. Nobody's ever said that.", 'one', "[slowly] it's not up there. [baffled] NOBODY'S ever said that."],
      ["{colour}, no. Where did you get that from?", 'one', "[flat] no. [genuinely curious] Where did you GET that from?"],
    ],
    '2': [
      ["{colour}, it's not on the board! I've looked.", 'one', "[drunk] it's not on the board! [checking behind him] I've LOOKED."],
    ],
    '3': [
      ["{colour}, no. It's not there. It's not ANYwhere.", 'one', "[very drunk, slurring heavily, words running together] no. S'not there. [hiccups] S'not ANYwhere."],
      ["{colour}, that should be up there. Put it up there, Gary! No?", 'one', "[very drunk, slurring heavily, words running together] that should be up there. [shouting] Put it UP there, Gary! [listening] No?"],
    ],
  },
  h5_out: {
    '1': [
      ["{colour}, that's two. Off you pop.", 'one', "[brisk] that's TWO. [cheerful, dismissive] Off you POP."],
    ],
    '2': [
      ["{colour}, that's two! I counted! You're out!", 'one', "[drunk] that's TWO! [slurring] I counted! You're out!"],
    ],
    '3': [
      ["{colour}, that's you. Two. Out.", 'one', "[very drunk, slurring heavily, words running together] thass you. [holding up three fingers] Two. OUT."],
    ],
  },
  boardclear: {
    '1': [
      ["That's all five. Well. There we are.", 'all', "[surprised] That's all FIVE. [grudgingly] Well. There we are."],
    ],
    '2': [
      ["That's the lot! You got the lot!", 'all', "[drunk] [amazed, slurring] That's the LOT! You got the LOT!"],
      ["All five! Who's got the answers? Is it Gary?", 'all', "[drunk] [slurring] All five! [suspicious] Who's got the answers? Is it Gary?"],
    ],
    '3': [
      ["There's none left. No. None.", 'all', "[very drunk, slurring heavily, words running together] There's none left. [looking behind the board] No. None."],
    ],
  },
  boardmissed: {
    '1': [
      ["These are the ones you didn't get. Have a good look.", 'all', "[flat] THESE are the ones you didn't get. [reproachful] Have a good LOOK."],
    ],
    '2': [
      ["Look! It was there! It was there the whole time!", 'all', "[drunk] [slurring] Look! It was THERE! It was there the whole TIME!"],
    ],
    '3': [
      ["Oh, that. I'd have never got that.", 'all', "[very drunk, slurring heavily, words running together] Oh, THAT. [nodding] I'd have never... never got that."],
    ],
  },
  deepgood: {
    '1': [
      ["{colour}, nobody else said that. Well done, I suppose.", 'one', "[flat] nobody ELSE said that. [grudging] Well done, I suppose."],
    ],
    '2': [
      ["{colour}, ooh. Ooh. Listen to you.", 'one', "[drunk] ooh. [impressed, slurring] OOH. Listen to you."],
    ],
    '3': [
      ["{colour}, I've never heard of it. It's beautiful.", 'one', "[very drunk, slurring heavily, words running together] I've never heard o' it. [sincerely] S'BEAUTIFUL."],
      ["{colour}, that's right? That's right? Fucking hell.", 'one', "[very drunk, slurring heavily, words running together] thass right? [amazed] THASS right? Fuckin' HELL."],
    ],
  },
  deepbad: {
    '1': [
      ["Right, but everybody says that one.", 'all', "[brisk] Right, [disappointed] but EVERYBODY says that one."],
    ],
    '2': [
      ["Yeah, alright. We all know that one.", 'all', "[drunk] [slurring] Yeah, alright. We ALL know that one."],
    ],
    '3': [
      ["Correct. Boring.", 'all', "[very drunk, slurring heavily, words running together] Correct. [yawning] Borin'."],
    ],
  },
  de_same: {
    '1': [
      ["You've said the same thing. That's nothing for either of you.", 'all', "[slowly] You've said the SAME thing. [pleased] That's NOTHING for either of you."],
    ],
    '2': [
      ["Two of you! The same! You've ruined it for each other!", 'all', "[drunk] [slurring] Two of you! The SAME! [delighted] You've RUINED it for each other!"],
    ],
    '3': [
      ["You said that. And you said that. So stop it.", 'all', "[very drunk, slurring heavily, words running together] You said that. An' YOU said that. [pointing] So SHTOP it."],
    ],
  },
  de_none: {
    '1': [
      ["Not one right answer. Not one.", 'all', "[flat] Not one right answer. [louder, amazed] Not ONE."],
    ],
    '2': [
      ["Nobody got any! There's hundreds of them!", 'all', "[drunk] [laughing] Nobody got ANY! [impressed] There's HUNDREDS of them!"],
    ],
    '3': [
      ["None of those are things.", 'all', "[very drunk, slurring heavily, words running together] None o' those are THINGS."],
      ["Nobody. We'll say no more about it.", 'all', "[very drunk, slurring heavily, words running together] Nobody. [whispering] We'll shay no more 'bout it."],
    ],
  },
  fox_volunteer: {
    '1': [
      ["{colour}, you want to do it? On purpose?", 'one', "[surprised] you WANT to do it? [appalled] On PURPOSE?"],
    ],
    '2': [
      ["{colour}, you volunteered! You mad bastard.", 'one', "[drunk] you VOLUNTEERED! [admiring, slurring] You mad bastard."],
    ],
    '3': [
      ["{colour}, you're the fox. Good luck. They're dead.", 'one', "[very drunk, slurring heavily, words running together] yer the FOXSH. [saluting] Good luck. [quietly] They're dead."],
    ],
  },
  fox_chosen: {
    '1': [
      ["{colour}, they've picked you. It wasn't a compliment.", 'one', "[flat] they've PICKED you. [dry] It wasn't a compliment."],
    ],
    '2': [
      ["{colour}, it's you! They all said you! They hate you!", 'one', "[drunk] it's YOU! They all said you! [cheerfully] They HATE you!"],
    ],
    '3': [
      ["{colour}, you're the fox. I didn't vote. I did vote.", 'one', "[very drunk, slurring heavily, words running together] yer the fox. I didn't vote. [thinking] I did vote."],
    ],
  },
  foxclose: {
    '1': [
      ["{colour}, they're right behind you. I'd get a move on.", 'one', "[casually] they're right BEHIND you. [helpful] I'd get a MOVE on."],
    ],
    '2': [
      ["{colour}, run! They're behind you! Run!", 'one', "[drunk] RUN! [shouting] They're BEHIND you! RUN!"],
    ],
    '3': [
      ["{colour}, don't look round. Oh, shit.", 'one', "[very drunk, slurring heavily, words running together] don't look round. [looking round] Oh, SHIT."],
      ["{colour}, they're going to get you! They're going to get you!", 'one', "[very drunk, slurring heavily, words running together] they're gonna GET you! [excited] They're gonna... they're gonna GET you!"],
    ],
  },
  fox_double: {
    '1': [
      ["It's double from here. Good and bad.", 'all', "[brisk] It's DOUBLE from here. [flat] Good AND bad."],
    ],
    '2': [
      ["Double points! And one for me.", 'all', "[drunk] [shouting] DOUBLE points! [quietly, holding up his glass] And one for me."],
    ],
    '3': [
      ["Double. That's two. Each. Two.", 'all', "[very drunk, slurring heavily, words running together] Double. [checking] Thass two. Each. [hiccups] Two."],
    ],
  },
  foxaway: {
    '1': [
      ["The fox got away. What were you lot doing?", 'all', "[flat] The FOX got away. [turning on the rest, irritated] What were you lot DOING?"],
    ],
    '2': [
      ["It got away! There's four of you!", 'all', "[drunk] [slurring] It got AWAY! [laughing] There's FOUR of you!"],
    ],
    '3': [
      ["Bye, fox! I liked that fox.", 'all', "[very drunk, slurring heavily, words running together] [waving] Bye, fox! [quietly] I LIKED that fox."],
    ],
  },
  foxcaught: {
    '1': [
      ["{colour}, caught. That wasn't very far.", 'one', "[flat] caught. [disappointed] That wasn't very FAR."],
    ],
    '2': [
      ["{colour}, they got you! Ooh. They really got you.", 'one', "[drunk] they GOT you! [wincing] Ooh. They really got you."],
    ],
    '3': [
      ["{colour}, you're caught. You were such a good fox.", 'one', "[very drunk, slurring heavily, words running together] yer CAUGHT. [sadly] You were such a good fox."],
      ["{colour}, dead. That's a dead fox.", 'one', "[very drunk, slurring heavily, words running together] dead. [flat] Thass a dead fox."],
    ],
  },
  bl_liar: {
    '1': [
      ["{colour}, they believed you. I'd be worried about that.", 'one', "[surprised] they BELIEVED you. [low] I'd be WORRIED about that."],
    ],
    '2': [
      ["{colour}, you lied! To your friends! And they bought it!", 'one', "[drunk] you LIED! [delighted] To your FRIENDS! And they BOUGHT it!"],
    ],
    '3': [
      ["{colour}, that was you? I believed that.", 'one', "[very drunk, slurring heavily, words running together] that wash YOU? [betrayed] I BELIEVED that."],
      ["{colour}, you're a liar. A lovely, lovely liar.", 'one', "[very drunk, slurring heavily, words running together] yer a LIAR. [warmly] A lovely... lovely liar."],
    ],
  },
  bl_fooled: {
    '1': [
      ["{colour}, that was made up. By somebody you trust.", 'one', "[flat] that was MADE UP. [slowly, enjoying it] By somebody you TRUST."],
    ],
    '2': [
      ["{colour}, no! That was a lie! Look at you!", 'one', "[drunk] no! That was a LIE! [laughing] Look at you!"],
    ],
    '3': [
      ["{colour}, it's not real. None of it's real.", 'one', "[very drunk, slurring heavily, words running together] s'not real. [gently] None o' s'real."],
    ],
  },
  bl_nobody: {
    '1': [
      ["Nobody found it. You all picked rubbish.", 'all', "[flat] Nobody FOUND it. [disgusted] You all picked RUBBISH."],
    ],
    '2': [
      ["The true one was there! Nobody wanted it!", 'all', "[drunk] [slurring] The true one was THERE! [pointing] Nobody WANTED it!"],
    ],
    '3': [
      ["Nobody. You'd believe anything, you lot.", 'all', "[very drunk, slurring heavily, words running together] Nobody. [impressed] You'd believe ANYTHIN', you lot."],
    ],
  },
  bl_all: {
    '1': [
      ["You all got it. So your lies were shit.", 'all', "[brisk] You all GOT it. [cheerful] So your lies were SHIT."],
      ["Everybody found it. Lie better.", 'all', "[flat] EVERYBODY found it. [stern advice] Lie BETTER."],
    ],
    '2': [
      ["All of you! I was enjoying the lies.", 'all', "[drunk] [slurring] ALL of you! [disappointed] I was enjoying the lies."],
    ],
    '3': [
      ["Everybody's right. Nobody's lying. Bollocks.", 'all', "[very drunk, slurring heavily, words running together] Ev'rybody's right. Nobody's lyin'. [suspicious] BOLLOCKS."],
    ],
  },
  bt_big: {
    '1': [
      ["{colour}, how many? No, you can't.", 'one', "[incredulous] how MANY? [flat] No, you can't."],
    ],
    '2': [
      ["{colour}, how many? Oh, this'll be good.", 'one', "[drunk] HOW many? [laughing] Oh, this'll be GOOD."],
    ],
    '3': [
      ["{colour}, that's a lot. I've not got that many.", 'one', "[very drunk, slurring heavily, words running together] thass a LOT. [counting on his fingers] I've not... I've not GOT that many."],
      ["{colour}, bollocks. Go on, then.", 'one', "[very drunk, slurring heavily, words running together] BOLLOCKS. [cheerfully] Go ON, then."],
    ],
  },
  bt_modest: {
    '1': [
      ["Is that all? I've seen more ambition in a bus queue.", 'all', "[unimpressed] Is that ALL? [dry] I've seen more ambition in a BUS queue."],
    ],
    '2': [
      ["That's tiny! That's a tiny, tiny number!", 'all', "[drunk] [slurring] That's TINY! That's a tiny, tiny NUMBER!"],
    ],
    '3': [
      ["That's not many. That's fine. I couldn't do any.", 'all', "[very drunk, slurring heavily, words running together] Thass not many. [kindly] Thass fine. I couldn't do any."],
    ],
  },
  bt_kept: {
    '1': [
      ["{colour}, you did it. Alright.", 'one', "[surprised] you DID it. [grudgingly] Alright."],
    ],
    '2': [
      ["{colour}, you did it! Shut up! They did it!", 'one', "[drunk] you DID it! [to the rest] Shut up! They DID it!"],
    ],
    '3': [
      ["{colour}, you did all of them! I lost count, but you did all of them!", 'one', "[very drunk, slurring heavily, words running together] you did all o' them! I losht count, but you did ALL o' them!"],
    ],
  },
  bt_short: {
    '1': [
      ["{colour}, you said more than that. We all heard you.", 'one', "[flat] you said more than that. [sternly] We all HEARD you."],
    ],
    '2': [
      ["{colour}, that's not what you said! That's not even near what you said!", 'one', "[drunk] that's not what you SAID! [delighted] That's not even NEAR what you said!"],
    ],
    '3': [
      ["{colour}, is that it? You promised.", 'one', "[very drunk, slurring heavily, words running together] ish that it? [disappointed] You PROMISHED."],
    ],
  },
  pt_out: {
    '1': [
      ["{colour}, that's the least. You barely moved.", 'one', "[flat] that's the LEAST. [baffled] You barely MOVED."],
    ],
    '2': [
      ["{colour}, you've got nothing! You've got a dot!", 'one', "[drunk] you've got NOTHING! [slurring] You've got a DOT!"],
    ],
    '3': [
      ["{colour}, where's yours? Is it that bit? Oh. Out.", 'one', "[very drunk, slurring heavily, words running together] where's yours? [looking] Izzit that bit? [hiccups] Oh. Out."],
    ],
  },
  pt_bombed: {
    '1': [
      ["Bang. That's everywhere, now.", 'all', "[flat] BANG. [weary, looking round] That's EVERYWHERE, now."],
    ],
    '2': [
      ["Splosh! Do it again!", 'all', "[drunk] [delighted] SPLOSH! [shouting] Do it AGAIN!"],
    ],
    '3': [
      ["Who threw that?", 'all', "[very drunk, slurring heavily, words running together] [ducking] WHO threw that?"],
    ],
  },
  pt_win: {
    '1': [
      ["{colour}, that's nearly all yours. You can wash it off, then.", 'one', "[flat] that's nearly all YOURS. [pleasantly] You can wash it OFF, then."],
    ],
    '2': [
      ["{colour}, look at all that! What are you doing Thursday? I've got a hallway.", 'one', "[drunk] look at all THAT! [slurring] What are you doing Thursday? I've got a hallway."],
    ],
    '3': [
      ["{colour}, you win. It's all that colour. Is it me?", 'one', "[very drunk, slurring heavily, words running together] you win. S'ALL that colour. [blinking] Izzit me?"],
    ],
  },
  sh_sink: {
    '1': [
      ["In they go.", 'all', "[calmly, watching] In they go."],
    ],
    '2': [
      ["In the water! Oh, that's cold!", 'all', "[drunk] [delighted] In the WATER! [laughing] Oh, that's cold!"],
    ],
    '3': [
      ["Can they swim? We'll find out.", 'all', "[very drunk, slurring heavily, words running together] Can they shwim? [shrugging] We'll find out."],
    ],
  },
  sh_crumble: {
    '1': [
      ["The floor's going. It does that.", 'all', "[calmly] The FLOOR'S going. [shrugging] It does that."],
    ],
    '2': [
      ["The floor's going! Move!", 'all', "[drunk] [shouting] The FLOOR'S going! MOVE!"],
    ],
    '3': [
      ["Is that the floor? Is that our floor?", 'all', "[very drunk, slurring heavily, words running together] [holding on] Ish that the floor? [alarmed] Ish that OUR floor?"],
      ["It's getting smaller. Or it's further away.", 'all', "[very drunk, slurring heavily, words running together] S'gettin' shmaller. [squinting] Or s'further away."],
    ],
  },
  sh_win: {
    '1': [
      ["{colour}, last one on. You pushed everybody you know into the water.", 'one', "[flat] LAST one on. [quietly impressed] You pushed EVERYBODY you know into the water."],
    ],
    '2': [
      ["{colour}, you pushed them all off! You're horrible!", 'one', "[drunk] you pushed them ALL off! [admiring] You're HORRIBLE!"],
    ],
    '3': [
      ["{colour}, you're the only one left. It's lonely, isn't it?", 'one', "[very drunk, slurring heavily, words running together] yer the only one left. [sadly] S'lonely, innit?"],
    ],
  },
  hn_start: {
    '1': [
      ["{colour}, that's yours. Get rid of it.", 'one', "[quickly] that's YOURS. [urgent] Get RID of it."],
    ],
    '2': [
      ["{colour}, you've got the hornets! Don't look at me!", 'one', "[drunk] you've got the HORNETS! [backing away] Don't look at ME!"],
    ],
    '3': [
      ["{colour}, what's that you've got? Oh, no. No, no. Put it down.", 'one', "[very drunk, slurring heavily, words running together] wass that you've got? [peering] Oh, no. No, no. Put it DOWN."],
    ],
  },
  hn_burst: {
    '1': [
      ["{colour}, you kept it too long. That's you.", 'one', "[flat] you kept it too LONG. [final] That's YOU."],
    ],
    '2': [
      ["{colour}, bang! Oh, that's in your ears.", 'one', "[drunk] BANG! [wincing] Oh, that's in your EARS."],
    ],
    '3': [
      ["{colour}, you're full of hornets. Sit over there.", 'one', "[very drunk, slurring heavily, words running together] yer full o' HORNETS. [hiccups] Shit over there."],
      ["{colour}, it went off! It really went off!", 'one', "[very drunk, slurring heavily, words running together] it went off! [impressed] It really went OFF!"],
    ],
  },
  hn_win: {
    '1': [
      ["{colour}, you gave it to everybody else. Nice.", 'one', "[slowly] you gave it to everybody ELSE. [dry] Nice."],
    ],
    '2': [
      ["{colour}, not one sting! How?", 'one', "[drunk] not ONE sting! [suspicious] How?"],
    ],
    '3': [
      ["{colour}, you win. Are they gone? Are they in here?", 'one', "[very drunk, slurring heavily, words running together] you win. [looking round] Are they gone? Are they... are they in here?"],
    ],
  },
  hs_gold: {
    '1': [
      ["There's a gold one. That's worth more. Fight.", 'all', "[interested] There's a GOLD one. That's worth more. [bored, like starting a race] Fight."],
    ],
    '2': [
      ["Gold! There's a gold one! Get it!", 'all', "[drunk] [shouting] GOLD! There's a GOLD one! GET it!"],
    ],
    '3': [
      ["That one's gone off. It's gold? Get it!", 'all', "[very drunk, slurring heavily, words running together] That one's gone off. [corrected] S'GOLD? GET it!"],
    ],
  },
  hs_steal: {
    '1': [
      ["{colour}, they've had your bananas. You were stood right there.", 'one', "[flat] they've HAD your bananas. [baffled] You were stood right THERE."],
    ],
    '2': [
      ["{colour}, they're robbing you! Hit them!", 'one', "[drunk] they're ROBBING you! [shouting] HIT them!"],
    ],
    '3': [
      ["{colour}, those were yours! They were yours!", 'one', "[very drunk, slurring heavily, words running together] those were YOURS! [upset] They were YOURS!"],
    ],
  },
  hs_tackle: {
    '1': [
      ["Ooh. That's allowed.", 'all', "[wincing] OOH. [flat] That's allowed."],
    ],
    '2': [
      ["Down! Get the bananas!", 'all', "[drunk] [delighted] DOWN! [shouting] Get the BANANAS!"],
    ],
    '3': [
      ["Down they go. It's nice down there.", 'all', "[very drunk, slurring heavily, words running together] Down they go. [comfortably] S'nice down there."],
    ],
  },
  hs_win: {
    '1': [
      ["{colour}, that's the most bananas. And most of them weren't yours.", 'one', "[flat] that's the MOST bananas. [dry] And most of them weren't YOURS."],
    ],
    '2': [
      ["{colour}, look at all them bananas! What are you going to do with them?", 'one', "[drunk] look at all them BANANAS! [slurring] What are you going to DO with them?"],
    ],
    '3': [
      ["{colour}, you've won. Give us one.", 'one', "[very drunk, slurring heavily, words running together] you've won. [hopefully] Give us one."],
    ],
  },
  hs_tie: {
    '1': [
      ["It's a draw. All that, for a draw.", 'all', "[flat] It's a DRAW. [disgusted] All THAT, for a DRAW."],
    ],
    '2': [
      ["Same bananas! The same bananas!", 'all', "[drunk] [slurring] Same bananas! [counting] The SAME bananas!"],
    ],
    '3': [
      ["I counted them twice. I didn't count them.", 'all', "[very drunk, slurring heavily, words running together] I counted them twice. [admitting it] I didn't... I didn't count them."],
      ["It's a draw. Everybody put the bananas back.", 'all', "[very drunk, slurring heavily, words running together] S'a draw. [firmly] Ev'rybody put the bananas BACK."],
    ],
  },
  cr_caught: {
    '1': [
      ["{colour}, you moved. It said don't move.", 'one', "[flat] you MOVED. [patiently] It said DON'T move."],
    ],
    '2': [
      ["{colour}, it saw you! Oh, it really saw you.", 'one', "[drunk] it SAW you! [wincing] Oh, it really saw you."],
    ],
    '3': [
      ["{colour}, you were so close! You weren't. You were nowhere near.", 'one', "[very drunk, slurring heavily, words running together] you were so CLOSHE! [thinking] You weren't. You were nowhere near."],
    ],
  },
  cr_pebble: {
    '1': [
      ["Somebody's woken it up. On purpose.", 'all', "[whispering, tense] Somebody's WOKEN it up. [flat, appalled] On PURPOSE."],
    ],
    '2': [
      ["Who did that? Who did that?", 'all', "[drunk] [loud whisper] Who did that? [louder] WHO DID THAT?"],
    ],
    '3': [
      ["Shhh! Shhhh!", 'all', "[very drunk, slurring heavily, words running together] [shouting] SHHH! [much louder] SHHHH!"],
      ["It's awake. Hello, puss.", 'all', "[very drunk, slurring heavily, words running together] [whispers] S'awake. [whispering, sweetly] Hello, pussh."],
    ],
  },
  cr_short: {
    '1': [
      ["There isn't enough for all of you. I'd run.", 'all', "[calmly] There isn't enough for ALL of you. [helpful] I'd RUN."],
    ],
    '2': [
      ["There's not enough! Somebody's going to cry!", 'all', "[drunk] [slurring] There's not enough! [excited] Somebody's going to CRY!"],
    ],
    '3': [
      ["That's all there is. It's always all there is.", 'all', "[very drunk, slurring heavily, words running together] Thass all there ish. [sadly] S'always all there ish."],
    ],
  },
  cr_win: {
    '1': [
      ["{colour}, you got out. You left your friends in there.", 'one', "[flat] you got OUT. [reproachful] You left your FRIENDS in there."],
    ],
    '2': [
      ["{colour}, you did it! You did it. Shh.", 'one', "[drunk] you DID it! [loud whisper] You did it. Shh."],
    ],
    '3': [
      ["{colour}, you win. The cat's furious.", 'one', "[very drunk, slurring heavily, words running together] you win. [hiccups] The cat's FURIOUSH."],
    ],
  },
  ch_trip: {
    '1': [
      ["{colour}, there was a log. You had a button for it.", 'one', "[patiently] there was a LOG. [slowly] You had a BUTTON for it."],
    ],
    '2': [
      ["{colour}, down you go! It was massive!", 'one', "[drunk] down you GO! [laughing] It was MASSIVE!"],
      ["{colour}, jump! Oh.", 'one', "[drunk] JUMP! [too late] Oh."],
    ],
    '3': [
      ["{colour}, get up. Get up. I can't talk.", 'one', "[very drunk, slurring heavily, words running together] get up. Get UP. [admitting it] I can't talk."],
    ],
  },
  ch_bees: {
    '1': [
      ["{colour}, don't jump at bees. It said that.", 'one', "[weary] don't jump at BEES. [flat] It SAID that."],
    ],
    '2': [
      ["{colour}, bees! Bees!", 'one', "[drunk] BEES! [waving his arms] BEES!"],
    ],
    '3': [
      ["{colour}, that's bees. That's where they live. You went up there.", 'one', "[very drunk, slurring heavily, words running together] thass BEESH. Thass where they live. [baffled] You went UP there."],
    ],
  },
  ch_out: {
    '1': [
      ["{colour}, flat. Next.", 'one', "[looking down, calmly] FLAT. [brisk] Next."],
    ],
    '2': [
      ["{colour}, it went right over you! Did you see it?", 'one', "[drunk] it went right OVER you! [delighted] Did you SEE it?"],
    ],
    '3': [
      ["{colour}, you're under that. Hello?", 'one', "[very drunk, slurring heavily, words running together] yer under that. [knocking on it] Hello?"],
    ],
  },
  ch_win: {
    '1': [
      ["{colour}, you're still alive. Good.", 'one', "[surprised] you're still ALIVE. [flat] Good."],
    ],
    '2': [
      ["{colour}, you outran it! I'm shattered.", 'one', "[drunk] you OUTRAN it! [out of breath] I'm shattered."],
    ],
    '3': [
      ["{colour}, you can stop now. Stop! They've not stopped.", 'one', "[very drunk, slurring heavily, words running together] you can shtop now. [shouting] SHTOP! [quietly] They've not shtopped."],
    ],
  },
  clap: {
    '1': [
      ["Clap. That'll do.", 'all', "[ordering] CLAP. [listening] That'll do."],
      ["Give them a clap. Not you, you don't clap yourself.", 'all', "[bored] Give them a clap. [sharply] Not YOU, you don't clap YOURSELF."],
    ],
    '2': [
      ["Give them a clap! I keep missing.", 'all', "[drunk] [shouting] Give them a CLAP! [clapping badly] I keep missing."],
      ["Big hand for whoever that was!", 'all', "[drunk] [cheerfully] Big hand for whoever that was!"],
    ],
    '3': [
      ["Clap. Quietly.", 'all', "[very drunk, slurring heavily, words running together] CLAP. [stopping them, wincing] Quietly."],
      ["Are they clapping? Is that for me?", 'all', "[very drunk, slurring heavily, words running together] Are they clappin'? [touched] Ish that... ish that fer ME?"],
    ],
  },
  gag_clock: {
    '1': [
      ["I can see the clock, Sandra. It's not moving.", 'self', "[irritated] I can SEE the clock, Sandra. [muttering, suspicious] It's not MOVING."],
      ["It's on time, Sandra. It's nearly on time.", 'self', "[defensive] It's on TIME, Sandra. [checking] It's NEARLY on time."],
    ],
  },
  gag_hide: {
    '1': [
      ["What glass?", 'self', "[innocently] What GLASS?"],
      ["It was here when I got here.", 'self', "[innocently] It was here when I GOT here."],
    ],
  },
  gag_takeglass: {
    '2': [
      ["That's mine! Sandra. That's mine.", 'self', "[drunk] [outraged, slurring] That's MINE! [quieter] Sandra. That's mine."],
      ["Take it, then. I've got another one.", 'self', "[drunk] [slurring] Take it, then. [quietly, pleased] I've got another one."],
    ],
    '3': [
      ["Give it back. Sandra. Sandra. Give it.", 'self', "[very drunk, slurring heavily, words running together] Give it BACK. [begging] Shandra. Shandra. GIVE it."],
    ],
  },
  gag_coffee: {
    '2': [
      ["That's coffee.", 'self', "[drunk] [disgusted, slurring] That's COFFEE."],
      ["What's in this? Nothing?", 'self', "[drunk] [tasting it] What's in this? [shocked] NOTHING?"],
    ],
    '3': [
      ["It's hot. Why's it hot?", 'self', "[very drunk, slurring heavily, words running together] S'hot. [accusing] Why's it HOT?"],
    ],
  },
  gag_steer: {
    '3': [
      ["I know where I'm going, Gary. Oh. That way.", 'self', "[very drunk, slurring heavily, words running together] I know where I'm GOIN', Gary. [being turned round] Oh. That way."],
      ["Don't push. I'm the host.", 'self', "[very drunk, slurring heavily, words running together] Don't pussh. [grandly] I'm the HOSHT."],
    ],
  },
  gag_light: {
    '2': [
      ["Who did that? Hello?", 'self', "[drunk] [slurring] Who did that? [calling up] HELLO?"],
    ],
    '3': [
      ["Have I died?", 'self', "[very drunk, slurring heavily, words running together] [in the dark, quietly] Have I died?"],
    ],
  },
  gag_sign: {
    '2': [
      ["That's come off. Gary, that's come off.", 'self', "[drunk] [slurring] That's come off. [handing it over] Gary, that's come off."],
    ],
    '3': [
      ["That says something else now.", 'self', "[very drunk, slurring heavily, words running together] That shays... that shays shomethin' else now."],
    ],
  },
  gag_music: {
    '2': [
      ["That's not my song. It's quite good, though.", 'self', "[drunk] [slurring] That's not my song. [listening] It's quite good, though."],
    ],
    '3': [
      ["Turn it off. No, leave it.", 'self', "[very drunk, slurring heavily, words running together] Turn it OFF. [beginning to sway] No, leave it."],
    ],
  },
  gag_monkey: {
    '2': [
      ["There's a monkey behind me. Nobody look.", 'self', "[drunk] [whispers, slurring] There's a monkey behind me. Nobody look."],
    ],
    '3': [
      ["Is that Gary? That's not Gary.", 'self', "[very drunk, slurring heavily, words running together] Ish that Gary? [peering] Thass not Gary."],
    ],
  },
  gag_chair: {
    '3': [
      ["Faster!", 'self', "[very drunk, slurring heavily, words running together] [delighted, shouting] FASHTER!"],
      ["I live here now.", 'self', "[very drunk, slurring heavily, words running together] [settling down] I live here now."],
    ],
  },
  gag_lean: {
    '2': [
      ["Who moved that?", 'self', "[drunk] [slurring] Who moved that?"],
    ],
    '3': [
      ["That desk moved. You all saw that.", 'all', "[very drunk, slurring heavily, words running together] That deshk MOVED. [appealing to the room] You all SHAW that."],
    ],
  },
  gag_doze: {
    '2': [
      ["I wasn't asleep. I was thinking.", 'self', "[drunk] [startled] I wasn't asleep. I was thinking."],
    ],
    '3': [
      ["Is it Thursday?", 'self', "[very drunk, slurring heavily, words running together] [waking up] Izzit Thursday?"],
    ],
  },
  gag_cards: {
    '1': [
      ["That's last week's. They won't notice.", 'self', "[flat] That's LAST week's. [confident] They won't NOTICE."],
    ],
    '2': [
      ["I've dropped them. They're all in the wrong order.", 'self', "[drunk] [slurring] I've dropped them. [on his knees] They're all in the wrong ORDER."],
    ],
    '3': [
      ["This one's blank. This one's blank as well.", 'self', "[very drunk, slurring heavily, words running together] Thish one's blank. [turning it over] Thish one's blank ash well."],
    ],
  },
  gag_crown: {
    '3': [
      ["The winner is... me.", 'self', "[very drunk, slurring heavily, words running together] [grandly] The WINNER ish... [putting it on, delighted] ME."],
    ],
  },
  gag_curtain: {
    '2': [
      ["That's come down. It's fine. I've got it.", 'self', "[drunk] [slurring] That's come down. [holding it up] It's fine. I've got it."],
    ],
    '3': [
      ["Gary?", 'self', "[very drunk, slurring heavily, words running together] [inside the curtain, muffled] Gary?"],
    ],
  },
  gag_mop: {
    '2': [
      ["That wasn't me. That was a bit me.", 'self', "[drunk] [slurring] That wasn't me. [looking at the floor] That was a bit me."],
    ],
    '3': [
      ["Gary, who's your friend? It's a mop?", 'self', "[very drunk, slurring heavily, words running together] Gary, who's your friend? [listening] S'a MOP?"],
    ],
  },
};
