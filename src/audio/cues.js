// Written by src/audio/make/cues.py: do not edit. The music of the scenes that open the jungle games, assets/audio/cue-*.mp3; src/audio/cue.js plays it.
// bed: what follows · q: seconds a beat · short: where the short version comes in · open, joke, sign, hold: [start, seconds, gain dB]; hold goes round and carries 0.1 s of itself before and after
export const CUES = {
  chase: {"bed":"stampeder","q":0.3658957,"short":2.4,"open":[0.1,8.0,-5.0],"joke":[8.15,3.1,0.5],"sign":[11.3,3.1268,-2.8],"hold":[14.5768,5.85433,-7.0]},
  creep: {"bed":"creep","q":0.8333787,"short":3.75,"open":[0.1,8.4,-11.2],"sign":[8.55,3.5333,-12.5],"hold":[12.2333,6.66703,-9.0]},
  shove: {"bed":"brawl","q":0.6000907,"short":3.95,"open":[0.1,8.0,-3.9],"joke":[8.15,3.9,-7.7],"sign":[12.1,3.5,-0.4],"hold":[15.75,4.80073,-6.5]},
  vines: {"bed":"mini1","q":0.5084807,"short":3.2,"open":[0.1,8.0,-6.1],"joke":[8.15,2.7,-3.1],"sign":[10.9,3.3,-1.9],"hold":[14.35,4.06785,-7.0]},
  paint: {"bed":"painter","q":0.5659864,"short":3.3,"open":[0.1,8.2,-5.0],"joke":[8.35,3.1,-4.9],"sign":[11.5,3.3,-1.7],"hold":[14.95,4.52789,-6.5]},
  hornets: {"bed":"hornets","q":0.4838095,"short":3.3,"open":[0.1,8.2,-6.0],"joke":[8.35,2.1,-0.1],"sign":[10.5,3.2,-3.7],"hold":[13.85,3.87048,-6.5]},
  heist: {"bed":"heist","q":0.6249433,"short":3.3,"open":[0.1,7.6,-4.5],"joke":[7.75,1.9,-2.1],"sign":[9.7,3.5,-1.5],"hold":[13.35,4.99955,-6.5]},
};
