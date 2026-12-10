// Seed data extracted verbatim from the original SignTyper database (db.sqlite3)
// shipped in github.com/jennieablog/signtyper — 11 handshapes, 2 signs.
const SEED_DATA = {
 "handshapes": [
  {
   "id": 18,
   "name": "A",
   "description": "'A' handshape",
   "handshape": "fist",
   "thumbpos": "None",
   "specialfingers": "",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig extfidir=\"u\" handshape=\"fist\" palmor=\"d\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 19,
   "name": "B",
   "description": "'B' handshape",
   "handshape": "fist",
   "thumbpos": "across",
   "specialfingers": "2345",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig extfidir=\"u\" handshape=\"fist\" palmor=\"d\" specialfingers=\"2345\" thumbpos=\"across\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 15,
   "name": "C",
   "description": "'C' handshape",
   "handshape": "fist",
   "thumbpos": "opposed",
   "specialfingers": "2345",
   "mainbend": "round",
   "bends": {
    "bend1": [
     -4.0,
     -2.5,
     7.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig bend1=\"-4.0 -2.5 7.0 0.0 0.0\" extfidir=\"u\" handshape=\"fist\" mainbend=\"round\" palmor=\"d\" specialfingers=\"2345\" thumbpos=\"opposed\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 17,
   "name": "D",
   "description": "'D' handshape",
   "handshape": "pinch12open",
   "thumbpos": "None",
   "specialfingers": "345",
   "mainbend": "None",
   "bends": {
    "bend1": [
     -3.0,
     -1.0,
     4.0,
     1.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     2.4,
     2.0,
     2.0,
     -5.0
    ],
    "bend4": [
     2.4,
     2.0,
     2.0,
     -3.0
    ],
    "bend5": [
     2.4,
     2.0,
     2.0,
     -4.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig bend1=\"-3.0 -1.0 4.0 1.0 0.0\" bend3=\"2.4 2.0 2.0 -5.0\" bend4=\"2.4 2.0 2.0 -3.0\" bend5=\"2.4 2.0 2.0 -4.0\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"d\" specialfingers=\"345\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 20,
   "name": "E",
   "description": "'E' handshape",
   "handshape": "fist",
   "thumbpos": "None",
   "specialfingers": "",
   "mainbend": "hooked",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     -0.5,
     4.0,
     4.0,
     0.0
    ],
    "bend3": [
     -0.5,
     4.0,
     4.0,
     0.0
    ],
    "bend4": [
     -0.5,
     4.0,
     4.0,
     0.0
    ],
    "bend5": [
     -0.5,
     4.0,
     4.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig bend2=\"-0.5 4.0 4.0 0.0\" bend3=\"-0.5 4.0 4.0 0.0\" bend4=\"-0.5 4.0 4.0 0.0\" bend5=\"-0.5 4.0 4.0 0.0\" extfidir=\"u\" handshape=\"fist\" mainbend=\"hooked\" palmor=\"d\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 21,
   "name": "F",
   "description": "'F' Handshape",
   "handshape": "pinch12open",
   "thumbpos": "None",
   "specialfingers": "",
   "mainbend": "None",
   "bends": {
    "bend1": [
     4.0,
     1.5,
     -4.0,
     0.3,
     -0.1
    ],
    "bend2": [
     2.25,
     2.0,
     2.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.5
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     -0.1
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     -0.1
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"d\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 22,
   "name": "G",
   "description": "'G' handshape",
   "handshape": "fist",
   "thumbpos": "None",
   "specialfingers": "2",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig extfidir=\"u\" handshape=\"fist\" palmor=\"d\" specialfingers=\"2\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 23,
   "name": "H",
   "description": "'H' handshape",
   "handshape": "fist",
   "thumbpos": "None",
   "specialfingers": "23",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig extfidir=\"u\" handshape=\"fist\" palmor=\"d\" specialfingers=\"23\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 24,
   "name": "I",
   "description": "'I' handshape",
   "handshape": "fist",
   "thumbpos": "None",
   "specialfingers": "5",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig extfidir=\"u\" handshape=\"fist\" palmor=\"d\" specialfingers=\"5\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 25,
   "name": "K",
   "description": "'K' handshape",
   "handshape": "fist",
   "thumbpos": "None",
   "specialfingers": "23",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     -0.25,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     2.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig bend1=\"0.0 -0.25 0.0 0.0 0.0\" bend3=\"2.0 0.0 0.0 0.0\" extfidir=\"u\" handshape=\"fist\" palmor=\"d\" specialfingers=\"23\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  },
  {
   "id": 26,
   "name": "OK",
   "description": "Thumbs up!",
   "handshape": "fist",
   "thumbpos": "out",
   "specialfingers": "",
   "mainbend": "None",
   "bends": {
    "bend1": [
     0.0,
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend2": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend3": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend4": [
     0.0,
     0.0,
     0.0,
     0.0
    ],
    "bend5": [
     0.0,
     0.0,
     0.0,
     0.0
    ]
   },
   "sigml": "<sigml><hamgestural_sign><sign_manual><handconfig extfidir=\"u\" handshape=\"fist\" palmor=\"d\" thumbpos=\"out\" /></sign_manual></hamgestural_sign></sigml>",
   "seed": true
  }
 ],
 "signs": [
  {
   "id": 5,
   "name": "family",
   "description": "",
   "twoHanded": true,
   "rightHandshape": 21,
   "rightHandshapeName": "F",
   "leftHandshape": 21,
   "leftHandshapeName": "F",
   "rightFingerDirection": "u",
   "leftFingerDirection": "u",
   "rightPalmOrientation": "d",
   "leftPalmOrientation": "d",
   "locationType": "relative",
   "rightLocation": "head",
   "rightLocationSide": " ",
   "rightLocationContact": "close",
   "leftLocation": " ",
   "leftLocationSide": " ",
   "leftLocationContact": " ",
   "constellationContact": "touch",
   "constellationLocation": " ",
   "constellationLocationSide": " ",
   "constellationLocationContact": " ",
   "rightContactType": "handpart",
   "rightContactFinger": "",
   "rightContactPart": "thumbside",
   "rightContactSide": "ulnar",
   "leftContactType": "handpart",
   "leftContactFinger": "",
   "leftContactPart": "thumbside",
   "leftContactSide": "ulnar",
   "sigml": "<sigml><hamgestural_sign><sign_manual nondominant=\"true\" outofphase=\"false\" lr_symm=\"true\"><split_handconfig><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"d\"/><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"d\"/></split_handconfig><handconstellation contact=\"touch\"><location_hand location=\"thumbside\" side=\"ulnar\"/><location_hand location=\"thumbside\" side=\"ulnar\"/><location_bodyarm location=\" \" side=\" \" contact=\" \"/></handconstellation><seq_motion><rpt_motion repetition=\"None\" manner=\"normal\"><par_motion><tgt_motion><changeposture/><split_handconfig><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"u\"/><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"u\"/></split_handconfig><handconstellation contact=\"touch\"><location_hand location=\"pinkyside\" side=\" \"/><location_hand location=\"pinkyside\" side=\" \"/><location_bodyarm location=\"neutralspace\" side=\" \" contact=\" \"/></handconstellation></tgt_motion><circularmotion axis=\"u\" circular_size=\" \" start=\"none\"/></par_motion></rpt_motion></seq_motion></sign_manual></hamgestural_sign></sigml>",
   "rightMotionSequence": [
    "<rpt_motion repetition=\"None\" manner=\"normal\"><par_motion><tgt_motion><changeposture/><split_handconfig><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"u\"/><handconfig bend1=\"4.0 1.5 -4.0 0.3 -0.1\" bend2=\"2.25 2.0 2.0 0.0\" bend3=\"0.0 0.0 0.0 0.5\" bend4=\"0.0 0.0 0.0 -0.1\" bend5=\"0.0 0.0 0.0 -0.1\" extfidir=\"u\" handshape=\"pinch12open\" palmor=\"u\"/></split_handconfig><handconstellation contact=\"touch\"><location_hand location=\"pinkyside\" side=\" \"/><location_hand location=\"pinkyside\" side=\" \"/><location_bodyarm location=\"neutralspace\" side=\" \" contact=\" \"/></handconstellation></tgt_motion><circularmotion axis=\"u\" circular_size=\" \" start=\"none\"/></par_motion></rpt_motion>"
   ],
   "rightMotionTags": [
    "change posture / change constellation / circular motion"
   ],
   "rightTargetConfigs": [
    "F"
   ],
   "rightTargetLocs": [
    "Neutral space"
   ],
   "leftMotionSequence": [
    "<rpt_motion repetition=\"None\" manner=\"normal\"><par_motion><tgt_motion><changeposture/><handconfig bend1=\"-4.0 -2.5 7.0 0.0 0.0\" extfidir=\"none\" handshape=\"fist\" mainbend=\"round\" palmor=\"d\" specialfingers=\"2345\" thumbpos=\"opposed\"/></tgt_motion><fingerplay/></par_motion></rpt_motion>",
    "<rpt_motion repetition=\"None\" manner=\"normal\"><par_motion><tgt_motion><changeposture/><location_bodyarm location=\"ear\" side=\"left_at\" contact=\" \"/></tgt_motion><circularmotion axis=\"ur\" circular_size=\" \" start=\"none\"/></par_motion></rpt_motion>"
   ],
   "leftMotionTags": [
    "change posture / fingerplay",
    "change location / circular motion"
   ],
   "leftTargetConfigs": [
    "C",
    "None"
   ],
   "leftTargetLocs": [
    "None",
    "Ears"
   ],
   "nondom": true,
   "motionType": "symmetric",
   "symmetry": "lr_symm",
   "outofphase": false,
   "seed": true
  },
  {
   "id": 4,
   "name": "friend",
   "description": "",
   "twoHanded": true,
   "rightHandshape": 22,
   "rightHandshapeName": "G",
   "leftHandshape": 22,
   "leftHandshapeName": "G",
   "rightFingerDirection": "ol",
   "leftFingerDirection": "or",
   "rightPalmOrientation": "u",
   "leftPalmOrientation": "d",
   "locationType": "relative",
   "rightLocation": " ",
   "rightLocationSide": " ",
   "rightLocationContact": " ",
   "leftLocation": " ",
   "leftLocationSide": " ",
   "leftLocationContact": " ",
   "constellationContact": "touch",
   "constellationLocation": " ",
   "constellationLocationSide": " ",
   "constellationLocationContact": " ",
   "rightContactType": "fingerpart",
   "rightContactFinger": "2",
   "rightContactPart": "midjoint",
   "rightContactSide": "palmar",
   "leftContactType": "fingerpart",
   "leftContactFinger": "2",
   "leftContactPart": "midjoint",
   "leftContactSide": "palmar",
   "sigml": "<sigml><hamgestural_sign><sign_manual outofphase=\"false\" lr_symm=\"true\"><split_handconfig><handconfig extfidir=\"ol\" handshape=\"fist\" palmor=\"u\" specialfingers=\"2\"/><handconfig extfidir=\"or\" handshape=\"fist\" palmor=\"d\" specialfingers=\"2\"/></split_handconfig><handconstellation contact=\"touch\"><location_hand digits=\"2\" location=\"midjoint\" side=\"palmar\"/><location_hand digits=\"2\" location=\"midjoint\" side=\"palmar\"/><location_bodyarm location=\" \" side=\" \" contact=\" \"/></handconstellation><seq_motion><rpt_motion repetition=\"tofroto\" manner=\"normal\"><par_motion><tgt_motion><changeposture/><split_handconfig><handconfig extfidir=\"ol\" handshape=\"fist\" palmor=\"d\" specialfingers=\"2\"/><handconfig extfidir=\"or\" handshape=\"fist\" palmor=\"u\" specialfingers=\"2\"/></split_handconfig><handconstellation contact=\"touch\"><location_hand digits=\"2\" location=\"midjoint\" side=\" \"/><location_hand digits=\"2\" location=\"midjoint\" side=\" \"/><location_bodyarm location=\"neutralspace\" side=\" \" contact=\" \"/></handconstellation></tgt_motion><directedmotion direction=\"none\" curve=\"r\" curve_size=\"small\" zigzag_style=\"none\" ellipse_direction=\"none\" zigzag_size=\"none\"/></par_motion></rpt_motion></seq_motion></sign_manual></hamgestural_sign></sigml>",
   "rightMotionSequence": [
    "<rpt_motion repetition=\"tofroto\" manner=\"normal\"><par_motion><tgt_motion><changeposture/><split_handconfig><handconfig extfidir=\"ol\" handshape=\"fist\" palmor=\"d\" specialfingers=\"2\"/><handconfig extfidir=\"or\" handshape=\"fist\" palmor=\"u\" specialfingers=\"2\"/></split_handconfig><handconstellation contact=\"touch\"><location_hand digits=\"2\" location=\"midjoint\" side=\" \"/><location_hand digits=\"2\" location=\"midjoint\" side=\" \"/><location_bodyarm location=\"neutralspace\" side=\" \" contact=\" \"/></handconstellation></tgt_motion><directedmotion direction=\"none\" curve=\"r\" curve_size=\"small\" zigzag_style=\"none\" ellipse_direction=\"none\" zigzag_size=\"none\"/></par_motion></rpt_motion>"
   ],
   "rightMotionTags": [
    "change posture / change constellation / directed motion"
   ],
   "rightTargetConfigs": [
    "G"
   ],
   "rightTargetLocs": [
    "Neutral space"
   ],
   "leftMotionSequence": [],
   "leftMotionTags": [],
   "leftTargetConfigs": [],
   "leftTargetLocs": [],
   "nondom": false,
   "motionType": "symmetric",
   "symmetry": "lr_symm",
   "outofphase": false,
   "seed": true
  }
 ]
};
