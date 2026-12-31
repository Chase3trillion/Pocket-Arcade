const LEVELS = [
 {rows: ["11...", "a..S.", "G ..."], min: 14, look: 5, name: "Left Holding the Door", idea: "You'd think you need something to leave behind on the plate, but you are all alone, so one half of the obelisk has to hold the next plate while the other half lies on the bridge.", text: () => "A bridge is out only while something rests on a plate of its colour. It has to be out already when you roll onto it."},
 {rows: ["  S", ".G.W.", "WW...", "  ..."], min: 14, look: 10, name: "The Last Plank", idea: "You'd think you can use any plank to turn round, but the only way into the well is over the plank beside it, so you turn round on the other two and save that one for last.", text: () => "A wooden plank holds you once. The moment you leave it, it drops away."},
 {rows: [" Q.#", "...#", " S.#", "   G"], min: 14, look: 4, name: "The Great Square", idea: "You'd think the great square is in your way, but the ledge can't be climbed from the floor, so the square is your ramp. Lying flat it gets you up there, and up on its edge you can climb right over the top and come round the other way.", text: () => PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces. You can move the great square too: it tips up on its edge, rolls along and lies flat again. A piece standing upright can tip over onto something one step higher.'},
 {rows: [" ..SG", " . .", "T...", " ...T"], min: 14, look: 6, name: "One Step Off", idea: "You'd think you just need room to turn round, but there isn't any, so you change your length instead: a longer piece comes down on squares the whole obelisk always steps past.", text: () => "Stand on a ÷ tile and the obelisk splits into one longer piece. Stand on ÷ again to join it back up. Only a whole obelisk fits the well."},
 {rows: ["    P", "", "S..P.", " G..h", "   .."], min: 14, look: 11, name: "The Lonely Portal", idea: "You'd think the portal is the way out, but it leads to a tile you can never leave, so you send the stone through. It sits on the other end, the portal is jammed, and you can stand on it.", text: () => 'Stand upright on a portal and you come out of the other one. While something is on one portal, the other one is shut: just plain floor. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["..S", "..LL", "...."], min: 9, look: 1, name: "Lie Down", idea: "You'd think you just roll up and over it, but whether you arrive lying or standing depends on where you last turned, so you make room first and come back along the right line.", text: () => "This well is two tiles long. The obelisk has to come to rest lying in it, covering both halves at once."},
 {rows: ["..#", "S.#", ".SGG"], min: 14, look: 3, name: "A Leg Up", idea: "You'd think each obelisk looks after itself, but neither gets home alone: one has to lie down as a step so the other can climb over the ledge.", text: () => 'Both obelisks have to get home, in either well. A piece standing upright can tip over onto something one step higher, even onto the other obelisk. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [".", ".S.", ".hG.", "...."], min: 22, look: 7, name: "In the Way", idea: "You'd think you just push past the stone, but there is only room for both of you if it waits in the right spot. Alone the obelisk would be home in no time. The puzzle is where the stone should stand, and when.", text: () => 'You can move the stone block too, but it has no well of its own. Only the obelisk has to get home. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" G...", "  S.s", "g....", "  ."], min: 23, look: 8, name: "To Each Their Own", idea: "You'd think you take them home one after the other, but they are in each other's way, so one has to step aside, and only to a place it can still get back from.", text: () => 'Two obelisks, two wells. The blue one only fits the blue well, the black one only fits the orange well. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["T.TS.G", "...", "", "..."], min: 8, look: 4, name: "Two Rails", idea: "You'd think those two thin rows are no use, because neither goes anywhere. But split, the obelisk stands on both at once with nothing under its middle.", text: () => "Stand on a ÷ tile and the obelisk splits into two cubes joined by a beam. It rolls as one piece, three tiles long, and its middle needs no floor. Stand on ÷ again to join it back up. Only a whole obelisk fits the well."},
 {rows: ["  ..", "   G..", ". TT.S", ". .. ."], min: 14, look: 4, name: "Stepping Stones", idea: "You'd think the gaps cut the floor into useless bits, but split you fall right across a gap, so the bits become a loop that turns you round.", text: () => "Split, the obelisk is three tiles long and its middle needs no floor. Only a whole obelisk fits the well."},
 {rows: [".a..", "", "111TT", ".G.S"], min: 17, look: 4, name: "Two Places at Once", idea: "You'd think you need a friend to stay behind on the plate, but split you are in two places at once: one half walks along the plates and keeps the bridge out under the other half.", text: () => "A bridge is out only while something rests on a plate of its colour. It has to be out already when you roll onto it."},
 {rows: ["P....", "GSP.TT", "", ".."], min: 16, look: 4, name: "Too Long for the Door", idea: "You'd think you can't get past the portal, because it takes you away every time you stand on it. Split, it can't take you. But in the end you need it, so you have to be whole again.", text: () => "Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over."},
 {rows: [".T...SP", "   . .T", "    G..", "     ..", "    .P"], min: 20, look: 4, name: "Once Through, Once Past", idea: "You'd think the portal is only there to leave by. You do leave by it, but then you have to come back and stand on it a second time without being taken along.", text: () => "Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over."},
 {rows: ["G.G.", "....", ".   ", "S...", "T"], min: 13, look: 6, name: "Three Tiles Long", idea: "You'd think splitting is the hard part, but a piece three tiles long needs room to turn. You have to come at the wells from the right side.", text: () => "Twin wells only work as a pair: a whole obelisk doesn’t drop in, it just stands on top. Split it on ÷, then lay one half over each well at the same time."},
 {rows: ["  # #.", "  G.G.", " S...", "   ...", "T...."], min: 15, look: 6, name: "Over the Wall", idea: "You'd think the wall is in the way, but its two blocks stand exactly as far apart as your two halves. You climb up on both and come down into both wells.", text: () => "Twin wells need both halves at once. Dark stones are one step high: a piece standing upright can tip up onto them."},
 {rows: ["  .S", "   G", "  ..", "..TG", "...."], min: 18, look: 6, name: "Over the Finish Line", idea: "You'd think the wells are only the finish, but whole, you can stand on top of them, and that is the only way to the ÷ tile. So you walk over the finish first.", text: () => "Twin wells only work as a pair: a whole obelisk doesn’t drop in, it just stands on top. Only the two halves of a split one go in, both at once."},
 {rows: ["G", "...S", "G", "..O.", "...T.h"], min: 20, look: 6, name: "The Missing Rail", idea: "You'd think the stone is in your way. But your second half has nothing to stand on where the hole is, so the stone has to become its floor. And it only gets there if you step aside at the right moment.", text: () => 'Twin wells need both halves at once. A socket is a hole two deep: stand the stone block up in it and it becomes solid floor. You can move the stone block too. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["...T.T", "....", ".W", "G.S."], min: 17, look: 10, name: "The Plank You Broke", idea: "You'd think losing the plank cuts off your way back, but split you can stand with one half on each side of the hole.", text: () => "A wooden plank holds you once. The moment you leave it, it drops away."},
 {rows: ["  ....", ".#S..T", ".#....", "G#G###", "  ...."], min: 9, look: 4, name: "Around the Block", idea: "You’d think the blocks shut you off from the wells. But split, there is room for exactly one block between your halves, so you roll right over them, one half on each side.", text: () => "Stand on ÷ to split the obelisk into two cubes with a beam of light between them. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time."},
 {rows: ["........", ".G#....#", "#....#..", ".G.#S..T", ".#....#."], min: 14, look: 4, name: "One on Each Side", idea: "You’d think you look for a path of free squares. There isn’t one wide enough. What matters is which block you take between your halves, because that decides which squares you come down on.", text: () => "Split, the obelisk is two cubes with a beam of light between them. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time."},
 {rows: [".#.....#", ".....#..", "...#..G.", ".#.....#", "....##G.", "...#....", ".#..r..#"], min: 20, look: 4, name: "The Stone Garden", idea: "You’d think a whole field of blocks leaves no room for something three tiles long. But every block is a place to pass over, and each time you do, you end up in a different row.", text: () => "You start out split, and you stay split. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time."},
 {rows: ["  .P#..P", ".#G....T", ".#..# #.", ".#GS.#..", "    .#.."], min: 20, look: 4, name: "No Way Back", idea: "You’d think you’ll go home the way you came, because the wells are right beside your start. But split, the portal won’t take you any more, so you have to walk the whole way back over the blocks.", text: () => "Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over. Both halves have to land on the two wells at the same time."},
 {rows: ["G..#F.F.", " ....# #", "GS...F.F", "F...T#F.", "   ..#F"], min: 22, look: 4, name: "Never on End", idea: "You’d think you only plan where the two halves go. But every time you tip over lengthwise you stand on end for a moment, so the cracks decide where you may turn.", text: () => "Cracked tiles hold you while you lie down, but break under anything standing on end. A split obelisk stands on end too: one cube above the other. Both halves have to land on the two wells at the same time."},
 {rows: ["    .#G.", "   ..#..", "...P.#G", "T... ...", "###.P..S", "....#"], min: 24, look: 4, name: "The Other Side", idea: "You’d think you never have to cross that row of blocks and gaps, because the portal carries you past it. But the ÷ is on the far side, and split you have to come back across it on your own.", text: () => "Stand upright on a portal and you come out of the other one. A split obelisk is too long for it and just walks over. Both halves have to land on the two wells at the same time."},
 {rows: ["....#.T", "..#.G.G", "#.S....", ".....#.", "...#..."], min: 33, look: 6, name: "So Close", idea: "You’d think you are nearly done when you split, because the wells are right beside you. But you are facing the wrong way, so you go all the way round the field and come back turned.", text: () => "Stand on ÷ to split. The light goes through blocks, so a single block may stand between the halves. Both halves have to land on the two wells at the same time."},
 {rows: ["S..", "G.a", "Au..", " ..."], min: 12, look: 6, name: "There and Back", idea: "You’d think one touch of the switch gets you home. But every touch also takes a tile away somewhere else, so you have to cross it three times, and each time you need the other bridge.", text: () => "Every time a piece touches the diamond switch, the bridges of its colour flip: the one that is there goes away, the missing one appears. A dashed outline shows where a missing bridge will be."},
 {rows: ["   #..", "   ..", "  . .r", "GAG.ua.", " . .. ."], min: 16, look: 6, name: "One Foot on the Switch", idea: "You’d think you have to keep away from the switch. But only one half has to touch it, so what matters is which half does, and where the other one is standing at that moment.", text: () => "You start out split. Every time a piece touches the diamond switch, the bridges of its colour flip: the one that is there goes away, the missing one appears. Both halves have to land on the two wells at the same time."},
 {rows: ["...G", "a...", "Sau.Ah"], min: 17, look: 3, name: "Taking Turns", idea: "You’d think you go to the switch yourself, but you are locked in until the stone has touched it. From then on you take turns, and whoever isn’t on the switch has to be standing somewhere safe.", text: () => "Every time a piece touches the diamond switch, the bridges of its colour flip: the one that is there goes away, the missing one appears. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [".a.", "SG.", "..U", "Aa."], min: 13, look: 8, name: "No Second Chance", idea: "You’d think a switch can always be put right again. This one can’t, and you can’t get past it either. So you work out first which tile you lose and which ones you gain, and then turn round on the new ones.", text: () => "The round switch works only once. The first touch flips the bridges of its colour for good, then it goes dark."},
 {rows: ["     ..", "..S  ..", "..U.a..", " G.A.U."], min: 19, look: 8, name: "Out and In Again", idea: "You’d think the second switch only spoils what the first one did. That is just what you need: the first lets you across to turn round, the second gives you back the tile on the way home.", text: () => "The round switch works only once. The first touch flips the bridges of its colour for good, then it goes dark."},
 {rows: [" *..*", "..*..", "G..F", ". ..", "S"], min: 17, look: 9, name: "Three Shards", idea: "You’d think the shards are the puzzle, but you have all three quickly. The long part is getting from the last one into the well, because the crack won’t let you stand up where you’d like to.", text: () => "The well stays shut until every star shard has been picked up. Any part of you that touches a shard takes it. Cracked tiles break if you stand up on one."},
 {rows: [". ..", "r.G.G", "....", "* .. *", ".... *"], min: 26, look: 9, name: "Two Collectors", idea: "You’d think you go to the shards one after the other. But your halves are always two apart, so the two that lie side by side go one right after the other, and the third needs you to come round again in another row.", text: () => "You start out split. The well stays shut until every star shard has been picked up. Any part of you that touches a shard takes it. Both halves have to land on the two wells at the same time."},
 {rows: ["...", "....G", "M.G..#", " #...", "  ..S"], min: 17, look: 11, name: "Opposite Ways", idea: "You’d think the echo only gets in the way. But a block, or you yourself, can hold it still while you go on rolling, and that is how you bring the two into line.", text: () => "The white obelisk is your echo: when you roll, it rolls the opposite way. If something blocks it, it waits. If both want the same tile, neither moves. Both have to get home, and once one is home you steer the other."},
 {rows: ["  ...", "O#..H", "  #S.", "   G.", "   .."], min: 16, look: 8, name: "A Step That Moves", idea: "You’d think the pillar is just too big for this little room. But lying down it is a step you can climb on, and at the end you tip it over the blocks and it is out of your way in the hole.", text: () => "The yellow pillar is three cubes long, and you can move it too. A piece standing upright can tip up onto something one step high. A socket is a hole two deep. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["    .G", "    ..", "  .aS.", "H1...."], min: 17, look: 8, name: "The Long Arm", idea: "You’d think the pillar just has to lie on the plate and wait. But it is so long that its other end lies right across your path, so it has to let you by, come round, and then hold the plate a second time.", text: () => "The yellow pillar is three cubes long, and you can move it too. The bridge is out while anything rests on the plate of its colour. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["...1", "..1a", ".AS", " .", " G"], min: 16, look: 5, name: "Now You Don\u2019t", idea: "You’d think you can count on a bridge that is already there. But it goes the moment you touch a plate, so you have to be off every plate again before you come back over it.", text: () => "A bridge with a double rim works backwards: it is there until something rests on a plate of its colour, and then it is gone. The other bridge is only there while you do rest on one."},
 {rows: [" ..X.", " a...", "S...h", " G"], min: 17, look: 5, name: "Only Standing Up", idea: "You’d think you park the stone on the plate and walk home. But you are on the wrong side, so you stand on the plate yourself, climb over the stone while it lies there, and only then does it stand up for you.", text: () => "A plate with an X only works for a piece standing upright on it. The bridge is out while it does. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["N...", " S.G#", " .G.#"], min: 7, look: 6, name: "My Twin", idea: "You’d think rolling the same way keeps you side by side forever. But when a block stops your twin and not you, the space between you changes, and that is how you fit both into the holes.", text: () => "The other black obelisk is your twin: it rolls whenever you roll, the same way. If something blocks it, it waits. If both want the same tile, neither moves. Both have to get home, and once one is home you steer the other."},
 {rows: ["   #", " N...", "..G..G", "S...", ".#.."], min: 13, look: 6, name: "Two of a Kind", idea: "You’d think you can bring the first one home and worry about the other later. But you start out of step, so something has to hold one of you back at just the right moments.", text: () => "The other black obelisk is your twin: it rolls whenever you roll, the same way. If something blocks it, it waits. If both want the same tile, neither moves. Both have to get home, and once one is home you steer the other."},
 {rows: [" .#..", " ....G", "#...", "G.SN"], min: 20, look: 6, name: "Side by Side", idea: "You’d think starting right next to each other helps. But the holes are at opposite corners, so you spend the level getting out of step. Every time you use a block or an edge of your twin, look at what the space between you becomes.", text: () => "The other black obelisk is your twin: it rolls whenever you roll, the same way. If something blocks it, it waits. If both want the same tile, neither moves. Both have to get home, and once one is home you steer the other."},
 {rows: [" #M..", " .G..", "G..S.", "  ..."], min: 7, look: 11, name: "Hello, Opposite", idea: "You’d think it runs away from you and that’s that. But the block holds it still for a moment while you go on, and then the two of you line up with the two holes.", text: () => "The white obelisk is the opposite of you: when you roll, it rolls the other way. If something blocks it, it waits. If both want the same tile, neither moves. Both have to get home, and once one is home you steer the other."},
 {rows: ["....", "G.S", "..G", ".M..#", " #.."], min: 13, look: 11, name: "Out of Step", idea: "You’d think you steer yourself and see what the white one does. Here you have to watch both, because the moves where only one of you rolls are the ones that solve it.", text: () => "The white obelisk is the opposite of you: when you roll, it rolls the other way. If something blocks it, it waits. If both want the same tile, neither moves. Both have to get home, and once one is home you steer the other."},
 {rows: ["     ....", "  G#OS..H"], min: 8, look: 8, name: "The Missing Step", idea: "You’d think the block shuts you out. But a step only works if there is a second one next to it to lie down on. The pillar in the socket is that second step, and you climb over the wall.", text: () => "The tall yellow pillar is yours to move too. Stand it in the square socket and it stays there for good, one step high. A piece standing upright can tip over onto a step. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["     .", "  G#OS..", "     ...H", "     ...."], min: 11, look: 8, name: "Make Room", idea: "You’d think you just push the pillar in. But it needs three free tiles in a row in front of the socket to tip in, and you are standing on one of them.", text: () => "The tall yellow pillar is yours to move too. Stand it in the square socket and it stays there for good, one step high. A piece standing upright can tip over onto a step. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["  G#OS...", "     ....", "     H...", "     ...."], min: 19, look: 8, name: "Tight Quarters", idea: "You’d think there is plenty of space. But the pillar can hardly turn in this room, so you and it have to keep changing places until it lies in the right row, and you still have to be on the right tile afterwards.", text: () => "The tall yellow pillar is yours to move too. Stand it in the square socket and it stays there for good, one step high. A piece standing upright can tip over onto a step. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["..", "GA..", ".S1.", " ..."], min: 9, look: 5, name: "Mind the Plate", idea: "You’d think you go straight over the bridge. But you come at it the wrong way round, and turning takes you over the plate, so you have to be off it again before you go home.", text: () => "The bridge with the double rim is there until something rests on the plate. Then it is gone."},
 {rows: ["....", "....S", "Ah A", ".1 G"], min: 18, look: 5, name: "Let Me Through", idea: "You’d think the way is open: the bridge lies right in front of the hole. But you’d get there the wrong way round. The left side is where you turn, and the stone is standing in it, so it has to move out, let you by and get out of your way again.", text: () => "The bridges with the double rim are there until something rests on the plate. Then they are gone. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["..G", ".a...S", ".au..."], min: 7, look: 6, name: "First Switch", idea: "You’d think you go to the hole. You go to the switch first, but in such a way that you leave it lying the right way round for the bridge.", text: () => "Every time a piece touches the diamond switch, the bridges of its colour flip: one that is there goes away, a missing one appears. A dashed outline shows where a missing bridge will be."},
 {rows: ["S..  .", " Ga..u", " ..a.h", "  ..."], min: 9, look: 3, name: "A Friend Over There", idea: "You’d think you need the switch, but it’s on the other side of the gap. The stone is over there already, so it touches the switch for you.", text: () => "Every time a piece touches the diamond switch, the bridges of its colour flip: one that is there goes away, a missing one appears. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["...", "...*", "..SG", "  .*"], min: 9, look: 9, name: "First Shards", idea: "You’d think you stand on each shard. But lying down you cover two tiles, so with the right run-up you pick up both and are already on your way back to the hole.", text: () => "The well stays shut until every star shard has been picked up. Any part of you that touches a shard takes it."},
 {rows: ["  S", "X..h.", "..G.", "..a"], min: 7, look: 5, name: "Stand on the X", idea: "You’d think you hold the plate down yourself. But then you’re not on the bridge, so the stone stands on it for you.", text: () => "A plate with an X only works while a piece is standing upright on it. Then the bridge is out. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" P", " .aA", "a...", "Gu.A", "PS"], min: 14, look: 5, name: "Doors and Portals", idea: "You’d think the hole is one roll away. But you get there standing when you should be lying down. The portal gives you room to turn, and every pass over the switch changes which way you can go next.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. Stand upright on a portal and you come out of the other one."},
 {rows: ["r... A", "#..u..", "  ...", "G G.", ". .a."], min: 15, look: 7, name: "Mind the Gap", idea: "You’d think a missing tile stops you. But split, only your halves need floor, not the gap between them. So watch where each half comes down, and which half touches the switch.", text: () => "You start out split. Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. Both halves have to land on the two wells at the same time."},
 {rows: [" r G.G", "#...u.", " .a A.", " .  ..", " .. .."], min: 20, look: 7, name: "The Long Way Round", idea: "You’d think you can go straight up to the wells. But you’d come at them the wrong way round. You have to go all the way round the hole in the middle, twice, and flip the bridge each time you pass.", text: () => "You start out split. Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. Both halves have to land on the two wells at the same time."},
 {rows: [" Su.", ".....", ".GaA.", " .S..", "    G"], min: 15, look: 7, name: "One Opens, One Goes", idea: "You’d think it doesn’t matter who goes first. The one further from the switch goes first: it flips the bridge on its way round and gets home. Then the other one has to flip it back for itself.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. Both obelisks have to get home. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" .uA.", ".G...", ".GS.a", "    S"], min: 19, look: 7, name: "After You", idea: "You’d think the first one home is the easy half. It is, but it leaves the bridge the wrong way for the second, who then has to flip it back, and again, and uses the filled well as floor to turn round.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. Both obelisks have to get home, and the first one home turns its well into floor. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["Hu...", ".a.S", "...", "  G"], min: 10, look: 8, name: "The Pillar Helps", idea: "You’d think the pillar is just parked there. It rolls over the switch and lets you through, and later it rolls back and opens the way again.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. The tall pillar can touch it too. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["H.AG", ".aS", "...", ".", "u...."], min: 17, look: 8, name: "Doorkeeper", idea: "You’d think you go to the switch. You never do: the pillar is the doorkeeper. It opens and closes for you, and you have to be standing somewhere safe each time it does.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. The tall pillar can touch it too. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" .SA", " a..u", "  ...", "   ..", "HGA.."], min: 18, look: 8, name: "Shift Change", idea: "You’d think you can go straight down to the hole. But the pillar needs the same narrow way in the opposite direction. So you wait at the top, let it past, and only then go down.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. The tall pillar can touch it too. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" ...", " .a.u", "GaS.W", " .."], min: 15, look: 10, name: "One Plank Left", idea: "You’d think one touch of the switch is enough. It is, but the only way to the switch is over a plank that breaks. After that you have to turn round in what is left of the floor.", text: () => "Every touch of the diamond switch flips the bridges of its colour: one that is there goes away, a missing one appears. A wooden plank carries you once, then it drops away."},
 {rows: ["...", ".S1A", " .G.", " .Ah"], min: 19, look: 5, name: "Changing Places", idea: "You’d think the stone is safely out of the way. But it stands in the corner you need for turning round, so the two of you swap sides, and the plate lies on the way for both.", text: () => "The bridges with the double rim are there until something rests on the plate. Then they are gone. You can move the stone block too. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" .. ...", "... .", "#r.#...", "..#....", "..#G G"], min: 16, look: 6, name: "Around the Bend", idea: "You’d think you should head straight down to the wells. But there you arrive the wrong way round. Go up and over first: the blocks in the middle only let you through where one fits between your halves.", text: () => "You start out split. A single block fits between your two halves, the light goes right through it. Both halves have to land on the two wells at the same time."},
 {rows: ["      G", ".. ....", " .#...G", "..#.#..", ".r ...."], min: 17, look: 6, name: "The Far Side", idea: "You’d think it is a matter of getting across. You are across after nine moves, but standing the wrong way to fit both wells. So you go back over the block in the middle and come in from below.", text: () => "You start out split. A single block fits between your two halves, the light goes right through it. Both halves have to land on the two wells at the same time."},
 {rows: ["S..G", "...", ".S#", "...G"], min: 16, look: 7, name: "Stepping Stone", idea: "You’d think you bring one home and then the other. But there is hardly any floor to turn on, so first one lies down next to the block and the other climbs over both.", text: () => "Both obelisks have to get home, in either well. A piece standing upright can tip over onto something one step higher, even onto the other obelisk. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: [" S ...", "....a.", "1.GGa", "  S.."], min: 19, look: 7, name: "Hold It for Me", idea: "You’d think the one by the plate holds the bridge and that is that. It has to do it twice: once to let the other one out, and once more to let it back in.", text: () => "A bridge is out only while something rests on the plate of its colour. Both obelisks have to get home, and the first one home turns its well into floor. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["S....H", ".....", "....O", "..  #", "    G"], min: 17, look: 8, name: "Build the Stairs", idea: "You’d think the pillar just has to go into the socket. It does, but the two of you share one small floor, so one has to stay out of the way while the other turns, and then you walk over the pillar and the block down to the well.", text: () => "The tall yellow pillar is yours to move too. Stand it in the square socket and it stays there for good, one step high. A piece standing upright can tip over onto a step. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["  ...b", "  .. a", "21.S .", "..H. G"], min: 17, look: 8, name: "Both at Once", idea: "You’d think you need two pieces for two plates. But the pillar is three tiles long, so lying down it holds both. The hard part is that you are standing where it has to roll.", text: () => "Two bridges, two plates. A bridge is out only while something rests on the plate of its colour. The tall pillar is yours to move too. " + PHT('Tap a piece', 'Press Space or Tab') + ' to switch pieces.'},
 {rows: ["G..S", "  W.W", "  ..*", "  *..", "  ..."], min: 18, look: 10, name: "Save a Plank", idea: "You’d think you take the shortest way to the shards. But you come back up the same way, so if you roll over both planks going down there is nothing left to turn on.", text: () => "The well stays shut until every star shard has been picked up. A wooden plank carries you once, then it drops away."}
];


/* ================= Bloxorium: a rolling-block puzzle =================
   144 levels on the 12 islands of an open world. The levels are made and checked by the tools in tools/bloxorium/ (see its README). */
const SECTIONS = [
  {name: 'First Light', col: '#7cf2ff'},
  {name: 'The Broken Quarry', col: '#ffb05c'},
  {name: 'Titan’s Stair', col: '#c9b8ff'},
  {name: 'Tidegate', col: '#59d9ee'},
  {name: 'Mirror Rift', col: '#d98bff'},
  {name: 'Bridgeworks', col: '#4dd0b8'},
  {name: 'The Split', col: '#ff7ad9'},
  {name: 'Twin Spires', col: '#ff7b86'},
  {name: 'Tower Yard', col: '#a98bff'},
  {name: 'Starfall', col: '#9dff8a'},
  {name: 'Driftwood Quay', col: '#ff9540'},
  {name: 'The Summit', col: '#ffffff'}
];
/* every island has two ideas: the first starts at its level 1, the second at its level 6 (mix = a new combination of ideas you know). The first island is all plain rolling */
const IDEAS = [
  {name: 'Rolling', text: 'Roll the obelisk and stand it upright on the glowing well. Lying down, it needs ground under both of its halves.'},
  {name: 'Rolling', text: 'Stand the obelisk upright on the glowing well. If it arrives lying down, roll it around a little to change which way it faces.'},
  {name: 'Cracked tiles', text: 'Cracked tiles hold the obelisk while it lies down, but break if it stands up on one. And from here on some gaps are full of iron spikes.'},
  {name: 'The stone block', text: 'The yellow block rolls just like the obelisk. Press Space or Tab (or click it) to switch between them. Move it out of the way, or climb over it.'},
  {name: 'The great square', text: 'The great square is four cubes in one. Press Space or Tab (or click it) to switch, then tip it up on its edge, cartwheel it along and lay it flat somewhere it isn’t in your way.'},
  {name: 'Stone steps', text: 'Dark stones are one step high. From standing upright, the obelisk can tip up onto one. Coming down, it has to land flat.'},
  {name: 'Bridges and plates', text: 'A bridge is out while something rests on the plate of the same colour. A square plate with an X only works for a piece standing upright.'},
  {name: 'Sockets', text: 'A socket is a hole two deep. Stand a stone block up in it and it becomes solid floor.'},
  {name: 'The split', text: 'Stand on the ÷ tile and the obelisk splits into two cubes joined by a beam of light. The light goes through blocks, so a single block may pass between the halves. Two wells take both halves at once. One well only takes a whole obelisk: stand on ÷ again to join up.'},
  {name: 'Portals', text: 'Stand upright on a portal and you come out of the other one. Lying across a portal does nothing, and a split obelisk is too long for it: it just walks over.'},
  {name: 'Switches', text: 'Every time a piece touches the diamond switch, the bridges of its colour flip over: in goes out, out goes in. Nobody has to stay on it, but touch it twice and you are back where you began.'},
  {name: 'Backwards bridges', text: 'A bridge with a double rim works backwards: it is there until something rests on the plate of its colour. A dashed outline shows where a missing bridge will be.'},
  {name: 'Over the wells', text: 'Twin wells only take a split obelisk, both halves at once. A whole one doesn’t drop in: it just stands on top, and can walk right over them.'},
  {name: 'Wells and obstacles', text: 'Twin wells again, and now other parts stand between you and them. Find out what has to be ready before you split.', mix: 1},
  {name: 'Two obelisks', text: 'Two obelisks, two wells. ' + PHT('Tap one', 'Press Space or Tab') + ' to switch. They get in each other’s way, they can climb on each other, and the first one home turns its well into floor.'},
  {name: 'Two and a bridge', text: 'Two obelisks that need each other: while one waits on a plate, the way is open for the other. And one lying down is a step for the other.', mix: 1},
  {name: 'The tall pillar', text: 'The yellow pillar is three cubes long, and you can move it too. Stand it in a socket and it stays there for good, one step high. ' + PHT('Tap a piece', 'Press Space or Tab') + ' to switch.'},
  {name: 'Pillar and plates', text: 'The tall pillar meets plates, bridges and blocks. Lying down it is long enough to do more than one job, and it makes a fine staircase.', mix: 1},
  {name: 'Star shards', text: 'The well is sealed until every star shard has been picked up. Any part of the obelisk that touches a shard takes it.'},
  {name: 'Shards and stone', text: 'The shards are still out there, and now the wells are up high. Build your own way up with the yellow blocks, and pick up the shards before you go.', mix: 1},
  {name: 'Loose planks', text: 'A wooden plank carries you once. The moment you leave it, it drops into the clouds, so plan your way back before you set off.'},
  {name: 'Planks and company', text: 'Planks that carry you once, together with shards, stones and wells. The order you do things in is everything.', mix: 1},
  {name: 'The twin', text: 'The other black obelisk is your twin. It rolls when you roll, always the same way. If something blocks it, it waits. If both want the same tile, neither moves. Bring both of them home.'},
  {name: 'The gathering', text: 'Everything you have met comes back, two or three ideas at a time. Ask what each part is for before you roll.', mix: 1}
];
const OPPOSITE = {name: 'The opposite', text: 'The white obelisk is your opposite. When you roll, it rolls the other way. If something blocks it, it waits. If both want the same tile, neither moves. Bring both of them home.'};   // comes right after the twin (levels 136 to 138)
const RAISED = {name: 'Raised ground', text: 'Some wells are up on raised ground, and the obelisk can only climb one cube at a time. If a wall is higher, lay a yellow block down next to it and use it as a step.'};   // levels 33 to 36
const PER = 12, ideaOf = n => n >= 135 && n <= 137 ? OPPOSITE : n >= 32 && n <= 35 ? RAISED : IDEAS[(n / PER | 0) * 2 + (n % PER > 4 ? 1 : 0)];
const isNewIdea = n => n >= PER && (n === 32 || n === 135 || n === 138 || n !== 137 && (n % PER === 0 || n % PER === 5));
const isChallenge = n => n >= PER && (n === 137 || n !== 136 && (n % PER === 4 || n % PER === 11));    // the last one before something new is the hard one
const $ = id => document.getElementById(id);
const cv = $('bx'); let cx = cv.getContext('2d');
const DIRS = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const KEYMAP = {ArrowRight: 'R', d: 'R', ArrowLeft: 'L', a: 'L', ArrowDown: 'D', s: 'D', ArrowUp: 'U', w: 'U'};
const GROUP_COLOR = {a: '#4dd0b8', b: '#ff7aa8', c: '#6aa8ff', d: '#8fd14f'};
const SIDE = 25 * Math.PI / 180;                                          // the view of the classic rolling-block games, measured from pictures (tools/bloxorium/ideas/camera.py): turned 25 degrees, tilted 37, no perspective
let SN = Math.sin(37 * Math.PI / 180), CS = Math.cos(37 * Math.PI / 180);  // camera elevation: 90 would be straight down
const tilt = deg => { SN = Math.sin(deg * Math.PI / 180); CS = Math.cos(deg * Math.PI / 180); };
let YS = Math.sin(.3), YC = Math.cos(.3), LGT = [.45, .25, .85];       // camera turn (chosen per level) and the light, which turns with it
const TH = 0.25;                                                         // tile thickness
let sealV = 0, SF = 0; const goneT = new Map();                           // how closed the lid on the wells is, what the board remembers right now, when each plank dropped
const COLD = 7;                                                         // how far the stone columns reach down: they have melted into the clouds well before that
let CX = 0, CY = 0, DIST = 20, cam = [0, 0, 0];                           // board centre, camera distance, camera position
let SCR = {R: 'R', L: 'L', U: 'U', D: 'D'};                              // screen direction -> board direction, for the current camera
let camAng = 0;
const litOf = n => Math.max(0, n[0] * LGT[0] + n[1] * LGT[1] + n[2] * LGT[2]);
const hAt = (L, x, y) => L && L.up ? upOf(L, x, y) : 0;                     // raised ground (def.up); low stone blocks are drawn as cubes on top

let lvl = 0, def, tile, state, moves, status, anim, pending, vis, fallCell, scale, offX, offY, W, H;
/* progress: which levels are solved, and the fewest moves for each */
const STAYED = {0: 0, 3: 1, 15: 15, 18: 19, 33: 33, 34: 34, 38: 38, 39: 39, 41: 41, 65: 65, 82: 80, 83: 82, 90: 91, 97: 97};      // the save of autumn 2026 -> the hundred-level save
const CARRY = {0: 0, 1: 1, 2: 2, 3: 3, 4: 5, 5: 4, 6: 7, 9: 11, 10: 12, 11: 13, 12: 15, 13: 14, 14: 16, 15: 17, 16: 18, 17: 20, 19: 23, 21: 25, 22: 27, 25: 29, 26: 31, 27: 33, 28: 32, 29: 35, 30: 36, 32: 38, 33: 46, 34: 40, 36: 43, 38: 47, 40: 48, 41: 49, 42: 50, 44: 82, 45: 53, 46: 54, 47: 57, 48: 58, 50: 60, 51: 61, 55: 65, 57: 68, 58: 69, 59: 71, 62: 75, 67: 126, 68: 139, 69: 128, 71: 92, 72: 86, 79: 136, 80: 97, 83: 103, 86: 125, 91: 138};      // the hundred-level save -> now (all numbers from 0)
const REDONE = new Set([15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 32, 33, 34, 36, 37, 38, 39, 40, 41, 43, 44, 46, 47, 51, 59, 63, 65, 66, 68, 82, 85, 87, 90, 95, 96, 97, 98, 100, 101, 102, 103, 104, 106, 107, 113, 115, 116, 119, 123, 130, 138, 140, 143]);      // boards replaced on Dec 27, 2026 because an obstacle on them did not matter: these have to be won again (numbers from 0)
const REDONE2 = new Set([0, 1, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 21, 27, 28, 30, 32, 33, 34]);      // replaced later that day so that every level fits the limits in tools/bloxorium/ (limits in labworker.js)
const REDONE4 = [48, 49, 50, 52, 55, 57, 74, 76];                      // replaced later that day (levels 49, 50, 51, 53, 56, 58, 75, 77; the old 77 is now 75): bxRev 2
const REDONE5 = [133, 134, 135, 139];                                      // repaired on Dec 30, 2026, when two obelisks could no longer grab the same tile (levels 134, 135, 136, 140): the win stays, the fewest moves start over: bxRev 3
const REDONE6 = [36, 60, 61, 65, 70, 96, 97, 99, 100, 108, 132, 133, 134, 135, 136];   // replaced on Dec 30, 2026 (levels 37, 61, 62, 66, 71, 97, 98, 101, 109, 133-137; the old 101 is now 100): bxRev 4
const REDONE7 = [40, 62, 63, 64, 103, 110, 111, 112, 137];                // and once more that day (levels 41, 63, 64, 65, 104, 111, 113, 138; the old 113 is now 112): bxRev 5
const REDONE8 = [104];                                                   // replaced on Dec 31, 2026 (level 105, trial level 59 Doorkeeper): bxRev 6
const GONE9 = [12, 14, 15, 18, 19, 22, 29, 30, 32, 33, 37, 38, 39, 41, 43, 47, 51, 53, 56, 58, 59, 67, 68, 69, 71, 74, 75, 78, 79, 80, 82, 84, 85, 89, 90, 91, 92, 93, 94, 95, 98, 99, 101, 102, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143], MOVE9 = {13: 12, 16: 13, 23: 18, 31: 30, 35: 31, 40: 39, 42: 41, 44: 42, 45: 44, 46: 43, 50: 51, 54: 53, 55: 57, 57: 59, 66: 67, 70: 69, 81: 79, 83: 78, 86: 84, 88: 85, 100: 99, 103: 101, 104: 102};   // the big rework of Dec 31, 2026 (owner's rules for every level after 12, raised ground, big boards on the last three islands): boards that are gone, and where the moved ones went: bxRev 7
const REDONE3 = [72, 73, 77, 127];                                        // replaced on Dec 30, 2026 (levels 73, 74, 78, 128): their old wins are cleared once, see bxRev
let DONE = new Set(), BEST = {};
try {
  const get = k => JSON.parse(localStorage.getItem(k) || 'null');
  const nine = get('bxTrialDone9'), gone = n => REDONE2.has(n) || !nine && REDONE.has(n);
  if (get('bxTrialDone10')){ DONE = new Set(get('bxTrialDone10')); BEST = get('bxTrialBest10') || {}; }
  else if (nine || get('bxTrialDone8')){ DONE = new Set((nine || get('bxTrialDone8')).filter(n => !gone(n))); BEST = get(nine ? 'bxTrialBest9' : 'bxTrialBest8') || {}; for (const k in BEST) if (gone(+k)) delete BEST[k]; for (const k in BEST) if (LEVELS[k] && BEST[k] < LEVELS[k].min) delete BEST[k]; }   // a best from a board that has been replaced since
  else {                                                          // levels were swapped or moved: wins on the ones that stayed come along, wherever they are now
    let d = get('bxTrialDone7'), b = get('bxTrialBest7') || {};
    if (!d){ const six = get('bxTrialDone6'), o = six || get('bxTrialDone5') || [], ob = get(six ? 'bxTrialBest6' : 'bxTrialBest5') || {}; d = []; b = {}; for (const n of o) if (n in STAYED && (six || n < 50)){ d.push(STAYED[n]); b[STAYED[n]] = ob[n]; } }
    for (const n of d) if (n in CARRY && !gone(CARRY[n])){ DONE.add(CARRY[n]); if (b[n]) BEST[CARRY[n]] = b[n]; }
  }
  if (!(get('bxTrialRev') >= 6)){
    const log = get('bxTrialLog') || {}; const was = !(get('bxTrialRev') >= 2) && DONE.has(76), wb = BEST[76];
    for (const n of (get('bxTrialRev') >= 1 ? [] : REDONE3).concat(get('bxTrialRev') >= 2 ? [] : REDONE4)){ DONE.delete(n); delete BEST[n]; delete log[n]; }
    if (was){ DONE.add(74); if (wb) BEST[74] = wb; }
    if (!(get('bxTrialRev') >= 3)) for (const n of REDONE5) delete BEST[n];
    const swap = (list, from, to) => { const w = DONE.has(from), wb = BEST[from]; for (const n of list){ DONE.delete(n); delete BEST[n]; delete log[n]; } if (w){ DONE.add(to); if (wb) BEST[to] = wb; } };   // clears the replaced ones; one level only moved
    if (!(get('bxTrialRev') >= 4)) swap(REDONE6, 100, 99);
    if (!(get('bxTrialRev') >= 5)) swap(REDONE7, 112, 111);
    for (const n of REDONE8){ DONE.delete(n); delete BEST[n]; delete log[n]; }
    for (const [k, v] of [['bxTrialDone10', [...DONE]], ['bxTrialBest10', BEST], ['bxTrialLog', log], ['bxTrialRev', 6]]) localStorage.setItem(k, JSON.stringify(v));
  }
  if (!(get('bxTrialRev') >= 7)){
    const log = get('bxTrialLog') || {}, D2 = new Set(), B2 = {}, L2 = {}, to = n => GONE9.includes(+n) ? -1 : MOVE9[n] ?? +n;
    for (const n of DONE) if (to(n) >= 0) D2.add(to(n)); for (const n in BEST) if (to(n) >= 0) B2[to(n)] = BEST[n]; for (const n in log) if (to(n) >= 0) L2[to(n)] = log[n];
    DONE = D2; BEST = B2; for (const [k, v] of [['bxTrialDone10', [...DONE]], ['bxTrialBest10', BEST], ['bxTrialLog', L2], ['bxTrialRev', 7]]) localStorage.setItem(k, JSON.stringify(v));
  }
  lvl = +localStorage.getItem('bxTrialLevel') || 0;
} catch (e) {}
if (!(lvl >= 0 && lvl < LEVELS.length)) lvl = 0;
/* the daily puzzle: its own set of boards (js/bloxorium-daily.js), gentle on Mondays and hard on Sundays, picked by the date. BXDAYS remembers your fewest moves per day */
let ENDED = false; try { ENDED = localStorage.getItem('bxTrialEnded') === '1'; } catch (e) {}
let BXDAYS = {}; try { BXDAYS = JSON.parse(localStorage.getItem('bxTrialDays') || '{}'); } catch (e) {}
let DAILY = null;
function today(){ const no = PA.day(), wd = no % 7, L = BX_DAILY[(no % BX_DAILY.length + BX_DAILY.length) % BX_DAILY.length]; if (!DAILY || DAILY.no !== no) DAILY = {no, def: L, mood: ['A gentle Monday', 'Tuesday stroll', 'Midweek puzzle', 'Thursday twist', 'Friday test', 'Tough Saturday', 'Sunday challenge'][wd], date: new Date().toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'})}; return DAILY; }
const dayBest = () => BXDAYS[PA.day()] || 0;
function dayWon(m){                                                          // saves today's result and says how many days in a row you have played
  if (window.TL_DONE) TL_DONE();
  const n = DAILY.no; BXDAYS[n] = Math.min(BXDAYS[n] || 1e9, m); try { localStorage.setItem('bxTrialDays', JSON.stringify(BXDAYS)); } catch (e) {} let s = 0; while (BXDAYS[n - s]) s++; return s;
}
const PARTS = [['F', 'cracked tiles'], ['h', 'a stone block'], ['Q', 'the great square'], ['H', 'the tall pillar'], ['#', 'stone steps'], ['O', 'sockets'], ['T', 'the split'], ['P', 'portals'], ['W', 'loose planks'], ['*', 'star shards'], ['N', 'a twin'], ['M', 'an echo'], ['uv', 'switches'], ['AB', 'backwards bridges'], ['abcd', 'bridges']];
const partsOfDef = d => { const s = d.rows.join(''), o = PARTS.filter(p => [...p[0]].some(c => s.includes(c))).map(p => p[1]); if (d.up) o.push('raised ground'); return o.length ? o.join(', ') : 'just you and the tiles'; };
const newLit = new Set();                                         // solved since the map was last open: these turn gold in front of you
function saveProgress(){ try { if (lvl < 0) return; localStorage.setItem('bxTrialDone10', JSON.stringify([...DONE])); localStorage.setItem('bxTrialBest10', JSON.stringify(BEST)); localStorage.setItem('bxTrialLevel', lvl); } catch (e) {} }

/* @@RULES-START: pure game rules, shared with the level generator (.preview/gw.js loads this part) */
/* Tiles: ' ' nothing, '.' stone, 'G' goal pit (an obelisk standing on it drops in, then it is floor), 'F' cracked (breaks under anything standing upright),
   '#' a low stone block (one cube high, you can climb onto it), 'O' socket: a hole two deep (a block standing in it plugs it level with the floor),
   '1'-'4' plates (anything resting on one holds it down), 'X','Y' heavy plates (only an upright piece holds one down),
   'a'-'d' bridges (out while a matching plate is held: 1/X -> a, 2/Y -> b, 3 -> c, 4 -> d; letters in def.open work the other way round),
   'T' split tile (an obelisk standing on it splits into two cubes with a gap between them; standing on it again joins them).
   '^' spikes: for the rules the same as nothing (whatever comes down on one breaks). Only written where they really stand in the way: see spiked() in tools/bloxorium/labworker.js.
   'P' portals, always two: a 1x1x2 piece standing on one is carried to the other (nothing happens while something is on the other one).
   'A','B' bridges that start out: they work the other way round from 'a','b' (in while those are out).
   'u','v' switches: every time a piece comes down on one, the 'a' (or 'b') bridges flip over and stay that way.
   'W' a wooden plank: it carries a piece once and drops away as soon as the piece leaves it.
   '*' a star shard: any piece picks it up by touching it. The pits stay sealed (plain floor) until every shard is taken.
   Twin wells (two pits, one obelisk): a whole obelisk stays standing on top (nothing is drawn over the hole: the owner didn't want the blue bars); only the two halves of a split one, lying over both, go through.
   Pieces (all start upright): 'S' the obelisk (1x1x2, must reach a pit), 'h' a stone block (1x1x2, same size, no goal), 'r' a split obelisk (cube, gap, cube),
   'H' the tall pillar (1x1x3, no goal), 'M' the echo: an obelisk that rolls together with 'S', always the opposite way, until one of them is home. 'N' the twin: the same, but it rolls the same way.
   Raised ground: `up` next to `rows` has a digit per tile, how many cubes higher it is. One cube is a step (tip up from standing); two need a stone block or pillar lying beside them.
   What the board remembers is kept in st.f: bits 0-3 filled pits, 4-7 switches, 8 and up planks that are gone and shards that are taken (L.mem).
   Physics: a piece rolls over its bottom edge. It can tip up onto something one cube higher only from standing upright.
   Classic rule: every bottom cube must have something right under it at the same height (a split obelisk needs both end cubes; its gap may be over nothing).
   If any bottom cube is unsupported, the piece tips over and falls.
   A piece with something resting on top of it can't move.
   'Q' the great square: 2x2x1, starts lying flat ('Q' marks its top left cell, the other three cells are ordinary tiles). It rolls like everything else:
   flat -> up on its edge (2 tiles, 2 high) -> flat again, or cartwheels along on its edge. It never climbs. Orientation 0 = flat, 1 = on edge along x, 2 = on edge along y.
   An obelisk that ends up standing in an empty socket breaks (it used to get stuck in there for good). */
const K = (x, y) => x + ',' + y;
const DIRV = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const LEN = {n: 2, w: 2, o: 2, h: 2, r: 3, c: 1, q: 2, l: 3, m: 2};          // 'c' = the single cube you roll around the world map
const PLATE = {'1': 1, '2': 2, '3': 4, '4': 8, X: 1, Y: 2};
const NOFLOOR = -99;
const HERO = t => t !== 'h' && t !== 'q' && t !== 'l';      // the pieces that have to go down a pit
const upright = q => q[0] === 'q' ? q[1] !== 0 : q[1] === 0;
function rollP(n, o, x, y, d, t){
  if (t === 'q'){                                                // the great square
    const [dx, dy] = DIRV[d];
    if (o === 0) return dx ? [2, dx > 0 ? x + 2 : x - 1, y] : [1, x, dy > 0 ? y + 2 : y - 1];
    if (o === 1) return dx ? [1, x + 2 * dx, y] : [0, x, dy > 0 ? y + 1 : y - 2];
    return dy ? [2, x, y + 2 * dy] : [0, dx > 0 ? x + 1 : x - 2, y];
  }
  if (n === 1) return [0, x + DIRV[d][0], y + DIRV[d][1]];      // a cube just rolls one square
  if (o === 0) return d === 'R' ? [1, x + 1, y] : d === 'L' ? [1, x - n, y] : d === 'D' ? [2, x, y + 1] : [2, x, y - n];
  if (o === 1) return d === 'R' ? [0, x + n, y] : d === 'L' ? [0, x - 1, y] : d === 'D' ? [1, x, y + 1] : [1, x, y - 1];
  return d === 'D' ? [0, x, y + n] : d === 'U' ? [0, x, y - 1] : d === 'R' ? [2, x + 1, y] : [2, x - 1, y];
}
/* the solid cubes of a piece [type, orientation, x, y, z]: a split obelisk has no cube in its middle */
function vox(t, o, x, y, z){
  if (t === 'q') return o === 0 ? [[x, y, z], [x + 1, y, z], [x, y + 1, z], [x + 1, y + 1, z]] : o === 1 ? [[x, y, z], [x + 1, y, z], [x, y, z + 1], [x + 1, y, z + 1]] : [[x, y, z], [x, y + 1, z], [x, y, z + 1], [x, y + 1, z + 1]];
  const n = LEN[t], out = [];
  for (let i = 0; i < n; i++){
    if (t === 'r' && i === 1) continue;
    out.push(o === 0 ? [x, y, z + i] : o === 1 ? [x + i, y, z] : [x, y + i, z]);
  }
  return out;
}
/* the cells the piece rests on (its bottom cubes) */
const bottoms = (t, o, x, y, z) => t === 'q' ? (o === 0 ? vox(t, o, x, y, z) : vox(t, o, x, y, z).slice(0, 2)) : o === 0 ? [[x, y, z]] : vox(t, o, x, y, z);
function compile(def){
  const L = {tile: new Map(), start: [], open: 0, up: new Map()};                    // up: how high the ground is in a cell (def.up, digits under the rows); only what is above 0
  let id = 0;
  def.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ' ') return; const h = +(def.up && def.up[y] && def.up[y][x]) || 0; if (h) L.up.set(K(x, y), h);
    const pc = {S: 'o', M: 'm', r: 'r', h: 'h', H: 'l', Q: 'q', N: 'w', s: 'n'}[ch];
    if (pc){ L.start.push([pc, 0, x, y, h, id++]); ch = '.'; }
    if (ch === 'L'){ L.long = true; ch = 'G'; } if (ch === 'g'){ L.white = K(x, y); ch = 'G'; }
    L.tile.set(K(x, y), ch);
  }));
  L.start.sort((a, b) => HERO(b[0]) - HERO(a[0]) || a[5] - b[5]);          // the obelisks first, then the stone blocks
  L.pits = [...L.tile].filter(e => e[1] === 'G').map(e => e[0]);
  L.ports = [...L.tile].filter(e => e[1] === 'P').map(e => e[0].split(',').map(Number));
  L.mem = new Map(); L.stars = 0; for (const [k, ch] of L.tile) if (ch === 'W' || ch === '*' || ch === 'U'){ const b = 1 << (8 + L.mem.size); L.mem.set(k, b); if (ch === '*') L.stars |= b; }
  L.gone = new Map([...L.mem].map(([k, b]) => [k, b >> 4]));               // the same bits as bridgeBits hands them on
  L.twin = L.pits.length === 2 && L.start.filter(q => HERO(q[0])).length === 1;
  L.open = [...(def.open || '')].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  L.H = def.rows.length; L.W = Math.max(...def.rows.map(r => r.length));
  return L;
}
const initial = L => ({p: L.start.map(q => q.slice()), f: 0});
const cloneSt = st => ({p: st.p.map(q => q.slice()), f: st.f});
/* the top of the ground in a cell (a filled pit is floor; a closed bridge is nothing) */
const upOf = (L, x, y) => L.up.get(K(x, y)) || 0;
function groundTop(L, b, x, y){
  const ch = L.tile.get(K(x, y)), u = L.up.size ? upOf(L, x, y) : 0;
  if (ch === undefined || ch === '^') return NOFLOOR;
  if (ch === 'W') return b & L.gone.get(K(x, y)) ? NOFLOOR : u;
  if (ch === 'A' || ch === 'B') return (b >> (ch.charCodeAt(0) - 65)) & 1 ? NOFLOOR : u;
  if (ch >= 'a' && ch <= 'd') return (b >> (ch.charCodeAt(0) - 97)) & 1 ? u : NOFLOOR;
  return ch === '#' ? 1 : ch === 'O' ? u - 2 : u;
}
/* which bridges are out: plates are held by pieces resting right on them, switches remember (f). Above bit 3: the planks that are gone */
function bridgeBits(L, p, f = 0){
  let b = 0;
  for (const q of p){
    for (const c of bottoms(q[0], q[1], q[2], q[3], 0)){
      if (upOf(L, c[0], c[1]) !== q[4]) continue;
      const ch = L.tile.get(K(c[0], c[1]));
      if (ch >= '1' && ch <= '4') b |= PLATE[ch]; else if ((ch === 'X' || ch === 'Y') && upright(q)) b |= PLATE[ch];
    }
  }
  return (b ^ L.open ^ (f >> 4 & 15)) | (f >> 8) << 4;
}
const sealed = (L, f) => (f & L.stars) !== L.stars;
const K3 = (x, y, z) => x + ',' + y + ',' + z;
function occOf(p, skip){ const s = new Set(); for (let j = 0; j < p.length; j++){ if (j === skip) continue; const q = p[j]; for (const v of vox(q[0], q[1], q[2], q[3], q[4])) s.add(K3(v[0], v[1], v[2])); } return s; }
/* where a piece comes to rest: the height all its bottom cubes are supported at, or NOFLOOR (it falls) */
function restH(L, b, occ, t, o, x, y, z){
  let H = NOFLOOR, ok = true;
  const hs = bottoms(t, o, x, y, z).map(c => below(L, b, occ, c[0], c[1], z));
  for (const h of hs) H = Math.max(H, h);
  if (H === NOFLOOR || hs.some(h => h !== H)) return NOFLOOR;
  return H;
}
/* the highest thing under (x, y) at or below height z: ground, or the top of a piece's cube */
function below(L, b, occ, x, y, z){
  const g = groundTop(L, b, x, y);
  for (let h = z - 1; h >= Math.max(g, -3); h--) if (occ.has(K3(x, y, h))) return h + 1;
  return g;
}
/* the cubes a piece would fill after rolling, as if its partner were not there; null when it can't roll or falls */
function aim(L, st, q, d, other){
  const [t, o, x, y, z] = q, b = bridgeBits(L, st.p, st.f), occ = occOf(st.p.filter(w => w !== q && w !== other)), r = rollP(LEN[t], o, x, y, d, t);
  const hit = zz => vox(t, r[0], r[1], r[2], zz).some(v => occ.has(K3(v[0], v[1], v[2])) || v[2] < groundTop(L, b, v[0], v[1]));
  let nz = z; if (hit(z)){ if (o !== 0 || hit(z + 1)) return null; nz = z + 1; }
  const H = restH(L, b, occ, t, r[0], r[1], r[2], nz); return H < 0 ? null : vox(t, r[0], r[1], r[2], H).map(v => K3(v[0], v[1], v[2]));
}
/* would the obelisk and its echo come down on the same tile? then neither of them may move */
function clash(L, st, d){
  const e = st.p.find(w => w[0] === 'm' || w[0] === 'w'), s = st.p.find(w => w[0] === 'o'); if (!e || !s) return false;
  const opp = e[0] === 'w' ? d : {U: 'D', D: 'U', L: 'R', R: 'L'}[d], A = aim(L, st, s, d, e), B = aim(L, st, e, opp, s); return !!(A && B && A.some(v => B.includes(v)));
}
/* one move: the obelisk and its echo roll together, one after the other in the rules, at the same time on screen (steps). If both would come down on the same tile, neither of them moves */
function move(L, st, i, d){
  const q = st.p[i]; if (!q) return null;
  const e = st.p.find(w => w[0] === 'm' || w[0] === 'w'), s = st.p.find(w => w[0] === 'o'); if (!e || !s || q !== s && q !== e) return roll1(L, st, i, d);
  if (q === e) return null;                                                // you steer the obelisk, the echo follows
  const opp = e[0] === 'w' ? d : {U: 'D', D: 'U', L: 'R', R: 'L'}[d], go = (t, id, dd) => { const n = t.p.findIndex(w => w[5] === id); return n < 0 ? null : roll1(L, t, n, dd); }, steps = [];
  if (clash(L, st, d)) return null;
  let cur = st; const run = (id, dd) => { const r = go(cur, id, dd); if (!r) return false; steps.push({who: id, d: dd, res: r, from: cur}); cur = r.st; return r.kind; };
  let a = run(s[5], d); if (a !== 'fall'){ const b = run(e[5], opp); if (!a && b && b !== 'fall') run(s[5], d); }   // blocked by the echo? then it may go first
  if (!steps.length) return null; const z = steps[steps.length - 1].res;
  return {...z, steps};
}
/* one roll of piece i. null: blocked (nothing happens). Otherwise {kind: 'ok'|'fall'|'win', st, who (piece id), ...events} */
function roll1(L, st, i, d){
  const q = st.p[i]; if (!q) return null;
  const [t, o, x, y, z, id] = q, b0 = bridgeBits(L, st.p, st.f), occ = occOf(st.p, i);
  if (z < 0) return null;                                                   // what stands in a socket stays there for good, the tall pillar too
  for (const v of vox(t, o, x, y, z)) if (occ.has(K3(v[0], v[1], v[2] + 1))) return null;   // something is resting on it
  const r = rollP(LEN[t], o, x, y, d, t);
  const hit = zz => vox(t, r[0], r[1], r[2], zz).some(v => occ.has(K3(v[0], v[1], v[2])) || v[2] < groundTop(L, b0, v[0], v[1]));
  let nz = z;
  if (hit(z)){
    if (o !== 0 || t === 'q' || hit(z + 1)) return null;                         // only an upright piece can tip up onto a step one cube high
    nz = z + 1;
  }
  let H = restH(L, b0, occ, t, r[0], r[1], r[2], nz);
  if (H < 0 && HERO(t)) H = NOFLOOR;                               // an obelisk doesn't fit in a socket: it breaks
  const p = st.p.slice(), ev = {who: id, nz, rest: H};
  let f = st.f;
  if (H === NOFLOOR){ p[i] = [t, r[0], r[1], r[2], nz, id]; return {kind: 'fall', st: {p, f}, ...ev}; }
  let nq = [t, r[0], r[1], r[2], H, id];
  p[i] = nq;
  if (H !== nz) ev.drop = nz - H;
  for (const c of bottoms(t, o, x, y, 0)){ const k = K(c[0], c[1]); if (L.tile.get(k) === 'W' && upOf(L, c[0], c[1]) === z) f |= L.mem.get(k); }   // the plank it stood on drops away
  /* what it landed on */
  const onGround = c => groundTop(L, b0, c[0], c[1]) === H && !occ.has(K3(c[0], c[1], H - 1));
  const bt = bottoms(t, nq[1], nq[2], nq[3], H).filter(onGround), up = nq[1] === 0 && t !== 'q';
  if (t === 'q' && nq[1]){ const c = bt.find(c => L.tile.get(K(c[0], c[1])) === 'F'); if (c) return {kind: 'fall', st: {p, f}, ...ev, fragile: [c[0], c[1]]}; }   // on its edge it is as heavy per tile as a standing obelisk
  for (const c of bt){
    const k = K(c[0], c[1]), ch = L.tile.get(k);
    if (ch === '*' && !(f & L.mem.get(k))){ f |= L.mem.get(k); (ev.star = ev.star || []).push(c); if (!sealed(L, f)) ev.unseal = true; }
    else if (ch === 'U'){ if (!(f & L.mem.get(k))){ f |= L.mem.get(k); f ^= 16; ev.sw = true; } }
    else if (ch === 'u' || ch === 'v'){ f ^= ch === 'u' ? 16 : 32; ev.sw = true; }
  }
  if (up && bt.length){
    const k = K(nq[2], nq[3]), ch = L.tile.get(k);
    if (ch === 'F') return {kind: 'fall', st: {p, f}, ...ev, fragile: [nq[2], nq[3]]};
    if (ch === 'G' && !pitFull(L, f, k) && !sealed(L, f) && !L.twin && (!L.white || (t === 'n') === (k === L.white))){
      if (t !== 'o' && t !== 'm' && t !== 'w' && t !== 'n') return null;                      // only an obelisk fits down a pit
      p.splice(i, 1); ev.home = [[nq[2], nq[3]]]; f |= 1 << L.pits.indexOf(k);
    } else if (ch === 'P' && t !== 'r' && L.ports.length === 2){
      const [px, py] = L.ports.find(c => c[0] !== nq[2] || c[1] !== nq[3]);
      const pz = upOf(L, px, py); if (!occ.has(K3(px, py, pz)) && !occ.has(K3(px, py, pz + 1))){ p[i] = [t, 0, px, py, pz, id]; ev.port = [px, py]; }
    } else if (ch === 'T' && (t === 'o' || t === 'r')){
      if (t === 'o' && !occ.has(K3(nq[2], nq[3], H + 2))){ p[i] = ['r', 0, nq[2], nq[3], H, id]; ev.flip = 'split'; }
      else if (t === 'r'){ p[i] = ['o', 0, nq[2], nq[3], H, id]; ev.flip = 'join'; }
    }
  }
  if ((t === 'r' || t === 'o' && L.long) && nq[1] && bt.length === 2 && !sealed(L, f)){                          // both halves over two pits: they drop in together
    const ks = bt.map(c => K(c[0], c[1]));
    if (ks.every(k => L.tile.get(k) === 'G' && !pitFull(L, f, k))){ p.splice(i, 1); ev.home = bt.map(c => [c[0], c[1]]); ks.forEach(k => f |= 1 << L.pits.indexOf(k)); }
  }
  /* bridges may have moved: anything left with nothing under it falls */
  const ns = {p, f}, b1 = bridgeBits(L, p, f);
  if (b1 !== b0){
    for (let j = 0; j < p.length; j++){
      const w = p[j], oc = occOf(p, j);
      const h = restH(L, b1, oc, w[0], w[1], w[2], w[3], w[4]);
      if (h !== w[4]) return {kind: 'fall', st: ns, ...ev, who: w[5]};
    }
  }
  return {kind: p.some(w => HERO(w[0])) ? 'ok' : 'win', st: ns, ...ev};
}
/* pits: a filled one is plain floor (the obelisk's top is level with the floor) */
const pitFull = (L, f, k) => (f >> L.pits.indexOf(k)) & 1;
function stKey(st){
  const a = []; for (const q of st.p) a.push(q[0] + q[1] + q[2] + ',' + q[3] + ',' + q[4]);
  return a.sort().join(';') + '|' + st.f;
}
/* breadth-first search: the fewest moves to win (choosing which piece to move is free) */
function solve(L, limit = 3e6){
  const s0 = initial(L), seen = new Map([[stKey(s0), null]]), q = [s0]; let head = 0;
  while (head < q.length){
    const st = q[head++], k = stKey(st);
    for (let i = 0; i < st.p.length; i++) for (const d of 'UDLR'){
      const r = move(L, st, i, d); if (!r || r.kind === 'fall') continue;
      const k2 = stKey(r.st); if (seen.has(k2)) continue;
      seen.set(k2, [k, st.p[i][5], d]);
      if (r.kind === 'win'){
        const path = []; let c = k2; while (seen.get(c)){ const [pk, w, dd] = seen.get(c); path.unshift([w, dd]); c = pk; }
        return {len: path.length, path, states: seen.size};
      }
      if (seen.size > limit) return {len: -1, states: seen.size, capped: true};
      q.push(r.st);
    }
  }
  return {len: -1, states: seen.size};
}
/* @@RULES-END */

/* ---------- 3D helpers ---------- */
let ZT = 0;                                                                // the height of the tile top being decorated
const PT = (X, Y, Z) => P3(X, Y, Z + ZT);
function P3(X, Y, Z){
  const px = X - CX, py = Y - CY;
  const u = px * YC + py * YS, dy = -px * YS + py * YC;          // turn the board, then tilt the camera down onto it
  const v = dy * SN - Z * CS, w = dy * CS + Z * SN, f = DIST / (DIST - w);
  return [offX + u * f * scale, offY + v * f * scale];
}
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function shade(hex, n, extra = 1){
  const f = .5 + .5 * litOf(n);
  const [r, g, b] = hexRGB(hex).map(v => Math.min(255, Math.round(v * f * extra)));
  return `rgb(${r},${g},${b})`;
}
function polygon(pts, fill, stroke, alpha = 1){
  cx.globalAlpha = alpha; cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath();
  if (fill){ cx.fillStyle = fill; cx.fill(); }
  if (stroke){ cx.strokeStyle = stroke; cx.lineWidth = 1.2; cx.lineJoin = 'round'; cx.stroke(); }
  cx.globalAlpha = 1;
}
const FACES = [[[1, 3, 7, 5], [1, 0, 0]], [[0, 4, 6, 2], [-1, 0, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[4, 5, 7, 6], [0, 0, 1]], [[0, 2, 3, 1], [0, 0, -1]]];
const boxVerts = b => { const v = []; for (let i = 0; i < 8; i++) v.push([i & 1 ? b[3] : b[0], i & 2 ? b[4] : b[1], i & 4 ? b[5] : b[2]]); return v; };
function rotPoint(p, b, d, th, vec){
  const [dx, dy] = DIRS[d]; const px = dx > 0 ? b[3] : dx < 0 ? b[0] : 0, py = dy > 0 ? b[4] : dy < 0 ? b[1] : 0;
  const z0 = vec ? 0 : b[2], along = vec ? p[0] * dx + p[1] * dy : (p[0] - px) * dx + (p[1] - py) * dy, z = p[2] - z0;   // it tips over its bottom edge
  const a2 = along * Math.cos(th) + z * Math.sin(th), z2 = -along * Math.sin(th) + z * Math.cos(th);
  return [p[0] + (a2 - along) * dx, p[1] + (a2 - along) * dy, z2 + z0];
}
/* ---------- the block: a pitch-black body with an iridescent sheen that ripples over every face ---------- */
let frameNow = 0;
const loadImg = src => { const i = new Image(); i.src = src; return i; };
const IMG = {cracks: loadImg('img/cracks.webp'), marble: loadImg('img/marble.webp'), gold: loadImg('img/gold.webp'), clouds: loadImg('img/clouds.jpg')};
const ready = im => im && im.complete && im.naturalWidth > 0;
function greyed(src){                                                        // the beige cracked-stone picture, turned marble grey
  const c = document.createElement('canvas'); c.width = src.naturalWidth || src.width; c.height = src.naturalHeight || src.height;
  const g = c.getContext('2d'); g.filter = 'grayscale(1) brightness(.8)'; g.drawImage(src, 0, 0);
  g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(214,216,220)'; g.fillRect(0, 0, c.width, c.height); return c;
}
let CRACKS = null;
const cracksImg = () => CRACKS || (ready(IMG.cracks) ? (CRACKS = greyed(IMG.cracks)) : null);

/* iridescent colour: the hue flows across the block's edges and slowly shifts with time */
const hueAt = p => ((p[0] * 47 + p[1] * 61 + p[2] * 83 + frameNow * .012) % 360 + 360) % 360;
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/* every few seconds a faint rainbow ripple spreads slowly across one of the block's faces */
const ripples = []; let nextRipple = 0;
function updateRipples(now){
  if (now > nextRipple){ ripples.push({k: Math.floor(Math.random() * 6), u: .2 + Math.random() * .6, v: .2 + Math.random() * .6, t0: now, dur: 4200}); nextRipple = now + 1600 + Math.random() * 3200; }
  while (ripples.length && now - ripples[0].t0 > ripples[0].dur) ripples.shift();
}
function rippleFace(f, a){
  for (const r of ripples){
    if (r.k !== f.k) continue;
    const t = (frameNow - r.t0) / r.dur; if (t < 0 || t > 1) continue;
    const L1 = dist3(f.vs[1], f.vs[0]), L3 = dist3(f.vs[3], f.vs[0]), p = f.pts;
    if (L1 < .05 || L3 < .05) continue;
    cx.save(); pathOf(p); cx.clip();
    cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]); cx.scale(1 / L1, 1 / L3);   // units are now block units on this face
    const R = .12 + ease(t) * 1.7, fade = Math.sin(t * Math.PI), cxu = r.u * L1, cyu = r.v * L3;
    [[300, 0], [200, .1], [55, .2]].forEach(([h, off]) => {
      const rr = R - off; if (rr <= 0) return;
      cx.beginPath(); cx.arc(cxu, cyu, rr, 0, 7);
      cx.strokeStyle = `hsla(${(h + frameNow * .02) % 360},100%,68%,${.07 * fade * a})`; cx.lineWidth = .2; cx.stroke();
      cx.strokeStyle = `hsla(${(h + frameNow * .02) % 360},100%,72%,${.2 * fade * a})`; cx.lineWidth = .055; cx.stroke();
    });
    cx.restore();
  }
}
function boxGeom(b, opt){                                                   // the eight corners as drawn: shrunk, tipping, lifted or falling
  const {d, th = 0, dz = 0, scaleIn = 1} = opt;
  let verts = boxVerts(b);
  if (scaleIn !== 1){ const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; verts = verts.map(v => [c[0] + (v[0] - c[0]) * scaleIn, c[1] + (v[1] - c[1]) * scaleIn, c[2] + (v[2] - c[2]) * scaleIn]); }
  if (th) verts = verts.map(v => rotPoint(v, opt.pivot || b, d, th, false));   // a split obelisk's cubes all tip over the whole piece's edge
  return verts.map(v => [v[0], v[1], v[2] + dz]);
}
function vertsBox(vs){ const r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; vs.forEach(v => { for (let i = 0; i < 3; i++){ r[i] = Math.min(r[i], v[i]); r[i + 3] = Math.max(r[i + 3], v[i]); } }); return r; }
/* when you switch to a piece it lights up for a few seconds: hl goes 1 -> 0 */
function drawBox(b, color, opt = {}){
  const {d, th = 0, alpha = 1, dim = false} = opt, hl = opt.hl || 0;
  const verts = boxGeom(b, opt);
  const faces = FACES.map(([idx, n], k) => {
    const nn = th ? rotPoint(n, b, d, th, true) : n;
    const vs = idx.map(i => verts[i]); const c = vs.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4, a[2] + v[2] / 4], [0, 0, 0]);
    const to = [cam[0] - c[0], cam[1] - c[1], cam[2] - c[2]];
    return {k, idx, vs, nn, pts: vs.map(v => P3(v[0], v[1], v[2])), facing: nn[0] * to[0] + nn[1] * to[1] + nn[2] * to[2], depth: -(to[0] * to[0] + to[1] * to[1] + to[2] * to[2])};
  }).filter(f => f.facing > 1e-6).sort((p, q) => p.depth - q.depth);
  const mul = dim ? .55 : 1;
  cx.save(); cx.globalAlpha = alpha;
  if (opt.style){ stoneBox(faces, verts, b, opt); cx.restore(); return; }
  if (!opt.ghost) faces.forEach(f => {                                                     // pitch black faces, a hair lighter on top so the shape still reads
    const lit = litOf(f.nn), v = 3 + 9 * lit | 0, w = 178 + 74 * lit | 0;
    polygon(f.pts, opt.blue ? `rgb(${20 + 30 * lit | 0},${66 + 74 * lit | 0},${150 + 100 * lit | 0})` : opt.pearl ? `rgb(${w - 6},${w - 3},${w + 3})` : `rgb(${v},${v},${v + 3})`, null, alpha);      // the echo is pearl white
    rippleFace(f, alpha * mul);
    if (hl > 0) scanFace(f, hl * alpha);
  });
  const seen = new Set(), edges = [];                                       // each visible edge once, so shared edges aren't drawn twice
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j);
    if (!seen.has(id)){ seen.add(id); edges.push([verts[i], verts[j]]); }
  }));
  cx.lineCap = 'round';
  const line = (a3, b3, L, wd, a) => {
    const a2 = P3(a3[0], a3[1], a3[2]), b2 = P3(b3[0], b3[1], b3[2]), m3 = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
    const g = cx.createLinearGradient(a2[0], a2[1], b2[0], b2[1]);
    g.addColorStop(0, `hsl(${hueAt(a3)},100%,${L}%)`); g.addColorStop(.5, `hsl(${hueAt(m3)},100%,${L}%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,${L}%)`);
    if (opt.pearl) wd *= 1.5;
    cx.globalAlpha = a; cx.strokeStyle = g; cx.lineWidth = wd;
    cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); cx.stroke();
  };
  if (hl > 0 && !opt.ghost){                                               // a soft neon bloom along the edges while it is lit up
    cx.save(); cx.shadowBlur = 16 * hl; cx.shadowColor = `hsla(${(frameNow * .05) % 360},100%,65%,${hl})`;
    edges.forEach(([a3, b3]) => line(a3, b3, 70, 3.2, .55 * hl * alpha));
    cx.restore();
  }
  cx.lineCap = 'butt';
  edges.forEach(([a3, b3]) => line(a3, b3, 62 + 18 * hl, 1.3 + 1.1 * hl, alpha * mul * (opt.ghost ? .3 : 1)));   // one thin, crisp iridescent line per edge
  cx.restore();
}
/* a band of light sweeping up a face, while the piece is lit up */
function scanFace(f, a){
  const p = f.pts, up = f.nn[2] > .5;
  const u = ((frameNow / 1100) % 1), A = up ? p[0] : p[3], B = up ? p[2] : p[0];      // side faces: bottom to top; the top: corner to corner
  const g = cx.createLinearGradient(A[0], A[1], B[0], B[1]), w = .16;
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(Math.max(0, u - w), 'rgba(160,230,255,0)'); g.addColorStop(u, `rgba(190,240,255,${.22 * a})`); g.addColorStop(Math.min(1, u + w), 'rgba(160,230,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  polygon(p, g); polygon(p, `rgba(120,200,255,${.06 * a})`);
}
/* the split obelisk's two cubes are held together by a beam of light across the gap */
function drawBeam(a3, b3, alpha, hl){
  const a = P3(...a3), b = P3(...b3), m = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
  const pulse = .5 + .5 * Math.sin(frameNow / 260);
  const g = cx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, `hsl(${hueAt(a3)},100%,70%)`); g.addColorStop(.5, `hsl(${hueAt(m)},100%,${78 + 10 * pulse}%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,70%)`);
  cx.save(); cx.lineCap = 'round';
  cx.shadowColor = `hsl(${hueAt(m)},100%,60%)`; cx.shadowBlur = 12 + 6 * hl;
  cx.globalAlpha = alpha * (.35 + .15 * pulse); cx.strokeStyle = g; cx.lineWidth = scale * .16; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  cx.shadowBlur = 0; cx.globalAlpha = alpha * .95; cx.lineWidth = Math.max(1.5, scale * .035); cx.strokeStyle = '#fff'; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  cx.restore();
}

/* stone pieces: pale cream marble cubes with thin gold edges (you can move these),
   and dark grey marble pillars (these never move) */
function stoneBox(faces, verts, b, opt){
  const {alpha = 1, style} = opt, pillar = style === 'pillar', hl = opt.hl || 0, sel = hl > 0;
  const seed = [Math.floor(opt.seedX ?? b[0]), Math.floor(opt.seedY ?? b[1])];
  faces.forEach(f => {
    const p = f.pts, lit = litOf(f.nn);
    polygon(p, pillar ? '#6e6f74' : '#f4e694', null, alpha);
    if (ready(IMG.marble)){
      const m = marbleCrop(seed[0], seed[1], 40 + f.k);
      cx.save(); cx.globalAlpha = alpha; pathOf(p); cx.clip();
      cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]);
      cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); cx.restore();
    }
    if (pillar) polygon(p, '#000', null, alpha * (.62 - .4 * lit));
    else { polygon(p, 'rgba(255,238,150,.8)', null, alpha); polygon(p, '#4a3a08', null, alpha * (.3 - .3 * lit)); }
    if (opt.slab) slabMarks(f, alpha, sel);
  });
  const seen = new Set();
  cx.lineCap = 'round';
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j); if (seen.has(id)) return; seen.add(id);
    const a2 = P3(...verts[i]), b2 = P3(...verts[j]);
    cx.globalAlpha = alpha; cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]);
    if (pillar){ cx.strokeStyle = 'rgba(28,30,36,.9)'; cx.lineWidth = 1.3; cx.shadowBlur = 0; }
    else { cx.strokeStyle = sel ? `rgb(255,${200 + 30 * hl | 0},${46 + 110 * hl | 0})` : '#a8872a'; cx.lineWidth = 1.5 + 1.2 * hl; cx.shadowColor = sel ? `rgba(255,210,90,${.95 * hl})` : 'transparent'; cx.shadowBlur = 14 * hl; }
    cx.stroke(); cx.shadowBlur = 0;
  }));
}

/* the great square shows it is made of four cubes: seams across its faces and a gold ring where they meet */
function slabMarks(f, alpha, sel){
  const v = f.vs, at = (a, b) => { const l = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t), m = l(l(v[0], v[1], a), l(v[3], v[2], a), b); return P3(...m); };
  const w = dist3(v[0], v[1]) > 1.5, h = dist3(v[0], v[3]) > 1.5, seg = (a, b) => { cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); };
  cx.save(); cx.globalAlpha = alpha; cx.lineCap = 'butt';
  for (const [col, wd, off] of [['rgba(70,48,14,.75)', 2.4, 0], ['rgba(255,246,220,.5)', 1, .012]]){ cx.strokeStyle = col; cx.lineWidth = wd; if (w) seg(at(.5 + off, 0), at(.5 + off, 1)); if (h) seg(at(0, .5 + off), at(1, .5 + off)); }
  if (w && h){
    const ring = r => { const p = []; for (let i = 0; i < 32; i++){ const a = i / 16 * Math.PI; p.push(at(.5 + Math.cos(a) * r, .5 + Math.sin(a) * r)); } return p; };
    pathOf(ring(.2)); cx.fillStyle = 'rgba(120,84,20,.28)'; cx.fill(); cx.strokeStyle = sel ? '#ffe28a' : '#c99a2e'; cx.lineWidth = 3; cx.stroke(); pathOf(ring(.13)); cx.lineWidth = 1.4; cx.stroke();
  }
  cx.restore();
}

/* ---------- textures: grey marble tiles, gold symbols, and a far-away cloudscape ---------- */
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const MARBLE_FALLBACK = '#929396';
let SKY = null, SKY_LO = .42, SKY_HI = .86;                                       // the cloud photo, softened and hazed once so it reads as far away
function skyImg(){
  if (SKY || !ready(IMG.clouds)) return SKY;
  /* only the solid bank of cloud at the bottom of the photo (no blue sky): a flat sea of cloud far below the islands */
  const im = IMG.clouds, k = im.naturalWidth / 2000, sx = 60 * k, sy = 770 * k, sw = 1880 * k, sh = 560 * k;
  let c = document.createElement('canvas'); c.width = Math.round(sw); c.height = Math.round(sh);
  const g = c.getContext('2d'), blur = Math.max(1, Math.round(c.width / 900));
  g.filter = `blur(${blur}px) saturate(.8)`; g.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); g.filter = 'none';
  g.fillStyle = 'rgba(222,230,240,.22)'; g.fillRect(0, 0, c.width, c.height);     // a little haze pushes the clouds into the distance
  // a bright blue sky under the clouds: the bright cloud stays exactly as it is, and the blue shows through where the cloud is thin and shadowed (owner asked Dec 2026: the grey looked gloomy)
  { let soft = true;
    try { const id = g.getImageData(0, 0, c.width, c.height), d = id.data;
      for (let i = 0; i < d.length; i += 4){ const L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, u = Math.min(1, Math.max(0, (L - SKY_LO) / (SKY_HI - SKY_LO))); d[i + 3] = 255 * u * u * (3 - 2 * u); }
    g.putImageData(id, 0, 0); } catch (e){ soft = false; }   // opened as a file the picture can't be read: blend it over the blue instead
    const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const sg = s.getContext('2d'), bg = '#5fb2f1'; sg.fillStyle = bg; sg.fillRect(0, 0, s.width, s.height); if (!soft) sg.globalCompositeOperation = 'screen'; sg.drawImage(c, 0, 0); c = s; }
  const one = document.createElement('canvas'); one.width = one.height = 1; const og = one.getContext('2d');
  og.drawImage(c, 0, 0, 1, 1); try { const d = og.getImageData(0, 0, 1, 1).data; FOG = [d[0], d[1], d[2]]; } catch (e){ FOG = [196, 222, 244]; }   // the colour the columns fade into
  return SKY = c;
}
let FOG = [226, 231, 238];
const fogCol = a => `rgba(${FOG[0]},${FOG[1]},${FOG[2]},${a})`;
/* the sky goes in underneath the finished board, so the columns can fade away into the real clouds */
let BGC = null;
function drawBackground(now, w, h){
  if (!BGC) BGC = document.createElement('canvas'); if (BGC.width !== w || BGC.height !== h){ BGC.width = w; BGC.height = h; }
  paintSky(BGC.getContext('2d'), now, w, h);
  cx.save(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'destination-over'; cx.drawImage(BGC, 0, 0, w, h); cx.restore();
}
/* the clouds are a floor far below the board: when the camera goes round, they go round underneath with everything else */
let SKYP = null;
function skyPat(){                                                           // the cloud picture as a tile that runs on for ever: each edge melts into the opposite one (mirror images used to leave lines and creases)
  if (SKYP) return SKYP; const im = skyImg(); if (!im) return null;
  const m = 8, W0 = im.width - 2 * m, H0 = im.height - 2 * m, ox = Math.round(W0 * .16), oy = Math.round(H0 * .3), w = W0 - ox, h = H0 - oy;
  const cnv = (cw, ch) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c; };
  const melt = (src, sw, sh, dx, dy) => {                                    // the far end of the picture, fading out, to lie over its beginning
    const c = cnv(sw, sh), g = c.getContext('2d'); g.drawImage(src, dx, dy, sw, sh, 0, 0, sw, sh);
    const gr = g.createLinearGradient(0, 0, dx ? sw : 0, dx ? 0 : sh); for (let i = 0; i <= 8; i++){ const u = i / 8; gr.addColorStop(u, `rgba(0,0,0,${1 - u * u * (3 - 2 * u)})`); }
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, sw, sh); return c; };
  const full = cnv(W0, H0), a = cnv(w, H0), c = cnv(w, h); full.getContext('2d').drawImage(im, -m, -m);
  let g = a.getContext('2d'); g.drawImage(full, 0, 0); g.drawImage(melt(full, ox, H0, w, 0), 0, 0);
  g = c.getContext('2d'); g.drawImage(a, 0, 0); g.drawImage(melt(a, w, oy, 0, h), 0, 0);
  return SKYP = {sz: h, w, p: g.createPattern(c, 'repeat')};
}
function paintSky(cx, now, w, h){
  cx.fillStyle = fogCol(1); cx.fillRect(0, 0, w, h);
  const P = skyPat(); if (!P) return;
  const t = now / 1000, k = h * 1.3 * (1 + .01 * Math.sin(t / 47)) / P.sz, a = inMap ? 0 : (turn ? VIEW.a : camAng) - ang0, ca = Math.cos(a), sa = Math.sin(a), ox = P.w / 2 + Math.sin(t / 110) * P.w * .3, oy = P.sz / 2 + Math.cos(t / 130) * P.sz * .02;   // a very slow drift
  P.p.setTransform(new DOMMatrix([ca * k, -SN * sa * k, sa / SN * k, ca * k, 0, 0]).translate(-ox, -oy)); cx.save(); cx.translate(w / 2, h / 2); cx.fillStyle = P.p; cx.fillRect(-w / 2, -h / 2, w, h); cx.restore();
  const v = cx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.max(w, h) * .8);
  v.addColorStop(0, 'rgba(30,100,200,0)'); v.addColorStop(1, 'rgba(30,100,200,.12)'); cx.fillStyle = v; cx.fillRect(0, 0, w, h);
}

/* ---------- drawing the board ---------- */
const STONE_SIDE = '#8e8f93', SEAM = 'rgba(38,40,46,.85)';
function circle(cxu, cyu, r, z, n = 28){ const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; pts.push(PT(cxu + Math.cos(a) * r, cyu + Math.sin(a) * r, z)); } return pts; }
function pathOf(pts){ cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); }
function flatImage(img, sz, x, y, z0, flipX, flipY, sx, sy){                 // stretch a picture over the top face of a tile (works with the perspective)
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0);
  cx.save(); cx.transform(p10[0] - p00[0], p10[1] - p00[1], p01[0] - p00[0], p01[1] - p00[1], p00[0], p00[1]);
  if (flipX) cx.transform(-1, 0, 0, 1, 1, 0); if (flipY) cx.transform(1, 0, 0, -1, 0, 1);
  cx.drawImage(img, sx, sy, sz, sz, 0, 0, 1, 1); cx.restore();
}
let MARBLE = null;
function marbleTex(){                                                       // the marble photo, lightened and softened a touch to read as a calm moon-grey stone
  if (MARBLE || !ready(IMG.marble)) return MARBLE;
  const c = shrink(IMG.marble, 250), g = c.getContext('2d'), out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
  const o = out.getContext('2d'); o.filter = 'brightness(1.1) contrast(.8) saturate(.5)'; o.drawImage(c, 0, 0); return MARBLE = out;
}
function shrink(src, maxW){                                                 // halve repeatedly so a big photo stays smooth (not grainy) when drawn small
  let w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, cur = src;
  while (w > maxW){
    const nw = Math.max(maxW, Math.round(w / 2)), nh = Math.round(h * nw / w), c = document.createElement('canvas'); c.width = nw; c.height = nh;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, nw, nh); cur = c; w = nw; h = nh;
  }
  if (cur === src){ const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0); cur = c; }
  return cur;
}
function marbleCrop(x, y, k){                                               // each tile shows its own large patch of the marble
  const im = marbleTex(), M = Math.min(im.width, im.height), sz = Math.floor(M * .8);
  return {im, sz, sx: Math.floor(hash2(x, y, k) * (im.width - sz)), sy: Math.floor(hash2(x, y, k + 1) * (im.height - sz))};
}
function sandTop(x, y, z0, alpha, cracked){
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0), p11 = P3(x + 1, y + 1, z0);
  cx.save(); pathOf([p00, p10, p11, p01]); cx.globalAlpha = alpha; cx.fillStyle = MARBLE_FALLBACK; cx.fill(); cx.clip();
  const ck = cracksImg();
  if (cracked && ck) flatImage(ck, ck.width, x, y, z0, hash2(x, y, 3) < .5, hash2(x, y, 4) < .5, 0, 0);
  else if (ready(IMG.marble)){ const m = marbleCrop(x, y, 1); flatImage(m.im, m.sz, x, y, z0, hash2(x, y, 5) < .5, hash2(x, y, 6) < .5, m.sx, m.sy); }
  cx.restore();
  cx.save(); cx.globalAlpha = alpha; cx.lineWidth = 1.7; cx.lineJoin = 'round'; pathOf([p00, p10, p11, p01]); cx.strokeStyle = SEAM; cx.stroke(); cx.restore();   // the seam between tiles
}
let GOLD = null;
function goldTex(){                                                         // only the clean, all-gold part of the photo (its right side has silver and print)
  if (GOLD || !ready(IMG.gold)) return GOLD;
  const im = IMG.gold, k = im.naturalWidth / 900, c = document.createElement('canvas'); c.width = c.height = Math.round(400 * k);
  c.getContext('2d').drawImage(im, 30 * k, 320 * k, 400 * k, 400 * k, 0, 0, c.width, c.height); return GOLD = shrink(c, 200);
}
function goldFill(){                                                       // the gold photo, laid flat on the board so it lines up with the tile
  const gt = goldTex(); if (!gt) return '#c99a2e';
  const p = cx.createPattern(gt, 'repeat'), o = PT(0, 0, 0), u = PT(1, 0, 0), v = PT(0, 1, 0), N = gt.width * 1.1;
  p.setTransform(new DOMMatrix([(u[0] - o[0]) / N, (u[1] - o[1]) / N, (v[0] - o[0]) / N, (v[1] - o[1]) / N, o[0], o[1]])); return p;
}
function goldPoly(pts){ polygon(pts, goldFill(), 'rgba(70,45,5,.9)'); }
function bar(x, y, a){
  const c = [x + .5, y + .5], L = .4, Wd = .09, dx = Math.cos(a), dy = Math.sin(a), qx = -dy, qy = dx;
  goldPoly([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => PT(c[0] + dx * L * m + qx * Wd * n, c[1] + dy * L * m + qy * Wd * n, 0)));
}
function markerSoft(x, y){ goldPoly(circle(x + .5, y + .5, .27, 0, 36)); }
function markerHeavy(x, y){ bar(x, y, Math.PI / 4); bar(x, y, -Math.PI / 4); }
function markerDivide(x, y){
  const c = [x + .5, y + .5], hw = .3, hh = .07;
  goldPoly([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)));
  goldPoly(circle(c[0], c[1] - .22, .1, 0, 20)); goldPoly(circle(c[0], c[1] + .22, .1, 0, 20));
}

const portShut = (x, y) => { const o = LV.ports.find(c => c[0] !== x || c[1] !== y); return !!o && state.p.some(q => vox(q[0], q[1], q[2], q[3], q[4]).some(v => v[0] === o[0] && v[1] === o[1] && v[2] < 2)); };
function drawShut(x, y){                                                      // closed: steel blades over the ring, no light
  const c = [x + .5, y + .5], n = 6; goldPoly(circle(c[0], c[1], .41, 0, 40)); polygon(circle(c[0], c[1], .35, 0, 40), '#59616d');
  cx.save(); pathOf(circle(c[0], c[1], .35, 0, 40)); cx.clip(); cx.strokeStyle = '#20252d'; cx.lineWidth = scale * .022;
  for (let k = 0; k < n; k++){ const a = k / n * 6.283, b = a + 1.9, p = PT(c[0] + Math.cos(a) * .36, c[1] + Math.sin(a) * .36, 0), q = PT(c[0] + Math.cos(b) * .07, c[1] + Math.sin(b) * .07, 0); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); }
  cx.restore(); polygon(circle(c[0], c[1], .07, 0, 20), '#20252d');
}
/* a portal: a gold-rimmed ring with a slow spiral of light turning in it */
function markerPort(x, y, now){
  if (portShut(x, y)) return drawShut(x, y);
  const c = [x + .5, y + .5], spin = now / 900 * (x * 7 + y * 13 & 1 ? 1 : -1);
  goldPoly(circle(c[0], c[1], .41, 0, 40)); polygon(circle(c[0], c[1], .35, 0, 40), '#12062a');
  cx.save(); pathOf(circle(c[0], c[1], .35, 0, 40)); cx.clip(); cx.lineCap = 'round';
  for (let k = 0; k < 3; k++){
    cx.beginPath();
    for (let i = 0; i <= 26; i++){ const u = i / 26, r = .03 + u * .33, a = spin + k * 2.094 + u * 4.2, p = PT(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 0); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
    cx.strokeStyle = ['rgba(120,240,255,.95)', 'rgba(200,120,255,.95)', 'rgba(110,130,255,.95)'][k]; cx.lineWidth = scale * .055; cx.shadowColor = '#a070ff'; cx.shadowBlur = 10; cx.stroke();
  }
  polygon(circle(c[0], c[1], .07 + .015 * Math.sin(now / 300), 0, 20), '#fff'); cx.restore();
}

/* the goal: a square pit. Its four walls glow like the black hole picture, and the orange waves slowly around inside */
function drawPit1(x, y, now, W, H, blue){
  const tint = c => !blue ? c : c[0] === '#' ? (c.length === 7 ? '#' + c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3) : c) : c.replace(/(\d+),(\d+),(\d+)/, '$3,$2,$1');
  const m = 0, bi = .2, depth = 1.15;
  const top = [[x + m, y + m], [x + W - m, y + m], [x + W - m, y + H - m], [x + m, y + H - m]], bot = [[x + m + bi, y + m + bi], [x + W - m - bi, y + m + bi], [x + W - m - bi, y + H - m - bi], [x + m + bi, y + H - m - bi]];
  const T = top.map(p => PT(p[0], p[1], 0)), B = bot.map(p => PT(p[0], p[1], -depth));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#000'; cx.fillRect(0, 0, +cv.dataset.w, +cv.dataset.h);
  const ctr = [x + W / 2, y + H / 2, 0], gt = now / 2600;                             // a bright patch drifts slowly round the walls
  for (let k = 0; k < 4; k++){
    const k2 = (k + 1) % 4, p0 = [top[k][0], top[k][1], 0], p1 = [top[k2][0], top[k2][1], 0], q0 = [bot[k][0], bot[k][1], -depth];
    const e1 = [p1[0] - p0[0], p1[1] - p0[1], 0], e2 = [q0[0] - p0[0], q0[1] - p0[1], q0[2]];
    let nrm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    if (nrm[0] * (ctr[0] - p0[0]) + nrm[1] * (ctr[1] - p0[1]) + nrm[2] * (ctr[2] - p0[2]) < 0) nrm = nrm.map(v => -v);
    const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, -depth / 2];
    if (nrm[0] * (cam[0] - mid[0]) + nrm[1] * (cam[1] - mid[1]) + nrm[2] * (cam[2] - ZT - mid[2]) <= 0) continue;     // the walls facing away are hidden by the near rim
    const S = 40 * Math.max(W, H);
    for (let i = 0; i < S; i++){
      const u0 = i / S, u1 = (i + 1) / S, lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const e = .004, t0 = lp(T[k], T[k2], Math.max(0, u0 - e)), t1 = lp(T[k], T[k2], Math.min(1, u1 + e)), b0 = lp(B[k], B[k2], Math.max(0, u0 - e)), b1 = lp(B[k], B[k2], Math.min(1, u1 + e));
      const um = (u0 + u1) / 2, wave = Math.sin(now / 1100 + (um + k * .25) * 5.4) * .5 + .5, wave2 = Math.sin(now / 1700 + um * 3.3 + k * 1.3);
      const spot = Math.pow(Math.max(0, Math.cos((gt - (k + um) / 4) * Math.PI * 2)), 2);      // 0..1, travelling round the four walls
      const I = Math.min(1.3, .85 + .28 * wave + .5 * spot), ring = .24 + .05 * wave2 + .04 * (wave - .5);
      const g = cx.createLinearGradient((t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2, (b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2), cl = v => Math.max(0, Math.min(255, v | 0));
      g.addColorStop(0, tint('#3a0a00')); g.addColorStop(Math.max(.01, ring - .24), tint('#7a1600'));
      g.addColorStop(ring - .1, tint(`rgb(${cl(210 * I)},${cl(60 * I)},0)`)); g.addColorStop(ring, tint(`rgb(255,${cl(135 * I + 20)},${cl(18 * I)})`));
      g.addColorStop(ring + .09, tint(`rgb(255,${cl(205 * I + 25 * spot)},${cl(80 * I + 90 * spot)})`));
      g.addColorStop(ring + .15, tint('#4a0e00')); g.addColorStop(Math.min(.98, ring + .27), tint('#000')); g.addColorStop(1, tint('#000'));
      cx.beginPath(); cx.moveTo(t0[0], t0[1]); cx.lineTo(t1[0], t1[1]); cx.lineTo(b1[0], b1[1]); cx.lineTo(b0[0], b0[1]); cx.closePath(); cx.fillStyle = g; cx.fill();
      cx.strokeStyle = g; cx.lineWidth = .8; cx.stroke();                                   // hides hairline gaps between strips
    }
  }
  pathOf(B); cx.fillStyle = '#000'; cx.fill();                                              // the pitch black bottom
  cx.shadowColor = tint('rgba(255,110,20,.9)'); cx.shadowBlur = 10; cx.strokeStyle = tint(`rgba(255,120,30,${.4 + .25 * Math.sin(now / 700)})`); cx.lineWidth = 1.6; pathOf(B); cx.stroke();
  cx.restore();
  for (let k = 0; k < 4; k++){ cx.beginPath(); cx.moveTo(T[k][0], T[k][1]); cx.lineTo(B[k][0], B[k][1]); cx.strokeStyle = 'rgba(0,0,0,.55)'; cx.lineWidth = 1; cx.save(); pathOf(T); cx.clip(); cx.stroke(); cx.restore(); }   // the four corners running down
  polygon(T, null, 'rgba(30,20,10,.85)');
}
function drawPit(x, y, now){
  if (!LV.long) return drawPit1(x, y, now, 1, 1, LV.white === K(x, y));
  const c = LV.pits.map(k => k.split(',').map(Number)), x0 = Math.min(c[0][0], c[1][0]), y0 = Math.min(c[0][1], c[1][1]);
  cx.save(); pathOf([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => PT(p[0], p[1], 0))); cx.clip();
  drawPit1(x0, y0, now, 1 + Math.abs(c[0][0] - c[1][0]), 1 + Math.abs(c[0][1] - c[1][1]), false); cx.restore();
}
/* each tile: where it is and how tall. Every tile is the top of one solid stone column that goes down past the clouds;
   only the bridges, which come and go, are thin slabs */
function tileInfo(x, y, ch, now){
  const base = hAt(LV, x, y);
  let dz = 0, alpha = 1, kind = 'sand', slab = false, hidden = false;
  if (ch === 'W'){
    slab = true; kind = 'plank'; const t0 = goneT.get(K(x, y));
    if (t0 !== undefined){ const u = (now - t0) / 1000; if (u > .7) return {x, y, ch, gone: true, base, top: base, kind, slab, hidden: true, alpha: 0, box: [x, y, base - TH, x + 1, y + 1, base]}; dz = -u * u * 9; alpha = Math.max(0, 1 - u * 1.4); }
  } else if (isBridge(ch)){
    const v = vis[ch]; slab = true; kind = 'bridge';
    if (v < .02) hidden = true; else { dz = -(1 - v) * 1.4; alpha = v; }
  } else if (ch === 'F'){                                                  // a thin tile with nothing under it; when it breaks it drops together with the piece
    kind = 'cracked'; slab = true;
    if (fallCell && anim && fallCell[0] === x && fallCell[1] === y){ dz = -10 * Math.max(0, (now - anim.t0) / 1000 / sp() - CRACKW) ** 2; alpha = 1 - deepFog(base + dz); if (alpha <= .01) return {x, y, ch, gone: true, base, top: base, kind, slab, hidden: true, alpha: 0, box: [x, y, base - TH, x + 1, y + 1, base]}; }
  }
  else if (ch === '^') kind = 'spike';

  const top = base + dz;
  return {x, y, ch, base, top, kind, slab, hidden, alpha, box: [x, y, slab || hidden ? top - TH : -COLD, x + 1, y + 1, top]};
}
const CRACKW = .1, deepFog = z => { const u = Math.max(0, Math.min(1, (-1.6 - z) / 4)); return u * u * (3 - 2 * u); };   // how far things that fall have sunk into the clouds (0..1)
const FOG0 = -.3, FOG1 = -1.75;                                            // thin boards: the stone is gone, into the clouds, about a tile and a half down, so a gap in the floor looks like a gap
const fogAt = z => { const u = Math.max(0, Math.min(1, (FOG0 - z) / (FOG0 - FOG1))); return u * u * (3 - 2 * u); };
/* one side of a tall column, painted once and kept: stone, shade, a little haze, and the slow fade to nothing (so its foot is never seen) */
const SIDES = new Map(), SIDEH = 4.8;
function sideTex(x, y, n){
  const key = x + ',' + y + ',' + n[0] + ',' + n[1]; if (SIDES.has(key)) return SIDES.get(key); if (!ready(IMG.marble)) return null;
  const m = marbleCrop(x, y, 9 + n[0] * 2 + n[1] * 4), w = 96, h = Math.round(w * SIDEH), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), L2 = 2.2 * w;
  for (let k = 0; k * L2 < h; k++){ g.save(); g.translate(0, k * L2); if (k % 2){ g.translate(0, L2); g.scale(1, -1); } g.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, w, L2 + 1); g.restore(); }   // long pieces of stone, every other one upside down so they run on without a join
  g.globalAlpha = .22 + .14 * Math.abs(n[0]); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  const mk = f => { const q = g.createLinearGradient(0, 0, 0, h); for (let i = 0; i <= 14; i++) q.addColorStop(i / 14, f(fogAt(-SIDEH * i / 14))); return q; };
  g.fillStyle = mk(a => fogCol(a * .75)); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.fillStyle = mk(a => `rgba(0,0,0,${a})`); g.fillRect(0, 0, w, h);
  if (SIDES.size > 900) SIDES.clear(); SIDES.set(key, c); return c;
}
function columnFace(t, pts, n, zTop, zBot){
  const {x, y, kind, alpha} = t, tall = !t.slab && zTop === 0, tex = tall ? sideTex(x, y, n) : null;
  if (tex){
    const H = zTop - zBot; cx.save(); cx.globalAlpha = alpha; pathOf(pts); cx.clip();
    cx.transform((pts[1][0] - pts[0][0]) / tex.width, (pts[1][1] - pts[0][1]) / tex.width, (pts[3][0] - pts[0][0]) / H * SIDEH / tex.height, (pts[3][1] - pts[0][1]) / H * SIDEH / tex.height, pts[0][0], pts[0][1]); cx.drawImage(tex, 0, 0); cx.restore();
  } else {
  polygon(pts, shade(STONE_SIDE, n, 1), null, alpha);
  const ck = kind === 'cracked' && cracksImg(), mb = !ck && ready(IMG.marble);
  if (ck || mb){                                                           // the tile's stone continues down the sides, then shaded darker
    let im, sx, sy, sw;
    if (ck){ im = ck; sw = ck.width * .6; sx = Math.floor(hash2(x, y, 8) * ck.width * .3); sy = Math.floor(hash2(x, y, 7) * ck.width * .45); }
    else { const m = marbleCrop(x, y, 9 + n[0] * 2 + n[1] * 4); im = m.im; sw = m.sz; sx = m.sx; sy = m.sy; }
    const H = zTop - zBot, shown = Math.min(H, Math.max(TH, zTop - FOG1));      // no need to paint stone the fog hides completely
    cx.save(); cx.globalAlpha = alpha; pathOf(pts); cx.clip();
    cx.transform(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], (pts[3][0] - pts[0][0]) / H, (pts[3][1] - pts[0][1]) / H, pts[0][0], pts[0][1]);
    const L2 = 2.2;
    for (let k = 0; k * L2 < shown; k++){ cx.save(); cx.translate(0, k * L2); if (k % 2){ cx.translate(0, L2); cx.scale(1, -1); } cx.drawImage(im, sx, sy, sw, sw, 0, 0, 1, L2 + .01); cx.restore(); }
    cx.restore();
    polygon(pts, '#000', null, alpha * (.22 + .14 * Math.abs(n[0])));
  } }
  if (t.ch === 'G' && !holeShown(x, y)){                                                      // the goal's column glows orange just under its rim
    const a = PT(x + .5, y + .5, 0), g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[0][0] + (pts[3][0] - pts[0][0]) * .9 / (zTop - zBot), pts[0][1] + (pts[3][1] - pts[0][1]) * .9 / (zTop - zBot));
    const w = .55 + .2 * Math.sin(frameNow / 900 + x + y);
    const bl = LV.white === K(x, y), c3 = (a, b, c, o) => `rgba(${bl ? [c, b, a] : [a, b, c]},${o})`; g.addColorStop(0, c3(255, 150 + 40 * w | 0, 60, .95)); g.addColorStop(.3, c3(255, 90 + 30 * w | 0, 10, .6)); g.addColorStop(1, c3(120, 20, 0, 0));
    polygon(pts, g, null, alpha);
  }
  const f0 = fogAt(zTop);
  if (zBot < FOG0 && !tex){                                                        // a little haze, then the stone itself thins out to nothing, so its foot is never seen
    const mk = f => { const g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, f(fogAt(zTop + (zBot - zTop) * i / 10))); return g; };
    polygon(pts, mk(a => fogCol(a * .75)), null, alpha);
    cx.save(); cx.globalCompositeOperation = 'destination-out'; { const g = mk(a => `rgba(0,0,0,${a})`); polygon(pts, g, g); } cx.restore();
  }
  if (t.foot) return;                                                      // the lower half of a raised column: no edge half way up
  cx.save(); cx.globalAlpha = alpha * (1 - f0); cx.strokeStyle = SEAM; cx.lineWidth = 1.2;     // the top edge
  cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]); cx.lineTo(pts[1][0], pts[1][1]); cx.stroke();
  if (t.slab){ cx.beginPath(); cx.moveTo(pts[3][0], pts[3][1]); cx.lineTo(pts[2][0], pts[2][1]); cx.stroke(); }
  [[0, 3], [1, 2]].forEach(([i, j]) => {                                    // the corners, fading out downwards
    const g = cx.createLinearGradient(pts[i][0], pts[i][1], pts[j][0], pts[j][1]);
    g.addColorStop(0, 'rgba(38,40,46,.8)'); g.addColorStop(Math.min(1, 1.1 / (zTop - zBot)), 'rgba(38,40,46,0)');
    cx.globalAlpha = alpha * (1 - f0); cx.strokeStyle = g; cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.lineTo(pts[j][0], pts[j][1]); cx.stroke();
  });
  cx.restore();
}
function drawTile(t, now){
  const {x, y, ch, top, kind, alpha, slab} = t;
  if (t.gone) return;
  if (t.hidden){                                                           // a bridge that is in: a dashed outline in its colour shows where it will be
    const i = .07, col = GROUP_COLOR[ch.toLowerCase()]; ZT = t.base; cx.save(); pathOf([PT(x + i, y + i, 0), PT(x + 1 - i, y + i, 0), PT(x + 1 - i, y + 1 - i, 0), PT(x + i, y + 1 - i, 0)]);
    cx.globalAlpha = .16; cx.fillStyle = col; cx.fill(); cx.globalAlpha = .5; cx.setLineDash([8, 6]); cx.lineWidth = 4.6; cx.strokeStyle = '#12303a'; cx.stroke(); cx.globalAlpha = 1; cx.lineWidth = 2.8; cx.strokeStyle = col; cx.stroke(); cx.restore(); ZT = 0; return;
  }
  if (kind === 'plank'){ drawPlank(t); return; }
  const z0 = top, z1 = t.box[2];
  const nextTo = (dx, dy) => { const n = tile.get(K(x + dx, y + dy)); return n !== undefined && n !== 'F' && n !== 'W' && !isBridge(n) ? hAt(LV, x + dx, y + dy) : null; };
  const covers = (dx, dy) => {                                             // a neighbouring column at least as tall hides this side completely
    if (slab) return false;
    const n = tile.get(K(x + dx, y + dy)); return n !== undefined && n !== 'F' && n !== 'W' && !isBridge(n) && hAt(LV, x + dx, y + dy) >= top;
  };
  const side = (pts, n) => {                                               // raised ground: the part above the floor is a clean wall, the rest is the usual column that melts into the clouds
    if (slab || top <= .001){ columnFace(t, pts, n, z0, z1); return; }
    const low = nextTo(n[0], n[1]), mid = Math.max(0, low ?? 0), at = (p, z) => { const a = P3(p[0], p[1], z); return a; }, c = n[1] ? (n[1] > 0 ? [[x, y + 1], [x + 1, y + 1]] : [[x + 1, y], [x, y]]) : n[0] > 0 ? [[x + 1, y + 1], [x + 1, y]] : [[x, y], [x, y + 1]];
    if (low === null) columnFace({...t, ch: '.', foot: true}, [at(c[0], 0), at(c[1], 0), at(c[1], z1), at(c[0], z1)], n, 0, z1);
    columnFace(t, [at(c[0], z0), at(c[1], z0), at(c[1], mid), at(c[0], mid)], n, z0, mid);
    cx.save(); cx.strokeStyle = SEAM; cx.globalAlpha = .55; cx.lineWidth = 1; for (let h = mid + 1; h < z0 - .01; h++){ const a = at(c[0], h), b = at(c[1], h); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); } cx.restore();   // a line per cube, so the height can be counted
  };
  if (cam[1] > y + 1 && !covers(0, 1)) side([P3(x, y + 1, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x, y + 1, z1)], [0, 1, 0]);
  if (cam[1] < y && !covers(0, -1)) side([P3(x + 1, y, z0), P3(x, y, z0), P3(x, y, z1), P3(x + 1, y, z1)], [0, -1, 0]);
  if (cam[0] > x + 1 && !covers(1, 0)) side([P3(x + 1, y + 1, z0), P3(x + 1, y, z0), P3(x + 1, y, z1), P3(x + 1, y + 1, z1)], [1, 0, 0]);
  if (cam[0] < x && !covers(-1, 0)) side([P3(x, y, z0), P3(x, y + 1, z0), P3(x, y + 1, z1), P3(x, y, z1)], [-1, 0, 0]);
  ZT = z0;
  if (ch !== 'G') sandTop(x, y, z0, alpha, kind === 'cracked');
  if (t.base > 0 && ch !== 'G') polygon([PT(x, y, 0), PT(x + 1, y, 0), PT(x + 1, y + 1, 0), PT(x, y + 1, 0)], '#fff3dc', null, alpha * Math.min(.42, .16 * t.base));   // the higher the ground, the lighter its top
  if (kind === 'spike') drawSpikes(x, y);
  if (inMap) mapDecor(x, y, z0);
  if (kind === 'bridge'){                                                  // bridges keep a coloured rim so you can tell the sets apart
    const col = GROUP_COLOR[ch.toLowerCase()], i = .05; cx.globalAlpha = alpha * .9; cx.strokeStyle = col; cx.lineWidth = 3.2; cx.lineJoin = 'round';
    pathOf([P3(x + i, y + i, z0), P3(x + 1 - i, y + i, z0), P3(x + 1 - i, y + 1 - i, z0), P3(x + i, y + 1 - i, z0)]); cx.stroke(); cx.globalAlpha = 1;
    if (ch === 'A' || ch === 'B'){ const s = .22; cx.save(); cx.globalAlpha = alpha * .9; cx.lineWidth = 2; cx.strokeStyle = col; pathOf([P3(x + s, y + s, z0), P3(x + 1 - s, y + s, z0), P3(x + 1 - s, y + 1 - s, z0), P3(x + s, y + 1 - s, z0)]); cx.stroke(); cx.restore(); }   // a double rim: this one works backwards
  }
  if (ch === 'G'){ if (holeShown(x, y)) drawFilledPit(x, y); else { if (sealV < 1) drawPit(x, y, now); if (sealV > 0) drawLid(x, y, now); } ZT = 0; return; }
  if (ch === 'u' || ch === 'v') markerSwitch(x, y, ch);
  if (ch === 'U') markerOnce(x, y);
  if (ch === '*') drawShard(x, y, z0, now);
  if (ch >= '1' && ch <= '4') markerPlate(x, y, ch);
  else if (ch === 'X' || ch === 'Y') markerHeavyPlate(x, y, ch);
  if (ch === 'T') markerDivide(x, y);
  if (ch === 'P') markerPort(x, y, now);
  if (ch === 'O') drawSocket(x, y);
  ZT = 0;
}
/* a spike tile: a dark iron plate let into the stone, with rows of small steel points */
function drawSpikes(x, y){
  const m = .07, q = [[x + m, y + m], [x + 1 - m, y + m], [x + 1 - m, y + 1 - m], [x + m, y + 1 - m]];
  polygon(q.map(p => PT(p[0], p[1], 0)), '#33353c', 'rgba(14,15,19,.95)');
  const n = 4, s = (1 - 2 * m - .06) / n, r = s * .43, hgt = .23, L = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++){ const a = x + m + .03 + s * (i + .5), b = y + m + .03 + s * (j + .5); L.push([a, b, (a - cam[0]) ** 2 + (b - cam[1]) ** 2]); }
  L.sort((a, b) => b[2] - a[2]);
  for (const [a, b] of L){
    const c = [[-r, -r], [r, -r], [r, r], [-r, r]], tip = PT(a, b, hgt), N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    polygon([[-r, -r], [r + .03, -r + .02], [r + .05, r + .03], [-r, r + .02]].map(p => PT(a + p[0], b + p[1], 0)), 'rgba(0,0,0,.35)');
    [0, 1, 2, 3].map(k => ({k, d: N[k][0] * (cam[0] - a) + N[k][1] * (cam[1] - b)})).sort((p, v) => p.d - v.d).forEach(({k}) => {
      const p = c[k], v = c[(k + 1) % 4], lit = litOf([N[k][0] * .85, N[k][1] * .85, .5]), P = PT(a + p[0], b + p[1], 0), V = PT(a + v[0], b + v[1], 0), g = cx.createLinearGradient((P[0] + V[0]) / 2, (P[1] + V[1]) / 2, tip[0], tip[1]), l = 46 + 150 * lit;
      g.addColorStop(0, `rgb(${l * .62 | 0},${l * .64 | 0},${l * .7 | 0})`); g.addColorStop(1, `rgb(${Math.min(255, l * 1.35) | 0},${Math.min(255, l * 1.38) | 0},${Math.min(255, l * 1.45) | 0})`);
      polygon([P, V, tip], g);
    });
  }
}
/* a wooden plank: three old boards held by two battens. It drops away once a piece has been on it */
function drawPlank(t){
  const {x, y, top: z, alpha} = t, zb = z - .13, i = .04;
  const face = (p, col) => polygon(p.map(q => P3(...q)), col, 'rgba(38,20,6,.8)', alpha);
  if (cam[1] > y + 1) face([[x + i, y + 1 - i, z], [x + 1 - i, y + 1 - i, z], [x + 1 - i, y + 1 - i, zb], [x + i, y + 1 - i, zb]], '#6b431d'); if (cam[1] < y) face([[x + i, y + i, z], [x + 1 - i, y + i, z], [x + 1 - i, y + i, zb], [x + i, y + i, zb]], '#6b431d');
  if (cam[0] > x + 1) face([[x + 1 - i, y + i, z], [x + 1 - i, y + 1 - i, z], [x + 1 - i, y + 1 - i, zb], [x + 1 - i, y + i, zb]], '#59361a'); if (cam[0] < x) face([[x + i, y + i, z], [x + i, y + 1 - i, z], [x + i, y + 1 - i, zb], [x + i, y + i, zb]], '#59361a');
  for (let k = 0; k < 4; k++){
    const w = (1 - 2 * i) / 4, a = x + i + k * w, b = a + w - .012, h = hash2(x, y, 60 + k), c = [168 + 34 * h, 112 + 26 * h, 58 + 18 * h].map(v => v | 0);
    face([[a, y + i, z], [b, y + i, z], [b, y + 1 - i, z], [a, y + 1 - i, z]], `rgb(${c})`);
    cx.save(); cx.globalAlpha = alpha * .4; cx.strokeStyle = '#5b3413'; cx.lineWidth = 1;                  // the grain
    for (let g = 0; g < 3; g++){ const u = a + w * (.2 + .27 * g), o = hash2(x + g, y, 70 + k) * .03; cx.beginPath(); for (let s = 0; s <= 6; s++){ const p = P3(u + Math.sin(s * 1.3 + h * 9 + g) * .012 + o, y + i + .02 + (1 - 2 * i - .04) * s / 6, z); s ? cx.lineTo(...p) : cx.moveTo(...p); } cx.stroke(); }
    cx.globalAlpha = alpha; cx.fillStyle = '#2b2422'; for (const v of [.16, .84]){ const p = P3((a + b) / 2, y + v, z); cx.beginPath(); cx.arc(p[0], p[1], Math.max(1.2, scale * .024), 0, 7); cx.fill(); } cx.restore();
  }
}
/* a switch: a raised gold diamond with two arrows, in the colour of the bridges it flips */
function markerOnce(x, y){
  const used = SF & LV.mem.get(K(x, y)), col = GROUP_COLOR.a, c = [x + .5, y + .5];
  goldPoly(circle(c[0], c[1], .42, 0, 40)); cx.save(); if (!used){ cx.shadowColor = col; cx.shadowBlur = 12; } polygon(circle(c[0], c[1], .34, 0, 40), used ? '#2b2f37' : col, 'rgba(20,24,30,.8)'); cx.restore();
  polygon([[.07, -.26], [-.15, .04], [-.02, .04], [-.07, .26], [.15, -.05], [.02, -.05]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)), used ? '#565c68' : '#fff', 'rgba(20,30,40,.6)');
}
function markerSwitch(x, y, ch){
  const col = GROUP_COLOR[ch === 'u' ? 'a' : 'b'], on = SF & (ch === 'u' ? 16 : 32), c = [x + .5, y + .5], dia = r => [[0, -r], [r, 0], [0, r], [-r, 0]].map(p => PT(c[0] + p[0], c[1] + p[1], 0));
  goldPoly(dia(.44)); cx.save(); cx.shadowColor = col; cx.shadowBlur = on ? 16 : 5; polygon(dia(.35), col, 'rgba(40,30,5,.7)', on ? 1 : .85); cx.restore();
  const s = on ? -1 : 1; for (const k of [1, -1]) polygon([[-.17, -.02], [.06, -.02], [.06, .05], [.19, -.055], [.06, -.16], [.06, -.09], [-.17, -.09]].map(p => PT(c[0] + p[0] * k * s, c[1] + (p[1] - .02) * k, 0)), '#fff', 'rgba(20,30,40,.55)');
}
/* a star shard: a little crystal hovering over its tile; afterwards only its mark is left in the stone */
const starPts = (x, y, r, a = 0, f = PT) => [...Array(10).keys()].map(i => { const q = i % 2 ? r * .45 : r, b = a + i * Math.PI / 5 - Math.PI / 2; return f(x + Math.cos(b) * q, y + Math.sin(b) * q, 0); });
function drawShard(x, y, z0, now){
  const took = SF & LV.mem.get(K(x, y)), c = [x + .5, y + .5]; goldPoly(circle(c[0], c[1], .36, 0, 40)); polygon(circle(c[0], c[1], .3, 0, 40), took ? '#3b3f4a' : '#1b2a5c'); polygon(starPts(c[0], c[1], .24), took ? '#6d7280' : '#8fd8ff', null, took ? .8 : .5);
  if (took) return;
  const a = now / 900 + x, h = .5 + .07 * Math.sin(now / 420 + x * 2 + y), r = .17, T = P3(c[0], c[1], z0 + h + .3), B = P3(c[0], c[1], z0 + h - .3), R = [0, 1, 2, 3].map(k => [c[0] + Math.cos(a + k * Math.PI / 2) * r, c[1] + Math.sin(a + k * Math.PI / 2) * r]);
  cx.save(); cx.shadowColor = '#7fe0ff'; cx.shadowBlur = 18; polygon([T, P3(R[0][0], R[0][1], z0 + h), B, P3(R[2][0], R[2][1], z0 + h)], '#9be8ff'); cx.restore();
  [0, 1, 2, 3].map(k => { const p = R[k], q = R[(k + 1) % 4], m = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]]; return {p, q, m, d: m[0] * (cam[0] - c[0]) + m[1] * (cam[1] - c[1])}; }).filter(f => f.d > 0).forEach(f => {
    const l = litOf([f.m[0] / .12, f.m[1] / .12, 0]), P = P3(f.p[0], f.p[1], z0 + h), Q = P3(f.q[0], f.q[1], z0 + h);
    polygon([T, P, Q], `hsl(${196 + 30 * l},95%,${72 + 20 * l}%)`, 'rgba(255,255,255,.8)'); polygon([B, P, Q], `hsl(${216 + 20 * l},85%,${50 + 22 * l}%)`, 'rgba(255,255,255,.5)'); });
}
/* the lid on a sealed well: dark stone with a star, and a light round the rim for every shard still missing */
function drawLid(x, y, now){
  const a = sealV, s = .5 * a, c = [x + .5, y + .5], q = r => [[-r, -r], [r, -r], [r, r], [-r, r]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)); cx.save(); cx.globalAlpha = Math.min(1, a * 2);
  polygon(q(s), '#23283a', '#d9a63a', Math.min(1, a * 2)); polygon(q(s * .86), '#313852', 'rgba(217,166,58,.7)', Math.min(1, a * 2)); if (a > .95){ goldPoly(starPts(c[0], c[1], .27)); polygon(starPts(c[0], c[1], .17), '#1b2a5c');
    const ks = [...LV.mem].filter(([k]) => LV.tile.get(k) === '*'); ks.forEach(([, b], i) => { const t = i / ks.length * 6.283 - 1.571, on = SF & b, p = circle(c[0] + Math.cos(t) * .36, c[1] + Math.sin(t) * .36, .05, 0, 14); cx.save(); if (on){ cx.shadowColor = '#7fe0ff'; cx.shadowBlur = 10; } polygon(p, on ? '#a8f0ff' : '#0c1020', 'rgba(217,166,58,.9)'); cx.restore(); }); }
  cx.restore();
}
/* plates: a gold rim round the colour of the bridges they work. Lit up while held down */
const plateGroup = ch => 'abcd'[Math.log2(PLATE[ch])];
function plateLit(ch){ const g = plateGroup(ch), k = g.charCodeAt(0) - 97; return !!(((bridgeBits(LV, state.p) ^ LV.open) >> k) & 1); }   // held right now
function markerPlate(x, y, ch){
  const col = GROUP_COLOR[plateGroup(ch)], on = plateLit(ch);
  goldPoly(circle(x + .5, y + .5, .31, 0, 40));
  cx.save(); if (on){ cx.shadowColor = col; cx.shadowBlur = 16; }
  polygon(circle(x + .5, y + .5, .22, 0, 36), col, 'rgba(40,30,5,.7)', on ? 1 : .78); cx.restore();
  if (on) polygon(circle(x + .5, y + .5, .12, 0, 24), 'rgba(255,255,255,.55)');
}
function markerHeavyPlate(x, y, ch){
  const col = GROUP_COLOR[plateGroup(ch)], on = plateLit(ch), s = .34, c = [x + .5, y + .5];
  goldPoly([[-s, -s], [s, -s], [s, s], [-s, s]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)));
  const s2 = .26; cx.save(); if (on){ cx.shadowColor = col; cx.shadowBlur = 16; }
  polygon([[-s2, -s2], [s2, -s2], [s2, s2], [-s2, s2]].map(p => PT(c[0] + p[0], c[1] + p[1], 0)), col, 'rgba(40,30,5,.7)', on ? 1 : .78); cx.restore();
  markerHeavy(x, y);
}
/* a pit that has taken its piece: the black top sits level with the floor, with its rainbow edge */
function drawFilledPit(x, y){
  const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => [p[0], p[1], 0]);
  polygon(q.map(p => PT(...p)), 'rgb(10,10,14)', LV.long ? 'rgb(10,10,14)' : null);
  cx.lineWidth = 1.4; for (let i = 0; i < 4; i++){
    if (LV.long && LV.pits.includes(K(x + [0, 1, 0, -1][i], y + [-1, 0, 1, 0][i]))) continue;
    const a3 = q[i], b3 = q[(i + 1) % 4], a = PT(...a3), b = PT(...b3), g = cx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, `hsl(${hueAt(a3)},100%,62%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,62%)`);
    cx.strokeStyle = g; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  }
}
/* is this pit or socket filled (and done animating)? */
function holeShown(x, y){
  if (anim && anim.cells && anim.cells.some(c => c[0] === x && c[1] === y)) return false;
  return LV.pits.includes(K(x, y)) && !!pitFull(LV, state.f, K(x, y));
}
function drawSocket(x, y){
  const i = .1, z = 0, q = [[x + i, y + i], [x + 1 - i, y + i], [x + 1 - i, y + 1 - i], [x + i, y + 1 - i]], T = q.map(p => PT(p[0], p[1], z));
  if (state.p.some(p => p[2] === x && p[3] === y && p[4] < 0)) { if (!(anim && anim.phase === 'drop' && state.p.some(p => p[5] === anim.who && p[2] === x && p[3] === y))) return; }   // plugged: the block's own top shows
  const B = q.map(p => PT(p[0], p[1], -2));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#07080b'; cx.fill();
  for (let k = 0; k < 4; k++){                                            // the inside walls, fading into darkness
    const k2 = (k + 1) % 4, g = cx.createLinearGradient((T[k][0] + T[k2][0]) / 2, (T[k][1] + T[k2][1]) / 2, (B[k][0] + B[k2][0]) / 2, (B[k][1] + B[k2][1]) / 2);
    g.addColorStop(0, 'rgba(120,122,130,.9)'); g.addColorStop(.5, 'rgba(40,42,48,.9)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    cx.beginPath(); cx.moveTo(T[k][0], T[k][1]); cx.lineTo(T[k2][0], T[k2][1]); cx.lineTo(B[k2][0], B[k2][1]); cx.lineTo(B[k][0], B[k][1]); cx.closePath(); cx.fillStyle = g; cx.fill();
  }
  cx.restore(); polygon(T, null, 'rgba(25,27,32,.9)');
}


/* ---------- the world map: twelve islands you roll around on. Roll onto a numbered square to play that level; nothing is locked.
   The islands (which squares exist, how high they are, where the wells are) and the 3D picture come from js/bloxorium-world.js.
   Without WebGL the old flat drawing below is used instead. ---------- */
const MAPW = BXWORLD.MAPW;
let inMap = false, mapSafe = null, camF = null, mapMsg = null, M3 = null, walk = [], walkEnter = false;
try { const mp = JSON.parse(localStorage.getItem('bxTrialMapPos7') || 'null'); if (mp && MAPW.free(mp[0], mp[1])) MAPW.start = mp; } catch (e) {}
const MAPL = Object.assign(compile({rows: []}), {tile: MAPW.tiles(), pits: [], ports: []});
function padState(n){ return DONE.has(n) ? 'done' : 'open'; }
function mapDecor(x, y, z0){
  const k = K(x, y), r = MAPW.reg.get(k), n = MAPW.pads.get(k);
  if (r !== undefined && n === undefined) polygon([P3(x, y, z0), P3(x + 1, y, z0), P3(x + 1, y + 1, z0), P3(x, y + 1, z0)], SECTIONS[r].col, null, .1);
  if (r !== undefined){                                                    // each region's plaza has a glowing rim in its colour
    cx.save(); cx.strokeStyle = SECTIONS[r].col; cx.lineWidth = 2.5; cx.shadowColor = SECTIONS[r].col; cx.shadowBlur = 8; cx.globalAlpha = .85;
    for (const [dx, dy, a, b] of [[0, -1, [x, y], [x + 1, y]], [0, 1, [x, y + 1], [x + 1, y + 1]], [-1, 0, [x, y], [x, y + 1]], [1, 0, [x + 1, y], [x + 1, y + 1]]]){
      if (MAPW.reg.get(K(x + dx, y + dy)) === r || tile.has(K(x + dx, y + dy))) continue;
      const p = P3(a[0], a[1], z0), q = P3(b[0], b[1], z0); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke();
    }
    cx.restore();
  }
  if (n === undefined) return;
  const s = padState(n), col = SECTIONS[r].col, i = .1, q = [[x + i, y + i], [x + 1 - i, y + i], [x + 1 - i, y + 1 - i], [x + i, y + 1 - i]].map(p => P3(p[0], p[1], z0));
  if (s === 'done') goldPoly(q.map(p => p));
  else {
    const pulse = .5 + .5 * Math.sin(frameNow / 420 + n);
    cx.save(); polygon(q, s === 'open' ? '#0b0b10' : 'rgba(40,42,50,.85)');
    if (s === 'open'){ cx.shadowColor = col; cx.shadowBlur = 10 + 8 * pulse; cx.strokeStyle = col; cx.lineWidth = 2.4; cx.lineJoin = 'round'; pathOf(q); cx.stroke(); }
    cx.restore();
  }
  const c = P3(x + .5, y + .5, z0);
  cx.save(); cx.font = `800 ${Math.round(scale * .36)}px "Baloo 2", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillStyle = s === 'done' ? '#3b2600' : '#fff'; cx.fillText(n + 1, c[0], c[1] + 1); cx.restore();
}
function drawMapLabels(){
  cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'bottom';
  for (const L of MAPW.labels){
    const p = P3(L.x, L.y, .4); if (p[0] < -200 || p[0] > +cv.dataset.w + 200 || p[1] < -40 || p[1] > +cv.dataset.h + 40) continue;
    const solved = [...Array(PER).keys()].filter(j => DONE.has(L.r * PER + j)).length;
    cx.font = `800 ${Math.round(scale * .55)}px "Baloo 2", sans-serif`; cx.lineWidth = 5; cx.strokeStyle = 'rgba(10,12,22,.75)'; cx.strokeText(SECTIONS[L.r].name, p[0], p[1]);
    cx.fillStyle = SECTIONS[L.r].col; cx.fillText(SECTIONS[L.r].name, p[0], p[1]);
    cx.font = `700 ${Math.round(scale * .3)}px "Baloo 2", sans-serif`; cx.strokeText(`${L.r + 1} · ${solved}/${PER} solved`, p[0], p[1] + scale * .38); cx.fillStyle = '#e8e6f2'; cx.fillText(`${L.r + 1} · ${solved}/${PER} solved`, p[0], p[1] + scale * .38);
  }
  cx.restore();
}
const perfects = () => [...DONE].filter(n => BEST[n] && BEST[n] <= LEVELS[n].min).length;
function openMap(){
  return load(0);
  logEnd(); inMap = true; LV = MAPL; tile = LV.tile; def = MAPW.def;
  state = {p: [['c', 0, MAPW.start[0], MAPW.start[1], 0, 0]], f: 0}; mapSafe = cloneSt(state); ctl = 0;     // on the world map you roll a single cube
  vis = {a: 0, b: 0, c: 0, d: 0}; status = 'play'; anim = null; pending = null; fallCell = null; selT = -1e9;
  walk = []; walkEnter = false; debris = null; sparks.length = 0; banner = null;
  $('bwin').hidden = true; 
  BXLOOK.head(-1, 'World map', 'The Shattered Isles', M3 ? PHT('Roll onto any well to play it. Tap to travel, drag to look around, pinch to zoom.', 'Roll onto any well to play it: every level is open. Click to travel, drag to look around, press 1 or 2 to turn the view, scroll to zoom.') : 'Roll onto any well to play it: every level is open. Click a square to travel there.', `${DONE.size} of ${LEVELS.length} Completed${perfects() ? ` · ${perfects()} perfect` : ''}`);
  document.body.classList.add('bx-map');
  camAng = .32; setLight(camAng); camF = null; resize(); ui();
  BXMUSIC.play('map');
  const k = newLit.size; if (M3){ M3.show([...newLit]); newLit.clear(); }
  if (DONE.size === LEVELS.length && !ENDED) setTimeout(() => inMap && ending(), M3 ? 2200 + k * 450 : 300);
}
/* the ending: every well is full */
function ending(){
  ENDED = true; try { localStorage.setItem('bxTrialEnded', '1'); } catch (e) {} BXMUSIC.play('end'); ui(); $('bend').hidden = true;
  const card = () => { $('bendstats').innerHTML = `<li>Levels completed <b>${DONE.size}</b></li><li>Perfect wins <b>${perfects()}</b></li>`; $('bend').hidden = false; };
  if (M3) M3.ending(card); else card();
}
/* clicking on the map: roll there by yourself if it's near, fly if it's far. Clicking a well also starts its level */
function travel(x, y){
  if (!inMap || (anim && anim.phase === 'fly')) return;
  const q = anim ? anim.landed : state.p[0], n = MAPW.pads.get(K(x, y)); if (!MAPW.free(x, y)) return;
  if (q[2] === x && q[3] === y){ if (n !== undefined && !anim) enterPad(n); return; }
  const path = MAPW.path(q[2], q[3], x, y, 16); walkEnter = true;
  if (path){ walk = path; if (!anim) runPending(); }
  else { walk = []; pending = null; const from = state.p[0].slice(); anim = {phase: 'fly', t0: performance.now(), dur: Math.min(1900, 900 + Math.hypot(x - q[2], y - q[3]) * 14), from, to: ['c', 0, x, y, 0, 0]}; sound('fly'); }
}
function enterPad(n){ const q = state.p[0]; MAPW.start = [q[2], q[3]]; sound('enter'); pending = null; walk = []; load(n); }

/* ---------- level state ---------- */
const isBridge = ch => ch >= 'a' && ch <= 'd' || ch === 'A' || ch === 'B';
let LV, ctl = 0, runT0 = 0, runT1 = 0, falls = 0, selT = -1e9;
function load(n, keep){                                               // keep: after a fall the level starts over, only the clock and the falls carry on
  const same = !inMap && n === lvl && LV; if (!keep) logEnd();
  inMap = false; lvl = n; def = n < 0 ? DAILY.def : LEVELS[n]; LV = compile(def); tile = LV.tile;
  state = initial(LV); ctl = state.p[0][5]; fixCtl();
  const b = bridgeBits(LV, state.p); vis = {}; for (let i = 0; i < 4; i++) vis['abcd'[i]] = (b >> i) & 1; vis.A = 1 - vis.a; vis.B = 1 - vis.b;
  goneT.clear(); sealV = LV.stars ? 1 : 0;
  moves = 0; if (!keep){ runT0 = 0; falls = 0; }
  status = 'play'; anim = null; pending = null; fallCell = null; queue = [];
  H = LV.H; W = LV.W;
  selT = state.p.length > 1 ? performance.now() : -1e9;               // with more than one piece, the one you start with lights up
  $('bwin').hidden = true; debris = null; sparks.length = 0;
  document.body.classList.remove('bx-map'); if (M3) M3.hide();
  if (n < 0){ BXLOOK.head(-1, `Daily puzzle ${DAILY.no}`, DAILY.date, `One new puzzle every day, the same one for everybody. In this one: ${partsOfDef(def)}.`, dayBest() ? `Your best: ${dayBest()}` : DAILY.mood); banner = null; }
  else { document.querySelectorAll('.trial-pick button').forEach(b => { b.classList.toggle('on', +b.dataset.t === n); b.onclick = () => { load(+b.dataset.t); b.blur(); }; }); BXLOOK.head(def.look, `Trial ${n + 1}`, def.name, def.text(), ''); banner = null; }
  if (!keep) BXMUSIC.play(def.look);
  saveProgress(); if (!keep && !same){ turn = null; resize(); chooseCam(); ang0 = camAng; setLight(ang0); } resize(); ui();   // starting over keeps the view you turned to
}
const pieceIds = () => { const lead = state.p.some(q => q[0] === 'o'); return state.p.filter(q => !((q[0] === 'm' || q[0] === 'w') && lead)).map(q => q[5]); };   // the echo can't be chosen while there is an obelisk to follow
function fixCtl(){ const ps = pieceIds(); if (!ps.includes(ctl)) ctl = ps[0]; }
function ui(){
  $('bl').textContent = inMap ? '–' : lvl < 0 ? 'Daily' : `${lvl + 1}/${LEVELS.length}`; $('bm').textContent = inMap ? '–' : moves;
  $('bprev').disabled = inMap || lvl <= 0; $('bnext').disabled = inMap || lvl < 0 || lvl === LEVELS.length - 1;
  $('brestart').disabled = inMap; $('bmapbtn').disabled = inMap; $('bdaily').classList.toggle('done', !!dayBest()); $('bdaily').textContent = dayBest() ? 'Daily puzzle ✓' : 'Daily puzzle'; $('bdaily').disabled = !inMap && lvl < 0; $('bview').hidden = !inMap || !M3; $('bstory').hidden = !inMap || !ENDED;
}
function resize(){
  const w = Math.min(cv.parentElement.clientWidth || 900, 1000), sh = document.documentElement.clientHeight, h = PH.tall() ? Math.round(Math.max(w * .62, Math.min(w * 1.05, sh - 378))) : PH.wide() ? Math.min(Math.round(w * .62), sh - 12) : Math.round(w * 0.62), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
  cv.dataset.w = w; cv.dataset.h = h; if (M3) M3.resize(w, h);
  if (tile){ turn = null; fitView(camAng, w, h); }
}
function setLight(ang){                                                       // the light belongs to the world: it is set once for the view a level starts with, and stays put when the camera goes round
  const la = ang - .3, l0 = [.45, .25, .85];
  LGT = [l0[0] * Math.cos(la) - l0[1] * Math.sin(la), l0[0] * Math.sin(la) + l0[1] * Math.cos(la), l0[2]];
}
function screenDirs(){
  const o = P3(CX, CY, 0), sv = {};                                           // which board direction each arrow key means on screen
  for (const [d, [dx, dy]] of Object.entries(DIRS)){ const p = P3(CX + dx, CY + dy, 0); sv[d] = [p[0] - o[0], p[1] - o[1]]; }
  const best = f => Object.keys(sv).reduce((a, b) => f(sv[b]) > f(sv[a]) ? b : a);
  SCR = {R: best(v => v[0]), L: best(v => -v[0]), D: best(v => v[1]), U: best(v => -v[1])};
}
/* point the camera from angle ang (radians, round the board) and zoom so the whole level fills the picture.
   On the world map the camera follows the obelisk instead */
function fitView(ang, w, h){
  YS = Math.sin(ang); YC = Math.cos(ang); tilt(inMap ? 46 : 37);
  if (inMap){
    const q = state.p[0], fb = fullBox(q), tgt = [(fb[0] + fb[3]) / 2, (fb[1] + fb[4]) / 2];
    if (!camF) camF = tgt.slice();
    CX = camF[0]; CY = camF[1]; DIST = 30; cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
    scale = w / 15; offX = w / 2; offY = h * .5; screenDirs(); return scale;
  }
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const k of tile.keys()){ const [x, y] = k.split(',').map(Number); a0 = Math.min(a0, x); a1 = Math.max(a1, x + 1); b0 = Math.min(b0, y); b1 = Math.max(b1, y + 1); }
  CX = (a0 + a1) / 2; CY = (b0 + b1) / 2; DIST = 4000;   // so far away that near and far look the same size
  cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
  offX = 0; offY = 0; scale = 1;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const zTop = LV.start.length > 1 || [...tile.values()].some(c => c === 'T' || c === '#') || LV.start[0][0] === 'r' ? 3.1 : 2.1;
  for (const k of tile.keys()){
    const [x, y] = k.split(',').map(Number), up = hAt(LV, x, y);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const z of [-1, up + zTop]){
      const p = P3(x + dx, y + dy, z); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
  }
  w -= PH.wide() ? 190 : 0;                                           // a phone held sideways: the arrows lie over the right corner, so the board keeps left of them
  scale = Math.min(Math.max(84, w * .104), (w - (PH.tall() ? 24 : 60)) / (x1 - x0), (h - (PH.phone ? 24 : 36)) / (y1 - y0));   // the owner wanted it a bit closer than the first version
  offX = w / 2 - (x0 + x1) / 2 * scale; offY = h / 2 - (y0 + y1) / 2 * scale;
  screenDirs(); return scale;
}
/* turning the view (1 and 2, or dragging): the board and the light stay where they are and the camera circles round them.
   Angle, zoom and centre are pulled to their new values by one and the same spring (no overshoot), so it speeds up and slows down gently,
   and pressing again half way just carries on. camAng = where the view comes to rest, VIEW = where it is right now */
let turn = null, VIEW = null, ang0 = 0;
const TURNW = 7.5, SPR = ['a', 's', 'x', 'y'];                             // how briskly it turns
function restView(ang, w, h){ fitView(ang, w, h); return {a: ang, s: scale, x: offX, y: offY}; }
function applyView(V){
  YS = Math.sin(V.a); YC = Math.cos(V.a); cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
  const q = turn ? turn.dip * Math.sin(2 * (V.a - ang0)) ** 2 : 0; scale = V.s * (1 - q); offX = V.x; offY = V.y;   // corner on, a long board needs a little more room: step back a touch on the way
}
function startTurn(){ if (turn) return; const w = +cv.dataset.w, h = +cv.dataset.h, V = restView(camAng, w, h); turn = {v: {a: 0, s: 0, x: 0, y: 0}, last: performance.now(), dip: 0, to: V, free: false}; VIEW = {...V}; }
function aimTurn(ang){                                                       // send the camera to this angle
  const w = +cv.dataset.w, h = +cv.dataset.h; camAng = ang; const V = restView(ang, w, h), m = fitView(ang0 + (Math.round((ang - ang0) / (Math.PI / 2)) + .5) * Math.PI / 2, w, h) * 1.07;
  turn.to = V; turn.dip = Math.max(turn.dip, 0, 1 - m / Math.min(V.s, VIEW.s)); fitView(ang, w, h); applyView(VIEW);
}
function turnView(s){
  if (inMap){ if (M3) M3.turn(s); return; }
  startTurn(); turn.free = false; aimTurn(ang0 + (Math.round((camAng - ang0) / (Math.PI / 2)) + s) * Math.PI / 2); sound('turn');
}
function dragTurn(da){ startTurn(); turn.free = true; aimTurn(camAng + da); }
function dropTurn(){ if (turn && turn.free){ turn.free = false; aimTurn(ang0 + Math.round((camAng - ang0) / (Math.PI / 2)) * Math.PI / 2); } }
function stepTurn(now){
  if (!turn || inMap) return;
  let dt = Math.max(0, Math.min(.05, (now - turn.last) / 1000)), far = 0; turn.last = now; const W0 = turn.free ? TURNW * 3 : TURNW, e = Math.exp(-W0 * dt);
  for (const k of SPR){ const x = VIEW[k] - turn.to[k], c = turn.v[k] + W0 * x; VIEW[k] = turn.to[k] + (x + c * dt) * e; turn.v[k] = (turn.v[k] - c * W0 * dt) * e; }   // the exact path of a critically damped spring
  far = Math.abs(VIEW.a - turn.to.a) * 400 + Math.abs(VIEW.s - turn.to.s) + Math.abs(VIEW.x - turn.to.x) + Math.abs(VIEW.y - turn.to.y);
  if (far < .12 && !turn.free){ const V = turn.to; turn = null; VIEW = V; applyView(V); } else applyView(VIEW);
}
/* the angle is always the same; what is chosen per level is which of the four sides of the board faces you: the one where the steps, the pieces at the
   start and an obelisk standing on any tile hide the least floor */
function chooseCam(){
  if (inMap){ camAng = SIDE; return; }
  const T = [...tile].map(([k, ch]) => { const [x, y] = k.split(',').map(Number); return {x, y, z: ch === '#' ? 1 : hAt(LV, x, y), w: ch === 'G' ? 3 : 1, mark: !'.#FW^'.includes(ch)}; });
  const steps = T.filter(t => t.z > 0).map(t => [t.x, t.y, 0, t.x + 1, t.y + 1, t.z]), start = LV.start.map(q => fullBox(q)); let best = null;
  for (let r = 0; r < 4; r++){
    const a = SIDE + r * Math.PI / 2, d = [-Math.sin(a) * CS, Math.cos(a) * CS, SN];
    const hides = (b, p) => { let t0 = 1e-4, t1 = 1e9; for (let k = 0; k < 3; k++){ let u = (b[k] - p[k]) / d[k], v = (b[k + 3] - p[k]) / d[k]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } return t0 < t1; };
    const lost = (bs, t) => { let n = 0; for (const [u, v] of [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]]) if (bs.some(b => hides(b, [t.x + u, t.y + v, t.z + .001]))) n += t.w / 5; return n; };
    const on = (b, t) => t.x >= b[0] && t.x < b[3] && t.y >= b[1] && t.y < b[4];
    let hid = 0; for (const t of T){ if (!start.some(b => on(b, t))) hid += lost(start.concat(steps), t) * .5; for (const o of T) if (o !== t) hid += lost([[o.x, o.y, o.z, o.x + 1, o.y + 1, o.z + 2]], t) / T.length; }
    for (const t of T) if (t.mark && !start.some(b => on(b, t))){ const h = lost(steps, t) / t.w; if (h > .3) hid += h * 60; if (lost(start, t) / t.w > .3) hid += 12; }       // a step must never hide a tile that matters (÷, portal, plate, well), nor a piece at the start if it can be helped
    start.forEach((q, i) => { const o = start.filter((_, j) => j !== i).concat(steps); let n = 0; for (const u of [.2, .8]) for (const v of [.2, .8]) for (const w of [.3, .7, 1]) if (o.some(b => hides(b, [q[0] + (q[3] - q[0]) * u, q[1] + (q[4] - q[1]) * v, q[2] + (q[5] - q[2]) * w + .001]))) n++; hid += n; });   // the pieces should not hide each other at the start
    if (!best || hid < best.hid - .01) best = {hid, a};
  }
  camAng = best.a;
}
function screenRect(b){
  let r = [1e9, 1e9, -1e9, -1e9];
  for (const v of boxVerts(b)){ const p = P3(v[0], v[1], v[2]); r = [Math.min(r[0], p[0]), Math.min(r[1], p[1]), Math.max(r[2], p[0]), Math.max(r[3], p[1])]; }
  return r;
}
function inHull(p, b){                                                       // is screen point p inside the outline of box b?
  const pts = boxVerts(b).map(v => P3(v[0], v[1], v[2])).sort((a, c) => a[0] - c[0] || a[1] - c[1]);
  const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], up = [];
  for (const q of pts){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of pts.slice().reverse()){ while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  return hull.every((a, i) => cr(a, hull[(i + 1) % hull.length], p) >= 0);
}
/* painter's order of two boxes that don't overlap: a plane between them, and whichever is on the camera's side is in front.
   -1: a goes first (b is in front), 1: b goes first, 0: they overlap */
/* which of two boxes to paint first: -1 = a, 1 = b, 0 = can't tell, 2 = no matter. If one side says a can't hide b and another side says b can't hide a, neither hides
   the other and there must be NO rule: a made-up one ties the rules into a knot, and then a tile gets painted over the one in front of it (it looked raised; owner, Dec 31, 2026) */
function order(a, b){
  let r = 0;
  for (let i = 0; i < 3; i++){
    const s = a[i + 3] <= b[i] + 1e-6 ? (cam[i] > (a[i + 3] + b[i]) / 2 ? -1 : 1) : b[i + 3] <= a[i] + 1e-6 ? (cam[i] > (b[i + 3] + a[i]) / 2 ? 1 : -1) : 0;
    if (s && r && s !== r) return 2;
    r = r || s;
  }
  return r;
}
window.addEventListener('resize', () => { if (tile) resize(); });

/* ---------- pieces as boxes ---------- */
const sp = () => window.BLOX_SPEED || 1;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const PILLAR_H = 1.2;
/* the whole piece's box: [x0, y0, z0, x1, y1, z1] */
function fullBox(q){ const [t, o, x, y, z] = q, n = LEN[t]; if (t === 'q') return o === 0 ? [x, y, z, x + 2, y + 2, z + 1] : o === 1 ? [x, y, z, x + 2, y + 1, z + 2] : [x, y, z, x + 1, y + 2, z + 2]; return o === 0 ? [x, y, z, x + 1, y + 1, z + n] : o === 1 ? [x, y, z, x + n, y + 1, z + 1] : [x, y, z, x + 1, y + n, z + 1]; }
/* the solid parts: one box, or the split obelisk's two cubes, plus the two ends of the beam between them */
function partsOf(q, lift = 2){
  const [t, o, x, y, z] = q;
  if (t !== 'r') return {boxes: [fullBox(q)]};
  if (o === 0) return {boxes: [[x, y, z, x + 1, y + 1, z + 1], [x, y, z + lift, x + 1, y + 1, z + lift + 1]], beam: [[x + .5, y + .5, z + 1], [x + .5, y + .5, z + lift]], gap: [x + .3, y + .3, z + 1, x + .7, y + .7, z + Math.max(1.01, lift)], gc: [x, y, z + 1]};
  if (o === 1) return {boxes: [[x, y, z, x + 1, y + 1, z + 1], [x + 2, y, z, x + 3, y + 1, z + 1]], beam: [[x + 1, y + .5, z + .5], [x + 2, y + .5, z + .5]], gap: [x + 1, y + .3, z + .3, x + 2, y + .7, z + .7], gc: [x + 1, y, z]};
  return {boxes: [[x, y, z, x + 1, y + 1, z + 1], [x, y + 2, z, x + 1, y + 3, z + 1]], beam: [[x + .5, y + 1, z + .5], [x + .5, y + 2, z + .5]], gap: [x + .3, y + 1, z + .3, x + .7, y + 2, z + .7], gc: [x, y + 1, z]};
}
/* the piece you switched to glows for 4 seconds, then fades out over 1 */
const hlAt = now => { const e = now - selT; return e < 0 ? 0 : e < 4000 ? 1 : e < 5000 ? 1 - (e - 4000) / 1000 : 0; };
function gapFree(st, g){                                                  // the beam only shows while nothing sits in the gap
  if (groundTop(LV, 0, g[0], g[1]) > g[2]) return false;
  return !st.p.some(q => vox(q[0], q[1], q[2], q[3], q[4]).some(v => v[0] === g[0] && v[1] === g[1] && v[2] === g[2]));
}
function renderBlocks(now){
  const list = [], a = anim, t = a ? Math.min(1, (now - a.t0) / a.dur) : 0;
  const src = a && a.phase === 'roll' ? a.from : a && a.phase === 'fall' ? a.res.st : state;
  const many = !inMap && (src.p.length > 1 || (a && a.from && a.from.p.length > 1));
  const addPiece = (q, o, lift) => {
    const P = partsOf(q, lift), hero = HERO(q[0]);
    if (q[0] === 'q') o.slab = true; if (q[0] === 'm') o.pearl = true; if (q[0] === 'n') o.blue = true;
    o.hl = many && (q[5] === ctl || q[0] === 'w') && status === 'play' ? hlAt(now) : 0;
    if (!hero) o.style = 'helper';
    const two = a && a.phase === 'roll' && a.steps ? a.steps.find(s => s.who === q[5]) : null;
    if (two){ o.d = two.d; o.th = ease(t) * Math.PI / 2; o.pivot = fullBox(q); o.dz = (two.landed[4] - q[4]) * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2); }
    else if (a && a.clash && (q[0] === 'o' || q[0] === 'm' || q[0] === 'w')){ o.d = q[0] === 'm' ? {U: 'D', D: 'U', L: 'R', R: 'L'}[a.d] : a.d; o.th = Math.sin(t * Math.PI) * .16; o.pivot = fullBox(q); o.dz = 0; }
    else if (a && a.phase === 'roll' && !a.steps && a.who === q[5]){ o.d = a.d; o.th = ease(t) * Math.PI / 2; o.pivot = fullBox(q); o.dz = (a.landed[4] - q[4]) * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2); }
    if (a && a.phase === 'drop' && a.who === q[5]) o.dz = a.res.drop * (1 - (q[4] < 0 ? ease(t) : t * t));   // into a socket it slides, slow at both ends
    if (a && a.phase === 'fall' && a.res.who === q[5]){ if (debris) return; const ft = Math.max(0, (now - a.t0 - 120) / 1000); o.dz = -ft * ft * 18; o.alpha = Math.max(0, 1 - ft * 1.5); }
    P.boxes.forEach(b => {
      let bb = b;
      if (b[2] < 0 && !(a && a.phase === 'fall')){                         // in a socket: what is above the floor shows, down to just its top
        const z0 = b[2] + (o.dz || 0), z1 = b[5] + (o.dz || 0);
        if (!o.th){ list.push({box: [b[0], b[1], Math.min(z1 - .002, Math.max(0, z0)), b[3], b[4], z1], o: {...o, dz: 0, sunk: [b[0], b[1], z0, b[3], b[4], z1]}, id: q[5], hero}); return; }
        bb = [b[0], b[1], 0, b[3], b[4], Math.max(.002, b[5])];
      }
      list.push({box: bb, o: {...o}, id: q[5], hero});
    });
    if (P.beam) list.push({box: P.gap, o: o.th || gapFree(src, P.gc) ? {...o} : {...o, alpha: (o.alpha ?? 1) * .6}, id: q[5], beam: P.beam});   // the light goes straight through a block between the halves
  };
  for (const q of src.p){
    if (a && a.phase === 'flip' && a.id === q[5]) continue;
    if (a && a.phase === 'port' && a.id === q[5]){                      // sinks into one portal, rises out of the other
      const first = t < .5, u = first ? ease(1 - t * 2) : ease(t * 2 - 1), c = first ? a.a : a.b;
      if (u > .02) addPiece([q[0], 0, c[0], c[1], hAt(LV, c[0], c[1]), q[5]], {scaleIn: u}, 2); continue;
    }
    addPiece(q, {}, 2);
  }
  if (debris) debris.chunks.forEach(c => list.push({chunk: c, id: -3}));
  if (a && a.phase === 'flip'){                                        // the top half lifts up (split) or settles down (join)
    const q = a.piece, e = a.kind === 'split' ? ease(t) : 1 - ease(t);
    addPiece(['r', 0, q[2], q[3], q[4], q[5]], {}, 1 + e);
  }
  if (a && a.phase === 'home'){                                        // it fits the hole exactly and drops straight through
    const P = partsOf(a.piece), t2 = Math.min(1, (now - a.t0) / (560 * sp())), s = t2 * t2 * (fullBox(a.piece)[5] - a.piece[4] + .02);
    P.boxes.forEach(b => { if (b[5] - s > b[2] - b[2] + .002 + a.piece[4]) list.push({box: [b[0], b[1], Math.max(a.piece[4], b[2] - s), b[3], b[4], b[5] - s], o: {pearl: a.piece[0] === 'm', blue: a.piece[0] === 'n'}, id: -1, hero: true}); });
  }
  for (const [k, ch] of tile) if (ch === '#'){ const [x, y] = k.split(',').map(Number); list.push({box: [x, y, 0, x + 1, y + 1, 1], o: {style: 'pillar'}, id: -2}); }   // low stone steps
  return list;
}
/* draw tiles and pieces back to front. Two boxes that don't overlap always have a flat plane between them,
   and the one on the camera's side of it is in front: that gives a correct order even for steps, stacks and rolling blocks */
function drawScene(tiles, blocks, now){
  const objs = tiles.map(t => ({b: t.box, tile: t})).concat(blocks.map(k => ({b: k.chunk ? chunkBox(k.chunk) : vertsBox(boxGeom(k.box, k.o)), blk: k})));
  objs.forEach(o => { o.r = screenRect(o.b); o.d = ((o.b[0] + o.b[3]) / 2 - cam[0]) ** 2 + ((o.b[1] + o.b[4]) / 2 - cam[1]) ** 2 + ((o.b[2] + o.b[5]) / 2 - cam[2]) ** 2; o.after = []; o.n = 0; });
  for (let i = 0; i < objs.length; i++) for (let j = i + 1; j < objs.length; j++){
    const A = objs[i], B = objs[j];
    if (A.r[2] <= B.r[0] || B.r[2] <= A.r[0] || A.r[3] <= B.r[1] || B.r[3] <= A.r[1]) continue;   // not overlapping on screen
    let r = order(A.b, B.b); if (r === 2) continue;
    if (!r && !A.tile && !B.tile && !A.blk.beam !== !B.blk.beam) r = A.blk.beam ? 1 : -1;   // the light shows through whatever it crosses
    if (!r) r = A.tile && !B.tile ? -1 : B.tile && !A.tile ? 1 : A.d > B.d ? -1 : 1;
    if (r < 0){ A.after.push(B); B.n++; } else { B.after.push(A); A.n++; }
  }
  const left = new Set(objs);
  while (left.size){
    let pick = null;
    for (const o of left) if (!o.n && (!pick || o.d > pick.d)) pick = o;
    if (!pick) for (const o of left) if (!pick || o.d > pick.d) pick = o;   // a rare loop: fall back to distance
    left.delete(pick); pick.after.forEach(o => o.n--);
    if (pick.tile) drawTile(pick.tile, now);
    else if (pick.blk.chunk) drawChunk(pick.blk.chunk);
    else if (pick.blk.beam) drawBlockBeam(pick.blk);
    else if (pick.blk.o.sunk) drawSunk(pick.blk);
    else drawBox(pick.blk.box, null, pick.blk.o);
  }
}
/* playtest mode: open the page with ?playtest. It keeps notes on this computer only (time, moves, falls, restarts, levels given up, and how each win felt)
   and "Copy report" turns them into text the players can send to us. Ordinary visitors never see any of it */
const TESTING = true;
let LOG = {}; try { LOG = JSON.parse(localStorage.getItem('bxTrialLog') || '{}'); } catch (e) {}
try { if (!localStorage.getItem('bxTrialV4')){ localStorage.setItem('bxTrialV4', '1'); const old = LOG; LOG = {}; for (const n of Object.keys(old).map(Number)) if (n !== 6) LOG[n > 6 ? n - 1 : n] = old[n]; localStorage.setItem('bxTrialLog', JSON.stringify(LOG)); } } catch (e) {}
const logOf = n => LOG[n] = LOG[n] || {tries: 0, wins: 0, left: 0, secs: 0, moves: 0, falls: 0, first: 0, feel: ''};
function logSave(){ try { localStorage.setItem('bxTrialLog', JSON.stringify(LOG)); } catch (e) {} }
/* play records (owner's friend asked, Dec 27, 2026): one record per try, so we can see where people get stuck. Per roll: piece, direction, tenths of a second of thinking, ! = it fell.
   Nothing about the player is kept: no name, no number, no cookie. The last 200 tries stay on this computer (bxRuns). When STATS_URL holds the address of our own collector
   (tools/stats/), each try is also sent there, only from the real site and not when the browser asks not to be tracked. The board itself goes along, so a level that is replaced later never mixes with the old one */
const STATS_URL = '';
const SENDING = !!STATS_URL && /(^|\.)thinklabarcade\.com$/.test(location.hostname) && !navigator.webdriver && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
let RUN = null, runT = 0, triesHere = {};
function recStep(d){
  const t = performance.now(); if (!RUN){ triesHere[lvl] = (triesHere[lvl] || 0) + 1; RUN = {n: lvl, b: def.rows.join('/') + (def.up ? '__' + def.up.join('/') : ''), min: def.min, again: lvl >= 0 && DONE.has(lvl) ? 1 : 0, nth: triesHere[lvl], p: []}; runT = t; }
  if (RUN.p.length < 800) RUN.p.push(ctl + d + Math.min(9999, Math.round((t - runT) / 100))); runT = t;
}
function recFall(){ if (RUN && RUN.p.length && RUN.p.length < 800) RUN.p[RUN.p.length - 1] += '!'; }
function recEnd(win){
  const r = RUN; RUN = null; if (!r || !r.p.length) return;
  const o = {v: 1, n: r.n, b: r.b, min: r.min, win: win ? 1 : 0, again: r.again, nth: r.nth, secs: Math.round(((win ? runT1 : performance.now()) - runT0) / 1000), moves, falls, p: r.p.join(' ')};
  try { const all = JSON.parse(localStorage.getItem('bxTrialRuns') || '[]'); all.push(o); localStorage.setItem('bxTrialRuns', JSON.stringify(all.slice(-200))); } catch (e) {}
  if (SENDING) try { navigator.sendBeacon(STATS_URL, JSON.stringify(o)); } catch (e) {}
}
addEventListener('pagehide', () => { if (!inMap && status !== 'won') recEnd(false); });
function logEnd(win){
  if (!inMap && LV && (win || status !== 'won')) recEnd(win);                                                       // a try is over: won, started again, or walked away from
  if (!TESTING || inMap || lvl < 0 || !LV || !runT0 || (status === 'won' && !win)) return; const l = logOf(lvl);
  l.tries++; l.secs += Math.round(((win ? runT1 : performance.now()) - runT0) / 1000); l.moves += moves; l.falls += falls;
  if (win){ if (!l.wins) l.first = moves; l.wins++; } else l.left++; logSave();
}
function logReport(){
  return 'Bloxorium play report\nlevel | how it felt | tries | wins | time | moves in first win (least possible) | falls\n' + Object.keys(LOG).map(Number).sort((a, b) => a - b).map(n => { const l = LOG[n];
    return `${n + 1} | ${l.feel || (l.wins ? '-' : 'NOT SOLVED')} | ${l.tries} | ${l.wins} | ${fmtTime(l.secs * 1000)} | ${l.first || '-'} (${LEVELS[n].min}) | ${l.falls}`; }).join('\n') + '\n\nEvery try (for tools/bloxorium/plays.js):\n' + (localStorage.getItem('bxTrialRuns') || '[]');
}
function testUi(){
  if (!TESTING) return; const f = document.createElement('div'); f.className = 'bx-feel'; f.innerHTML = '<span>How did you solve it?</span>' + ['Too easy', 'Worked it out', 'Got lucky', 'Too hard'].map(t => `<button class="btn">${t}</button>`).join('');
  f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; logOf(lvl).feel = b.textContent; logSave(); f.querySelectorAll('button').forEach(x => x.classList.toggle('go', x === b)); });
  $('bwinmin').after(f); testUi.f = f;
  const c = document.createElement('button'); c.className = 'btn go'; c.textContent = 'Copy play report'; $('bsound').after(c);
  c.addEventListener('click', () => { const t = logReport(), ok = () => { c.textContent = 'Copied!'; setTimeout(() => c.textContent = 'Copy play report', 1500); }, old = () => { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); ok(); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, old); else old(); });
}

/* a stone sliding down into a socket: the whole stone is drawn where it is, but cut off at the floor */
function drawSunk(k){
  const V = boxVerts(k.box), c = [0, 1, 2].map(i => (k.box[i] + k.box[i + 3]) / 2);
  cx.save(); cx.beginPath();
  for (const [idx, n] of FACES){
    if (n[0] * (cam[0] - c[0]) + n[1] * (cam[1] - c[1]) + n[2] * (cam[2] - c[2]) <= 0) continue;
    idx.forEach((i, j) => { const p = P3(...V[i]); if (j) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); }); cx.closePath();
  }
  cx.clip(); drawBox(k.o.sunk, null, k.o); cx.restore();
}
function drawBlockBeam(k){
  const o = k.o, pts = k.beam.map(p => { const v = o.th ? rotPoint(p, o.pivot, o.d, o.th, false) : p; return [v[0], v[1], v[2] + (o.dz || 0)]; });
  drawBeam(pts[0], pts[1], o.alpha ?? 1, o.hl || 0);
}

/* ---------- breaking: when a roll goes wrong the piece really breaks (or topples off the edge) instead of sinking through the floor.
   Small rigid bodies: each has its own corners and faces, falls, bounces on tiles and pieces, and drops into holes ---------- */
let debris = null, banner = null; const sparks = [];
const crossV = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mulM = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
function turnM(m, w, dt){                                                   // turn a rotation matrix by the spin w
  const a = Math.hypot(...w) * dt; if (a < 1e-6) return m;
  const k = w.map(v => v / Math.hypot(...w)), c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = k;
  const r = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c], o = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]);
  return o;
}
const chunkVerts = c => c.v.map(p => { const r = mulM(c.R, p); return [r[0] + c.c[0], r[1] + c.c[1], r[2] + c.c[2]]; });
function mkChunk(verts, faces, opt){                                         // verts in board coordinates; faces: {i: corner numbers, inner}
  const n = verts.length, c = [0, 1, 2].map(k => verts.reduce((a, v) => a + v[k], 0) / n), size = Math.max(...verts.map(v => dist3(v, c)));
  return {c, v: verts.map(v => v.map((q, k) => q - c[k])), faces, R: [1, 0, 0, 0, 1, 0, 0, 0, 1], vel: [0, 0, 0], w: [0, 0, 0], k2: size * size * .32, seed: Math.random() * 360, ...opt};
}
const wholeChunk = (b, opt) => mkChunk(boxVerts(b), FACES.map(f => ({i: f[0]})), opt);
/* cut a box in two across its longest side, with a jagged break; both halves fit together */
function halves(b, axis, opt){
  const u = (axis + 1) % 3, w = (axis + 2) % 3, mid = (b[axis] + b[axis + 3]) / 2, out = [];
  const at = (a, s, t) => { const p = [0, 0, 0]; p[axis] = a; p[u] = b[u] + (b[u + 3] - b[u]) * s; p[w] = b[w] + (b[w + 3] - b[w]) * t; return p; };
  const ringUV = [[0, 0], [.5, 0], [1, 0], [1, .5], [1, 1], [.5, 1], [0, 1], [0, .5]], off = ringUV.map((_, i) => (i % 2 ? 1 : -1) * (.05 + Math.random() * .13)), mo = (Math.random() - .5) * .3;
  for (const side of [0, 1]){
    const end = side ? b[axis + 3] : b[axis], V = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => at(end, s, t)).concat(ringUV.map(([s, t], i) => at(mid + off[i], s, t)), [at(mid + mo, .5, .5)]);
    const F = [{i: [0, 1, 2, 3]}]; for (let k = 0; k < 4; k++) F.push({i: [k, (k + 1) % 4, 4 + (k * 2 + 2) % 8, 4 + k * 2 + 1, 4 + k * 2]});
    for (let k = 0; k < 8; k++) F.push({i: [12, 4 + k, 4 + (k + 1) % 8], inner: true});
    out.push(mkChunk(V, F, opt));
  }
  return out;
}
/* work out what goes wrong with the piece that fell, and set the bits in motion */
function breakUp(res, d){
  const q = res.st.p.find(p => p[5] === res.who); if (!q) return null;
  const [t, o, x, y, z] = q, dv = DIRV[d] || [0, 0], occ = occOf(res.st.p, res.st.p.indexOf(q)), bits = bridgeBits(LV, res.st.p, res.st.f);
  const spiky = c => LV.tile.get(K(c[0], c[1])) === '^', open = c => isBridge(LV.tile.get(K(c[0], c[1]))) || LV.tile.get(K(c[0], c[1])) === 'W';
  const gh = (a, b) => { const k = K(a, b); if (res.fragile && res.fragile[0] === a && res.fragile[1] === b) return NOFLOOR; const g = below(LV, bits, occ, a, b, z + .5 | 0); return g === -2 ? NOFLOOR : g; };
  const solid = (a, b) => gh(a, b) > z - .5, cells = bottoms(t, o, x, y, z), sup = cells.filter(c => solid(c[0], c[1])), hang = cells.filter(c => !solid(c[0], c[1]));
  const inHole = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(e => solid(c[0] + e[0], c[1] + e[1])).length >= 3 || LV.tile.get(K(c[0], c[1])) === 'O';
  const stone = !HERO(t), pearl = t === 'm', D = {chunks: [], t: performance.now(), gh: (a, b) => spiky([a, b]) ? 0 : gh(a, b), snap: false}, box = fullBox(q), opt = {stone, pearl, blue: t === 'n'}, rnd = a => (Math.random() - .5) * a;
  const spin = (c, s) => { c.w = [-dv[1] * s + rnd(.6), dv[0] * s + rnd(.6), rnd(.8)]; };
  const parts = t === 'r' ? partsOf(q).boxes : null;
  const axis = o === 0 && t !== 'q' ? 2 : t === 'q' ? (o === 2 ? 1 : 0) : o === 1 ? 0 : 1;
  const lower = hang.some(c => gh(c[0], c[1]) > NOFLOOR);                     // the other half hits something lower down
  if (hang.some(spiky)){                                                     // spikes: the half that came down on them bursts into tiny pieces, the other half is left lying there broken
    D.snap = true; const ax = t === 'q' && o === 0 && hang.length < 4 && hang.every(c => c[1] === hang[0][1]) && hang.length === 2 ? 1 : axis;
    const two = parts || cutBox(box, ax), on = b => hang.some(c => spiky(c) && c[0] >= b[0] - .1 && c[0] < b[3] - .1 && c[1] >= b[1] - .1 && c[1] < b[4] - .1), solidHalf = parts ? null : halves(box, ax, opt);
    two.forEach((b, i) => {
      const upTop = ax === 2 && !parts && i === 1;                           // standing up: only the bottom half meets the spikes
      if (on(b) && !upTop && !(parts && o === 0 && i === 1)){ crumbs(D, b, stone, dv); return; }
      const c = parts ? wholeChunk(b, opt) : solidHalf[i], s = i ? 1 : -1;
      if (ax === 2 || parts && o === 0){ c.vel = [dv[0] * 1.5, dv[1] * 1.5, 1.2]; spin(c, 3.2); }
      else { c.vel = [0, 0, 1.9]; c.vel[ax] = s * .8; c.w = [rnd(1), rnd(1), rnd(1.6)]; c.w[ax === 0 ? 1 : 0] += (ax === 0 ? 1 : -1) * s * 1.8; }
      D.chunks.push(c);
    });
    const c = hang.find(spiky); puffAt([c[0] + .5, c[1] + .5, z + .5], stone); sound('spikes');
  } else if (res.fragile){                                                          // the tile gives way: the piece goes down with it, whole, tilting as it drops
    (parts || [box]).forEach(b => D.chunks.push(wholeChunk(b, {...opt, ghost: true, sink: true, wait: CRACKW}))); shardsAt(D, [res.fragile[0] + .5, res.fragile[1] + .5, z - .3], 7, 'tile'); sound('crumble');
  } else if (hang.some(c => open(c) || inHole(c)) || lower && sup.length){                       // over a hole, a socket, or half on something: it snaps in two
    const two = parts ? parts.map(b => wholeChunk(b, opt)) : halves(box, axis, opt); D.snap = true;
    two.forEach((c, i) => {
      const cell = [Math.floor(c.c[0]), Math.floor(c.c[1])], over = axis === 2 && !parts ? true : gh(cell[0], cell[1]) === NOFLOOR;
      if (axis === 2){                                                       // came down upright on a hole: the bottom drops in, the top breaks off and topples on
        if (i === 0){ c.ghost = true; c.vel = [0, 0, -1.5]; c.w = [rnd(.5), rnd(.5), 0]; }
        else { c.vel = [dv[0] * 3.1, dv[1] * 3.1, 2.4]; spin(c, 5.5); }
      } else if (over){ c.ghost = true; c.vel = [0, 0, -1]; c.w = [rnd(.5), rnd(.5), 0]; const s = i ? 1 : -1; c.w[axis === 0 ? 1 : 0] += (axis === 0 ? 1 : -1) * s * .5; }
      else { const s = i ? 1 : -1; c.vel = [0, 0, 1.6]; c.vel[axis] = s * .7; c.w = [rnd(1), rnd(1), rnd(1.4)]; c.w[axis === 0 ? 1 : 0] += (axis === 0 ? 1 : -1) * -s * 1.6; }
      D.chunks.push(c);
    });
    const m = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2]; shardsAt(D, m, 16, stone ? 'stone' : 'dark'); puffAt(m, stone); sound('snap');
  } else if (sup.length){                                                    // half over the edge of the island: it topples off
    const m = a => [a.reduce((s, c) => s + c[0], 0) / a.length, a.reduce((s, c) => s + c[1], 0) / a.length], A = m(sup), B = m(hang), e = [Math.sign(Math.round((B[0] - A[0]) * 2)), Math.sign(Math.round((B[1] - A[1]) * 2))];
    if (!e[0] && !e[1]){ e[0] = dv[0]; e[1] = dv[1]; } if (e[0]) e[1] = 0;
    const k = e[0] ? 0 : 1, s = e[k], at = s > 0 ? Math.max(...sup.map(c => c[k])) + 1 : Math.min(...sup.map(c => c[k])), piv = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, z]; piv[k] = at;
    const TB = {piv, k, s, ax: [-e[1], e[0], 0], ang: 0, om: 0, c: piv.slice(), R: [1, 0, 0, 0, 1, 0, 0, 0, 1], vel: null};   // one body that tips over the edge, slides off and drops
    for (const b of parts || [box]) for (const out of [0, 1]){                 // drawn as two skins, the part over the stone and the part over the drop, so each is in front of or behind the right columns
      const r = b.slice(); r[out === (s > 0 ? 1 : 0) ? k : k + 3] = Math.max(b[k], Math.min(b[k + 3], at)); if (r[k + 3] - r[k] < .01) continue;
      const cut = b[k] < at - .01 && b[k + 3] > at + .01, c = wholeChunk(r, {...opt, ghost: true, sink: true, body: TB, out}); c.off = c.c.map((q, i) => q - piv[i]); if (cut) c.seam = c.v.map((v, i) => Math.abs(v[k] + c.c[k] - at) < .01); D.chunks.push(c);
    }
    sound('fall');
  } else {                                                                   // clean over the edge: it keeps on rolling, down into the clouds
    const go = res.rest === NOFLOOR, k = dv[0] ? 0 : 1, s = dv[k]; (parts || [box]).forEach(b => { const c = wholeChunk(b, {...opt, ghost: true, sink: true}); if (go){ c.vel = [dv[0] * 2.4, dv[1] * 2.4, 0]; c.w = [-dv[1] * 4.6, dv[0] * 4.6, 0]; c.edge = {k, s, at: s > 0 ? box[k] : box[k + 3]}; } D.chunks.push(c); }); sound('fall');
  }
  return D;
}
const cutBox = (b, ax) => [0, 1].map(s => { const r = b.slice(), m = (b[ax] + b[ax + 3]) / 2; r[ax + (s ? 0 : 3)] = m; return r; });
/* a block smashed on the spikes: its whole body turns into a heap of small broken bits */
function crumbs(D, b, stone, dv){
  const n = [0, 1, 2].map(k => Math.round((b[k + 3] - b[k]) * 4)), mid = [0, 1, 2].map(k => (b[k] + b[k + 3]) / 2), J = new Map();
  const at = (...g) => { const k = g.join(); if (!J.has(k)) J.set(k, g.map((q, a) => b[a] + (b[a + 3] - b[a]) * q / n[a] + (q > 0 && q < n[a] ? (Math.random() - .5) * .14 : 0))); return J.get(k); };   // neighbours share their corners, so it starts as a perfect block
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let l = 0; l < n[2]; l++){
    const v = []; for (let c = 0; c < 8; c++) v.push(at(i + (c & 1), j + (c >> 1 & 1), l + (c >> 2 & 1)));
    const outside = f => { const nn = f[1]; return nn[0] > 0 ? i === n[0] - 1 : nn[0] < 0 ? !i : nn[1] > 0 ? j === n[1] - 1 : nn[1] < 0 ? !j : nn[2] > 0 ? l === n[2] - 1 : !l; };
    const c = mkChunk(v, FACES.map(f => ({i: f[0], inner: !outside(f)})), {stone, shard: true}), o = c.c.map((q, k) => q - mid[k]), p = 1.6 + Math.random() * 2.6;
    c.vel = [o[0] * p * 1.9 + dv[0] * .7, o[1] * p * 1.9 + dv[1] * .7, 1 + Math.random() * 3 + o[2] * 3]; c.w = [0, 0, 0].map(() => (Math.random() - .5) * 16); D.chunks.push(c);
  }
}
function shardsAt(D, m, n, kind){
  for (let i = 0; i < n; i++){
    const s = .05 + Math.random() * .1, p = m.map((v, k) => v + (Math.random() - .5) * (k === 2 ? .5 : .8)), b = [p[0] - s, p[1] - s * .7, p[2] - s * .6, p[0] + s, p[1] + s * .7, p[2] + s * .6];
    const c = mkChunk(boxVerts(b).map(v => v.map(q => q + (Math.random() - .5) * s)), FACES.map(f => ({i: f[0], inner: kind === 'dark' && Math.random() < .5})), {stone: kind !== 'dark', tile: kind === 'tile', shard: true});
    const a = Math.random() * 7; c.vel = [Math.cos(a) * (1 + Math.random() * 2), Math.sin(a) * (1 + Math.random() * 2), 1.5 + Math.random() * 3.5]; if (kind === 'tile') c.vel = c.vel.map((v, k) => k === 2 ? -1 - Math.random() * 2 : v * .15); c.ghost = kind === 'tile'; c.w = [0, 0, 0].map(() => (Math.random() - .5) * 18); D.chunks.push(c);
  }
}
function puffAt(m, stone){ for (let i = 0; i < 9; i++){ const a = Math.random() * 7; sparks.push({k: 'puff', p: [m[0], m[1], m[2] - .3], v: [Math.cos(a) * 1.3, Math.sin(a) * 1.3, .5 + Math.random()], t0: performance.now(), life: 700 + Math.random() * 400, r: .2 + Math.random() * .25, stone}); } }
function stepDebris(now){
  const D = debris; if (!D) return; let dt = Math.min(.06, (now - D.t) / 1000 / sp()); D.t = now; const N = 6; dt /= N; if (dt <= 0) return;
  for (let s = 0; s < N; s++) for (const c of D.chunks){
    if (c.wait > 0){ c.wait -= dt; continue; }
    if (c.body){
      const B = c.body; if (c === D.chunks.find(q => q.body === B)){
        if (!B.vel){ B.om += (9 + 15 * Math.sin(B.ang)) * dt; B.ang += B.om * dt; B.R = turnM([1, 0, 0, 0, 1, 0, 0, 0, 1], B.ax, B.ang); if (B.ang > 1.3){ B.vel = [0, 0, -1.5]; B.vel[B.k] = B.s * 1.9; } }   // tipping over the edge
        else { B.vel[2] -= 20 * dt; for (let k = 0; k < 3; k++) B.c[k] += B.vel[k] * dt; B.ang += B.om * dt * .8; B.R = turnM([1, 0, 0, 0, 1, 0, 0, 0, 1], B.ax, B.ang); }
      }
      const r = mulM(B.R, c.off); c.c = r.map((q, k) => q + B.c[k]); c.R = B.R; c.edge = B.vel || c.out ? {k: B.k, s: B.s, at: B.piv[B.k]} : null; c.floor = B.vel || c.out ? null : B.piv[2]; continue;
    }
    c.vel[2] -= 20 * dt; for (let k = 0; k < 3; k++) c.c[k] += c.vel[k] * dt; c.R = turnM(c.R, c.w, dt);
    if (c.ghost || c.c[2] < -3) continue;
    let deep = 0, dv = null;
    for (const v of c.v){ const r = mulM(c.R, v), p = [r[0] + c.c[0], r[1] + c.c[1], r[2] + c.c[2]], g = D.gh(Math.floor(p[0]), Math.floor(p[1])), pen = g - p[2]; if (g === NOFLOOR || pen <= 0 || pen > .55) continue;
      const vp = crossV(c.w, r).map((q, k) => q + c.vel[k]); if (vp[2] < 0){                       // this corner hits the ground: push back
        const rn = [r[1], -r[0], 0], j = -(1 + (c.shard ? .35 : .12)) * vp[2] / (1 + (rn[0] * rn[0] + rn[1] * rn[1]) / c.k2) * .5;
        c.vel[2] += j; c.w[0] += rn[0] * j / c.k2; c.w[1] += rn[1] * j / c.k2;
        const f = [-vp[0] * .1, -vp[1] * .1, 0], tq = crossV(r, f); for (let k = 0; k < 3; k++){ c.vel[k] += f[k]; c.w[k] += tq[k] / c.k2 * .6; }
      }
      if (pen > deep) deep = pen; }
    if (deep){ c.c[2] += deep * .5; for (let k = 0; k < 3; k++) c.w[k] *= .985; }
  }
}
function chunkBox(c){                                                        // the room a chunk takes up; one that went over an edge never counts as being on the stone's side of it
  const r = vertsBox(chunkVerts(c)), e = c.edge; if (e){ if (e.s > 0) r[e.k] = Math.max(r[e.k], e.at); else r[e.k + 3] = Math.min(r[e.k + 3], e.at); if (r[e.k + 3] <= r[e.k]){ if (e.s > 0) r[e.k + 3] = e.at + .01; else r[e.k] = e.at - .01; } }
  if (c.floor != null){ r[2] = Math.max(r[2], c.floor); r[5] = Math.max(r[5], r[2] + .01); } return r;
}
let SINKC = null;
/* a piece sinking into the clouds: painted on a sheet of its own, thinned out from below, then laid over the picture (so nothing behind it is touched) */
function drawSinking(c, al = 1){
  const V = chunkVerts(c), zs = V.map(v => v[2]), lo = Math.min(...zs), hi = Math.max(...zs); if (deepFog(hi) >= .995) return;
  if (deepFog(lo) <= 0){ paintChunk(c, V, al); return; }
  const deep = deepFog(lo) * .5 + deepFog((lo + hi) / 2) * .5, out = al * (1 - deep) ** 1.3; if (out < .015) return;   // the deeper it is, the softer it gets: no hard shape or coloured line is ever left standing in the clouds
  if (!SINKC) SINKC = document.createElement('canvas'); if (SINKC.width !== cv.width || SINKC.height !== cv.height){ SINKC.width = cv.width; SINKC.height = cv.height; }
  const g = SINKC.getContext('2d'), keep = cx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SINKC.width, SINKC.height); g.setTransform(cx.getTransform());
  cx = g; try { paintChunk(c, V, 1, Math.max(0, 1 - deep * 3.2)); } finally { cx = keep; }
  const a = P3(c.c[0], c.c[1], hi), b = P3(c.c[0], c.c[1], lo), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, `rgba(0,0,0,${1 - (1 - deepFog(hi + (lo - hi) * i / 6)) ** 2.4})`);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.setTransform(keep.getTransform()); g.fillStyle = gr; g.fillRect(-9999, -9999, 29999, 29999); g.restore();
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = out; const bl = deep * scale * .3 * cv.width / +cv.dataset.w; if (bl > .6 && 'filter' in cx) cx.filter = `blur(${bl.toFixed(1)}px)`; cx.drawImage(SINKC, 0, 0); cx.restore();
}
function drawChunk(c){
  if (c.sink){ drawSinking(c); return; }
  const V = chunkVerts(c), age = debris ? (frameNow - debris.t0) / debris.dur : 1, a = Math.max(0, Math.min(1, (1 - age) * 5)) * (c.c[2] < -1 ? Math.max(0, 1 + (c.c[2] + 1) * .45) : 1); if (a <= 0) return;
  if (!c.shard && c.c[2] < -.6){ drawSinking(c, Math.max(0, Math.min(1, (1 - age) * 5))); return; }
  paintChunk(c, V, a);
}
function paintChunk(c, V, a, line = 1){                                       // line: how strong the coloured edges still are
  const fs = c.faces.map(f => {
    const vs = f.i.map(i => V[i]), m = [0, 1, 2].map(k => vs.reduce((s, v) => s + v[k], 0) / vs.length); let n = crossV([0, 1, 2].map(k => vs[1][k] - vs[0][k]), [0, 1, 2].map(k => vs[2][k] - vs[0][k])); const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    if (n[0] * (m[0] - c.c[0]) + n[1] * (m[1] - c.c[1]) + n[2] * (m[2] - c.c[2]) < 0) n = n.map(v => -v);
    return {f, vs, m, n, d: dist3(m, cam), face: n[0] * (cam[0] - m[0]) + n[1] * (cam[1] - m[1]) + n[2] * (cam[2] - m[2])};
  }).filter(f => f.face > 0).sort((p, q) => q.d - p.d);
  for (const f of fs){
    const lit = litOf(f.n), P = f.vs.map(v => P3(...v)); let fill, edge;
    if (c.stone){ const k = (.5 + .5 * lit) * (f.f.inner ? .82 : 1), b = c.tile ? [156, 157, 161] : [255, 243, 172]; fill = `rgb(${b.map(v => v * k | 0)})`; edge = c.tile ? 'rgba(40,42,48,.8)' : f.f.inner ? 'rgba(140,110,60,.5)' : '#c99a2e'; }
    else if (f.f.inner){ const h = (hueAt(f.m) + c.seed * .2) % 360; fill = `hsl(${h},85%,${34 + 34 * lit}%)`; edge = `hsl(${h},100%,80%)`; }   // inside it is all light and colour, like a geode
    else if (c.blue){ fill = `rgb(${20 + 30 * lit | 0},${66 + 74 * lit | 0},${150 + 100 * lit | 0})`; edge = `hsl(${hueAt(f.m)},90%,70%)`; }
    else if (c.pearl){ const w = 180 + 70 * lit | 0; fill = `rgb(${w - 6},${w - 3},${w + 3})`; edge = `hsl(${hueAt(f.m)},90%,55%)`; }
    else { const v = 4 + 12 * lit | 0; fill = `rgb(${v},${v},${v + 4})`; edge = `hsl(${hueAt(f.m)},100%,62%)`; }
    if (!c.seam && line >= 1){ polygon(P, fill, edge, a); continue; }
    const I = f.f.i; if (c.seam && I.every(i => c.seam[i])) continue;                   // where the two skins of one piece meet there is no line
    polygon(P, fill, fill, a); if (line <= 0) continue; cx.save(); cx.globalAlpha = a * line; cx.strokeStyle = edge; cx.lineWidth = 1.6; cx.beginPath(); I.forEach((i, k) => { const j = I[(k + 1) % I.length]; if (c.seam && c.seam[i] && c.seam[j]) return; const p = P[k], q = P[(k + 1) % I.length]; cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); }); cx.stroke(); cx.restore();
  }
}
/* sparks, dust and the light that rises when a well is filled */
function drawSparks(now){
  for (let i = sparks.length - 1; i >= 0; i--){
    const s = sparks[i], u = (now - s.t0) / s.life; if (u >= 1){ sparks.splice(i, 1); continue; } if (u < 0) continue;
    const e = u * s.life / 1000, p = P3(s.p[0] + s.v[0] * e, s.p[1] + s.v[1] * e, s.p[2] + s.v[2] * e - (s.g || 0) * e * e);
    cx.save();
    if (s.k === 'puff'){ const r = scale * s.r * (1 + u * 2.2), g = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r), c = s.stone ? '246,234,170' : '206,200,232'; g.addColorStop(0, `rgba(${c},${.5 * (1 - u)})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }
    else if (s.k === 'beam'){                                              // a pillar of gold light out of the well
      const b = P3(s.p[0], s.p[1], 0), t = P3(s.p[0], s.p[1], 9), w = scale * .55 * Math.sin(Math.min(1, u * 3) * Math.PI / 2), al = Math.min(1, u * 5) * (1 - u), g = cx.createLinearGradient(b[0], b[1], t[0], t[1]);
      g.addColorStop(0, `rgba(255,226,130,${.95 * al})`); g.addColorStop(.5, `rgba(255,190,70,${.4 * al})`); g.addColorStop(1, 'rgba(255,170,50,0)'); cx.globalCompositeOperation = 'lighter';
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(b[0] - w * .8, b[1]); cx.lineTo(b[0] + w * .8, b[1]); cx.lineTo(t[0] + w * 1.5, t[1]); cx.lineTo(t[0] - w * 1.5, t[1]); cx.closePath(); cx.fill();
      for (const k of [0, .16]){ const ru = u * 1.4 - k; if (ru > 0 && ru < 1){ pathOf(circle(s.p[0], s.p[1], .5 + ru * 4, 0, 48)); cx.strokeStyle = `rgba(255,214,110,${(1 - ru) * .9})`; cx.lineWidth = 5 * (1 - ru) + 1; cx.stroke(); } }
    } else { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - u; cx.fillStyle = s.col; const r = scale * s.r * (1 - u * .5); cx.translate(p[0], p[1]); cx.rotate(e * s.spin); cx.fillRect(-r, -r, r * 2, r * 2); }
    cx.restore();
  }
}
function winBurst(cells){
  const t = performance.now() + 380 * sp();
  for (const c of cells){ sparks.push({k: 'beam', p: [c[0] + .5, c[1] + .5, 0], v: [0, 0, 0], t0: t, life: 1500});
    for (let i = 0; i < 54; i++){ const a = Math.random() * 7, v = .6 + Math.random() * 2.4; sparks.push({k: 'bit', p: [c[0] + .5, c[1] + .5, 0], v: [Math.cos(a) * v, Math.sin(a) * v, 4 + Math.random() * 6], g: 5, t0: t + Math.random() * 180, life: 900 + Math.random() * 700, r: .03 + Math.random() * .05, spin: 6 * Math.random() - 3, col: ['#ffd86b', '#fff2bf', '#ffab3d', '#8ff0ff'][i % 4]}); } }
}
function drawBanner(now, w, h){
  if (!banner) return; const u = (now - banner.t0) / banner.dur; if (u >= 1){ banner = null; return; }
  const a = Math.min(1, u * 6, (1 - u) * 5), y = h * .16; cx.save(); cx.globalAlpha = a; cx.textAlign = 'center';
  const g = cx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(12,16,30,0)'); g.addColorStop(.5, 'rgba(12,16,30,.78)'); g.addColorStop(1, 'rgba(12,16,30,0)'); cx.fillStyle = g; cx.fillRect(0, y - 46, w, 92);
  cx.fillStyle = '#ffd98a'; cx.font = '700 15px "Cinzel", Georgia, serif'; cx.fillText(banner.a.toUpperCase(), w / 2, y - 17);
  cx.fillStyle = '#fff'; cx.font = '700 36px "Cinzel", Georgia, serif'; cx.fillText(banner.b, w / 2, y + 23); cx.restore();
}

function frame(now){
  try { drawFrame(now); } catch (err){ console.error(err); resize(); }   // resize gives the canvas a clean slate; a drawing error must never stop the game loop (it used to leave a black screen)
  requestAnimationFrame(frame);
}
function drawFrame(now){
  frameNow = now;
  const w = +cv.dataset.w, h = +cv.dataset.h;
  if (inMap && M3){ M3.draw(now, state.p[0], anim); if (anim && now - anim.t0 >= anim.dur) finish(); return; }
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.restore(); updateRipples(now);   // in real pixels: with the browser zoomed out (scale under 1) the right and bottom strip was never wiped and kept old clouds and falling pieces
  stepDebris(now); stepTurn(now);                                          // keep on a line of its own: it once ended up inside the comment above, and nothing fell or turned any more
  if (inMap){                                                              // the camera glides after the obelisk
    const q = (anim && anim.phase === 'roll' ? anim.landed : state.p[0]), fb = fullBox(q), tgt = [(fb[0] + fb[3]) / 2, (fb[1] + fb[4]) / 2];
    if (!camF) camF = tgt.slice(); camF[0] += (tgt[0] - camF[0]) * .08; camF[1] += (tgt[1] - camF[1]) * .08; fitView(camAng, w, h);
  }
  const shown = anim && anim.phase === 'roll' ? anim.from : state, bits = bridgeBits(LV, shown.p, shown.f);
  for (const k of 'abcd'){ const target = (bits >> (k.charCodeAt(0) - 97)) & 1; vis[k] += Math.sign(target - vis[k]) * Math.min(Math.abs(target - vis[k]), .06); }
  vis.A = 1 - vis.a; vis.B = 1 - vis.b; SF = shown.f;
  if (!inMap){ const live = anim && anim.phase === 'roll' && now - anim.t0 > anim.dur * .35 && anim.res.kind !== 'fall' ? anim.res.st.f : SF;   // a plank lets go as the piece tips off it
    for (const [k, b] of LV.mem) if (LV.tile.get(k) === 'W'){ if (live & b){ if (!goneT.has(k)){ goneT.set(k, now); sound('plank'); } } else goneT.delete(k); }
    const s = sealed(LV, SF) ? 1 : 0; sealV += Math.sign(s - sealV) * Math.min(Math.abs(s - sealV), .045); }
  let tiles = [...tile.entries()].map(([k, ch]) => { const [x, y] = k.split(',').map(Number); return tileInfo(x, y, ch, now); });
  if (inMap) tiles = tiles.filter(t => { const p = P3(t.x + .5, t.y + .5, 0); return p[0] > -scale * 2 && p[0] < w + scale * 2 && p[1] > -scale * 2 && p[1] < h + scale * 4; });
  const blocks = renderBlocks(now);
  drawScene(tiles, blocks, now); drawBackground(now, w, h);
  if (status === 'play' && (!anim || anim.phase !== 'fall'))                // a faint outline of the pieces shows through anything in front of them
    blocks.forEach(b => { if (b.id >= 0 && !b.beam && !b.chunk && b.box[5] - b.box[2] > .01) drawBox(b.box, null, {...b.o, ghost: true, hl: 0, style: null}); });
  if (inMap) drawMapLabels();
  drawSparks(now); drawBanner(now, w, h);
  const msg = mapMsg && now < mapMsg.until ? mapMsg.text : null;
  if (msg){ cx.fillStyle = 'rgba(20,24,32,.6)'; cx.fillRect(0, h - 44, w, 44); cx.fillStyle = '#ffd23f'; cx.font = '700 22px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.fillText(msg, w / 2, h - 14); }
  if (anim && (now - anim.t0) / anim.dur >= 1) finish();
  // (the loop is rescheduled by frame)
}

/* ---------- moves ---------- */
const snapshot = () => ({state: cloneSt(state), moves, ctl});
function act(d){
  if (status === 'fall' && anim && performance.now() - anim.t0 > 800 && !inMap){ finish(); return; }   // no need to watch the pieces settle; this key only starts the level over, it doesn't roll
  if (status !== 'play') return;
  if (inMap && !walking){ walk = []; walkEnter = false; }
  if (anim){ pending = d; return; }
  fixCtl();
  if (inMap){                                                              // on the map you can't fall: the edge and the scenery just stop you
    const q = state.p[0], [dx, dy] = DIRV[d], x = q[2] + dx, y = q[3] + dy; if (M3 && M3.skip()) return;
    if (!MAPW.free(x, y) || Math.abs(MAPW.h(x, y) - MAPW.h(q[2], q[3])) > .6){ walk = []; anim = {phase: 'bump', t0: performance.now(), dur: 150, d}; sound('bump'); return; }
    anim = {phase: 'roll', t0: performance.now(), dur: 135, d, from: state, res: {kind: 'ok', st: {p: [['c', 0, x, y, 0, 0]], f: 0}}, who: 0, landed: ['c', 0, x, y, 0, 0], before: null}; sound('roll'); return;
  }
  const i = state.p.findIndex(q => q[5] === ctl), res = move(LV, state, i, d);
  if (!res){                                                              // something is in the way: nothing happens; two obelisks after the same tile lean towards it and rock back
    if (HERO(state.p[i][0]) && clash(LV, state, d)){ anim = {phase: 'bump', t0: performance.now(), dur: 230, d, clash: true}; sound('bump'); }
    return;
  }
  if (!runT0 && !inMap) runT0 = performance.now();                         // the clock starts with the first roll
  recStep(d);
  const q = state.p[i], r = rollP(LEN[q[0]], q[1], q[2], q[3], d, q[0]);
  const nz = res.nz;
  if (res.steps){                                                          // the obelisk and its echo, both at once
    const steps = res.steps.map(s => { const w = s.from.p.find(p => p[5] === s.who), v = rollP(LEN[w[0]], w[1], w[2], w[3], s.d, w[0]); return {...s, landed: [w[0], v[0], v[1], v[2], s.res.nz, w[5]]}; });
    anim = {phase: 'roll', t0: performance.now(), dur: 190 * sp(), d: steps[steps.length - 1].d, from: state, res, steps, who: steps[steps.length - 1].who, before: snapshot()}; sound('roll'); return;
  }
  anim = {phase: 'roll', t0: performance.now(), dur: (q[0] === 'r' ? 200 : 170) * sp(), d, from: state, res, who: ctl, landed: [q[0], r[0], r[1], r[2], nz, q[5]], before: snapshot()};
  sound(HERO(q[0]) ? 'roll' : 'stone');
}
function finish(){
  const a = anim, res = a.res; anim = null;
  if (a.phase === 'bump'){ runPending(); return; }
  if (a.phase === 'fly'){ state = {p: [a.to], f: 0}; sound('landing'); landed(a, {}); return; }
  if (a.phase === 'roll'){
    if (!inMap) moves++;
    if (res.kind === 'fall'){
      recFall(); status = 'fall'; fallCell = res.fragile || null; debris = breakUp(res, a.d);
      anim = {phase: 'fall', t0: performance.now(), dur: (debris && debris.snap ? 1500 : res.fragile ? 1100 : 1300) * sp(), res, before: a.before}; if (debris){ debris.t0 = anim.t0; debris.dur = anim.dur; } state = res.st; ui(); return;
    }
    state = res.st;
    if (a.steps){ queue = a.steps.slice(1); return settle(a.steps[0], a.steps[0].res); }
    return settle(a, res);
  }
  if (a.phase === 'drop') return landed(a, res);
  if (a.phase === 'fall'){
    falls++; load(lvl, true); return;                                      // the level starts over (owner, Dec 29, 2026), with the view as you turned it
  }
  if (a.phase === 'port'){ ui(); runPending(); return; }
  if (a.phase === 'home' && status === 'won'){ won(); return; }
  if (a.phase === 'home') fixCtl();
  ui(); runPending();
}
function settle(a, res){
  if (res.drop && !res.home){ anim = {phase: 'drop', landed: a.landed, t0: performance.now(), dur: (a.landed[4] - res.drop < 0 ? 640 : 90 + 110 * Math.sqrt(res.drop)) * sp(), res, who: a.who}; ui(); return; }
  return landed(a, res);
}
function landed(a, res){
  if (res.star){ sound(res.unseal ? 'unseal' : 'star'); for (const c of res.star) for (let i = 0; i < 26; i++){ const g = Math.random() * 7, v = .5 + Math.random() * 1.7; sparks.push({k: 'bit', p: [c[0] + .5, c[1] + .5, .5], v: [Math.cos(g) * v, Math.sin(g) * v, 1.5 + Math.random() * 3], g: 4, t0: performance.now(), life: 500 + Math.random() * 500, r: .025 + Math.random() * .04, spin: 6 * Math.random() - 3, col: ['#8fe6ff', '#ffffff', '#b6a8ff'][i % 3]}); } }
  if (res.sw) sound('flip');
  if (inMap){
    const q = state.p[0]; try { localStorage.setItem('bxTrialMapPos7', JSON.stringify([q[2], q[3]])); } catch (e) {}
    const n = MAPW.pads.get(K(q[2], q[3])); if (n !== undefined && !walk.length) return enterPad(n);
    ui(); runPending(); return;
  }
  if (res.port){ anim = {phase: 'port', t0: performance.now(), dur: 520 * sp(), res, id: a.who, a: [a.landed[2], a.landed[3]], b: res.port}; sound('port'); ui(); return; }
  if (res.home){
    if (res.kind === 'win'){ status = 'won'; runT1 = performance.now(); winBurst(res.home); }
    const hz = res.rest;
    anim = {phase: 'home', t0: performance.now(), dur: (res.kind === 'win' ? 1250 : 560) * sp(), res, piece: [a.landed[0], a.landed[1], a.landed[2], a.landed[3], hz, a.landed[5]], cells: res.home}; sound(res.kind === 'win' ? 'win' : 'home'); fixCtl(); ui(); return;
  }
  if (res.flip){ const q = state.p.find(w => w[5] === a.who); anim = {phase: 'flip', t0: performance.now(), dur: 380 * sp(), res, piece: q, id: a.who, kind: res.flip}; sound(res.flip); ui(); return; }
  ui(); runPending();
}
let walking = false, queue = [];                                          // queue: what still has to be shown after the obelisk and its echo have rolled together
function runPending(){
  if (queue.length && status === 'play'){ const s = queue.shift(); settle(s, s.res); return; }
  if (pending){ const d = pending; pending = null; act(d); }
  else if (inMap && walk.length){ walking = true; act(walk.shift()); walking = false; }
}
function select(i){                                                     // choosing a piece is free: no move, no undo step
  if (inMap || status !== 'play' || anim) return;
  const ps = pieceIds(); if (ps.length < 2) return;
  ctl = ps[((i % ps.length) + ps.length) % ps.length]; selT = performance.now(); sound('select');
}
/* the level-complete box: time, moves, falls, and the fewest moves the level can be solved in */
const fmtTime = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function won(){
  logEnd(true); if (testUi.f){ testUi.f.hidden = lvl < 0; testUi.f.querySelectorAll('button').forEach(x => x.classList.remove('go')); }
  $('bwinstats').innerHTML = `<li>Time <b>${fmtTime(runT0 ? runT1 - runT0 : 0)}</b></li><li>Moves <b>${moves}</b></li><li>Falls <b>${falls}</b></li>`;
  $('bidea').textContent = def.idea; $('bideabox').open = false;
  const min = def.min; $('bwinmin').textContent = min ? (moves === min ? '★ Perfect! ' : '') + `(Least moves possible: ${min})` : '';
  $('bwinredo').hidden = false; $('bwinmap').textContent = 'World map'; $('bwinall').hidden = true; PA.unbrag($('bwinbrag'));
  if (lvl < 0){
    const s = dayWon(moves); $('bwinh').textContent = 'Daily puzzle solved!'; $('bwinlit').innerHTML = `<span>${s > 1 ? `${s} days in a row` : 'Come back tomorrow for a new one'}</span>`;
    PA.brag($('bwinbrag'), `Bloxorium daily puzzle ${DAILY.no}: solved in ${moves} moves${moves === min ? ', a perfect score' : ` (least possible: ${min})`}${falls ? `, ${falls} fall${falls > 1 ? 's' : ''}` : ''}.${s > 1 ? ` ${s} days in a row!` : ''}`, 'bloxorium.html#daily');
    $('bwinnext').hidden = true; $('bwinmap').classList.add('go'); $('bwin').hidden = false; ui(); return;
  }
  const first = !DONE.has(lvl); DONE.add(lvl); if (first) newLit.add(lvl);
  const best = BEST[lvl] ? Math.min(BEST[lvl], moves) : moves; BEST[lvl] = best; saveProgress();
  const r = lvl / PER | 0, sec = SECTIONS[r], lit = [...Array(PER).keys()].filter(j => DONE.has(r * PER + j)).length, full = lit === PER && first, last = lvl === LEVELS.length - 1, over = DONE.size === LEVELS.length && !ENDED;
  $('bwinh').textContent = full ? `${sec.name} shines again!` : `Level ${lvl + 1} complete!`;
  $('bwinlit').innerHTML = [...Array(PER).keys()].map(j => `<i class="${DONE.has(r * PER + j) ? 'on' : ''}${r * PER + j === lvl && first ? ' now' : ''}"></i>`).join('') + `<span>${sec.name}: ${lit} of ${PER} Completed</span>`;
  $('bwinnext').hidden = last || over; $('bwinmap').classList.toggle('go', last || full || over); $('bwinnext').classList.toggle('go', !full);
  $('bwinall').hidden = !over; if (over){ $('bwinmap').textContent = 'See what happens'; $('bwinredo').hidden = true; }
  $('bwin').hidden = false; ui();
}
const next = () => { if (lvl >= 0 && lvl < LEVELS.length - 1 && !(DONE.size === LEVELS.length && !ENDED)){ load(lvl + 1); for (const [k, n] of MAPW.pads) if (n === lvl) MAPW.start = k.split(',').map(Number); } else openMap(); };
const prev = () => lvl > 0 && load(lvl - 1);

/* ---------- sounds (made on the fly) ---------- */
/* a short burst of filtered noise: stone cracking, rubble */
function noise(ac, at, len, vol, freq, q = .8){
  const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(ac.currentTime + at);
}
function tone(ac, fr, at, len, vol){ const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'sine'; o.frequency.value = fr; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.start(t); o.stop(t + len + .05); }
const NOISY = {
  snap: ac => { noise(ac, 0, .09, .9, 1900); noise(ac, .015, .28, .7, 480); for (let i = 0; i < 6; i++) noise(ac, .18 + Math.random() * .6, .05, .22, 1400 + Math.random() * 1800, 3); tone(ac, 74, 0, .3, .3); },
  spikes: ac => { noise(ac, 0, .07, .9, 2600); noise(ac, .01, .3, .7, 700); tone(ac, 1900, 0, .16, .05); tone(ac, 2730, .01, .12, .035); for (let i = 0; i < 14; i++) noise(ac, .08 + Math.random() * .75, .035, .2, 1900 + Math.random() * 2600, 4); },
  crumble: ac => { noise(ac, 0, .5, .8, 380); for (let i = 0; i < 7; i++) noise(ac, .05 + Math.random() * .5, .06, .25, 900 + Math.random() * 1500, 2); },
  landing: ac => noise(ac, 0, .2, .4, 500),
  plank: ac => { noise(ac, 0, .06, .5, 900, 2); noise(ac, .05, .22, .35, 340); },
  flip: ac => { noise(ac, 0, .035, .5, 2400, 3); noise(ac, .06, .16, .4, 420); tone(ac, 392, .02, .14, .05); tone(ac, 587, .09, .2, .045); }
};
const CHIME = {
  win: [[196, 0, .5, .1], [523.3, .38, .9, .09], [659.3, .48, .9, .08], [784, .58, 1, .08], [1046.5, .7, 1.4, .09], [1568, .82, 1.2, .035]],
  enter: [[330, 0, .25, .07], [494, .08, .3, .06], [220, .1, .5, .08]],
  star: [[1318, 0, .35, .06], [1976, .06, .5, .04]],
  unseal: [[659, 0, .4, .06], [988, .1, .5, .06], [1318, .2, .7, .06], [220, .1, .8, .08]],
  light: [[784, 0, .7, .05], [1174.7, .07, .8, .04], [1568, .15, 1, .03]],
  region: [[261.6, 0, 1.6, .07], [392, .15, 1.6, .07], [523.3, .3, 1.8, .07], [659.3, .45, 2, .06], [1046.5, .65, 2.2, .06]]
};
let AC = null, muted = false;
try { muted = localStorage.getItem('bxMute') === '1'; } catch (e) {}
function sound(kind){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (NOISY[kind]) NOISY[kind](AC);
    if (CHIME[kind]) CHIME[kind].forEach(([f, at, len, v]) => tone(AC, f, at, len, v));
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.connect(f); f.connect(g); g.connect(AC.destination); f.type = 'lowpass';
    const S = {roll: [90, 60, .09, .12, 'triangle', 900], stone: [150, 110, .07, .1, 'triangle', 1200], fall: [300, 60, .7, .12, 'sine', 2000], crack: [180, 40, .5, .16, 'sawtooth', 700],
      home: [220, 660, .5, .12, 'sine', 3000], bump: [110, 70, .08, .1, 'triangle', 600], fly: [180, 720, .9, .06, 'sine', 3000], landing: [160, 50, .25, .16, 'triangle', 700], turn: [320, 470, .16, .035, 'sine', 3000], port: [240, 960, .45, .09, 'sine', 4000], split: [330, 880, .3, .08, 'sine', 4000], join: [880, 330, .3, .08, 'sine', 4000], select: [660, 990, .12, .05, 'sine', 5000]}[kind];
    if (!S) return;
    o.type = S[4]; f.frequency.value = S[5]; o.frequency.setValueAtTime(S[0], t); o.frequency.exponentialRampToValueAtTime(S[1], t + S[2]);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(S[3], t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + S[2]);
    o.start(t); o.stop(t + S[2] + .05);
  } catch (e) {}
}
$('bdaily').onclick = () => { today(); $('bdaily').blur(); load(-1); }; $('bstory').onclick = () => { $('bstory').blur(); ending(); }; $('bendmap').onclick = () => { $('bend').hidden = true; BXMUSIC.play('map'); }; $('bendagain').onclick = ending;
function setMusic(on){ BXMUSIC.set(on); $('bmusic').textContent = on ? 'Music: on' : 'Music: off'; } $('bmusic').onclick = () => { setMusic(!BXMUSIC.on); $('bmusic').blur(); }; setMusic(BXMUSIC.on);
function setMute(m){ muted = m; try { localStorage.setItem('bxMute', m ? '1' : '0'); } catch (e) {} $('bsound').textContent = m ? 'Sound: off' : 'Sound: on'; }

/* ---------- controls ---------- */
const way = d => inMap && M3 ? M3.dir(d) : SCR[d];                       // which way a screen direction is on the board or the map
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (inMap && M3 && M3.playing){ if (['Escape', 'Enter', ' '].includes(e.key)){ e.preventDefault(); M3.skip(); } return; }        // the ending is playing
  if (!$('bend').hidden){ if (e.key === 'Escape' || e.key === 'Enter'){ e.preventDefault(); $('bendmap').click(); } return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const side = {Digit1: -1, Numpad1: -1, Digit2: 1, Numpad2: 1}[e.code] || {1: -1, 2: 1}[k];   // 1 and 2 turn the view, and nothing else does: Q, E and Shift sat too close to WASD (a stuck Shift even took left and right away)
  if (KEYMAP[k]){ e.preventDefault(); act(way(KEYMAP[k])); }
  else if (k === 'Tab'){ e.preventDefault(); const ps = pieceIds(); select(ps.indexOf(ctl) + (e.shiftKey ? -1 : 1)); }
  else if (k === ' '){ e.preventDefault(); if (status === 'won' && !$('bwin').hidden) next(); else { const ps = pieceIds(); select(ps.indexOf(ctl) + 1); } }
  else if (side){ e.preventDefault(); if (!e.repeat) turnView(side); }
  else if (k === 'r' && !inMap) load(lvl);
  else if (k === 'v' && inMap && M3) M3.toggleView();
  else if (k === 'm') setMute(!muted);
  else if (k === 'n') setMusic(!BXMUSIC.on);
  else if (k === 'Escape' && !inMap) openMap();
  else if (k === 'Enter' && status === 'won' && !$('bwin').hidden){ e.preventDefault(); next(); }
});
document.querySelectorAll('.dpad button').forEach(b => {
  b.onclick = () => act(way(b.dataset.d));
  if (PH.touch) b.addEventListener('touchstart', e => { e.preventDefault(); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); act(way(b.dataset.d)); }, {passive: false});      // thumbs: straight away, and never a double-tap zoom
});
$('brestart').onclick = () => load(lvl); $('bnext').onclick = next; $('bprev').onclick = prev;
$('bwinnext').onclick = next; $('bwinredo').onclick = () => load(lvl); $('bwinmap').onclick = openMap; $('bmapbtn').onclick = openMap;
$('bsound').onclick = () => setMute(!muted); setMute(muted);
// dragging sideways with the mouse circles the camera round the board; let go and it settles on the nearest quarter turn
let dragV = null, dragged = false;
cv.addEventListener('pointerdown', e => { dragged = false; if (e.pointerType === 'mouse' && !inMap && status === 'play'){ dragV = {x: e.clientX, x0: e.clientX, on: false}; } });
window.addEventListener('pointermove', e => { if (!dragV) return; if (!dragV.on && Math.abs(e.clientX - dragV.x0) > 7){ dragV.on = dragged = true; cv.style.cursor = 'grabbing'; } if (dragV.on){ dragTurn((dragV.x - e.clientX) * .0075); dragV.x = e.clientX; } });
window.addEventListener('pointerup', () => { if (dragV && dragV.on) dropTurn(); dragV = null; cv.style.cursor = ''; });
// clicking (or tapping) a piece chooses it
cv.addEventListener('click', e => {
  if (inMap || anim || status !== 'play' || dragged) return;
  const ps = pieceIds(); if (ps.length < 2) return;
  let best = -1, bd = 1e9;
  state.p.forEach((q, i) => partsOf(q).boxes.forEach(b => {
    const c = P3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2), d = Math.hypot(c[0] - e.offsetX, c[1] - e.offsetY);
    if (d < bd){ bd = d; best = i; }
  }));
  if (best >= 0 && bd < scale * 1.1) select(best);
});
let tx, ty;
let two = 0;                                                               // two fingers: swipe sideways to turn the view
cv.addEventListener('touchstart', e => { two = Math.max(e.touches.length > 1 ? 2 : 0, two); tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, {passive: true});
cv.addEventListener('touchend', e => {
  if (two){ if (two === 2 && Math.abs(e.changedTouches[0].clientX - tx) > 24) turnView(e.changedTouches[0].clientX < tx ? 1 : -1); two = e.touches.length ? 3 : 0; return; }
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  act(SCR[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')]);
});

testUi();
$('bview').onclick = () => M3 && M3.toggleView();
$('bxmap').hidden = !M3;
today(); load(Math.max(0, Math.min(LEVELS.length, parseInt(location.hash.slice(1), 10) || 62) - 1)); requestAnimationFrame(frame);
