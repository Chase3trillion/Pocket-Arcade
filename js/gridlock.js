// Gridlock: slide the blocks out of the way and get the red block out of the jam.
// Built from .preview/gllevels.js (levels from the generator .preview/rgen.html) + .preview/glgame.js.
// Each level: 36 letters (6 rows of 6) then ":" and the fewest moves possible.
// "." empty, "A" the red key block, "x" a bolted block that never moves, other letters are blocks.
const LEVELS = [
'........BCC.AAB.....BDD..EEEF...GGF.:9',
'.........B...AAB..CCDB..EFD...EFGGG.:9',
'....B..CCDB..AADB...EF....EFGG......:9',
'BBBC....DC.EAAD..E..F.....FGG.......:9',
'B.CDDEB.C..EB.AA.E...FGG...F.....F..:9',
'BCCC..B..DE.AA.DE..F..E..FGGG.......:9',
'.......BBB.CD.AA.CDEEFFC...GHH...G..:9',
'.....B....CB..AACB...DEEF..D..FGGGHH:9',
'.BCC...BD...AAD....EDFF..E..G..HHHG.:9',
'..BCCC..BD..EAAD.FE....F...G.F...GHH:9',
'........BB.C.AA..C..DDDC..EFFF..E.GG:10',
'........B..CAAB..C.DB..E.DFFFE.DGG..:10',
'.BB..C...DEC.AADEC..FG....FGHH......:10',
'......B...CDBEAACD.E..C..EFGG.HHF...:10',
'..BBC...DDC...AAC....EFF...EGG...EHH:10',
'B.CCD.B...D..EAAD..E.....EFGG.HHF...:10',
'.....B...CCB.AA.DB..EFD..GEF...GEFHH:10',
'BBB..C.....C.AA.DC..EFD..GEF...GEFHH:10',
'.BB.CC..D...AAD..E.FD..E.FGGGE..HHH.:10',
'.......BB..C.DAAEC.DF.E..GF.E..GFHH.:10',
'...B.....B...AAC.D.E.C.D.E.FFD......:11',
'B.....B..C..BAAC.DEEFC.D..FGGD......:11',
'...B..C..B..CAADE..F.DE..FGGE.......:11',
'B..CC.B...D..AA.D.EEE.D...F...GGFHH.:11',
'.........B.C.AABDC..EFDC..EFGG..E.HH:11',
'..BBB.....C.AA..C.DDEEC.FGHHH.FG....:11',
'..BBB.....C..AA.C.DDEEC.FG....FG.HHH:11',
'.BBCC.DDD.E..AA.E..FFFE...G.HH..G...:11',
'.BBBCD..E.CDAAE....F.....FGGHH..II..:11',
'B..CCCBDDD.EAA.F.EGG.F.E..HHII....JJ:11',
'BB......C...AAC.D.E.C.D.E.FFD.......:12',
'..BCCD..BEFD.AAEFD...EGG..HH....III.:12',
'..BB.C..DDECAA.FECGG.F..HIIJJJH..KKK:12',
'BB.C..D..CE.DAACEF..GG.F..HIIIJJHKK.:12',
'..BBBC..DEECAAD.FCGHHHF.G..IJJKKKI..:12',
'.....BCD...BCDAA.BEEFG..H.FGIIHJJKKK:12',
'BBCCDE...FDEGAAF..G..HII...HJJ..KKLL:12',
'BBCCDEF.GGDEFAAH.EIJ.H..IJ.KKK....LL:12',
'....BCDD.EBCAA.EFGHII.FGH.JKKGLLJ...:12',
'.BBCC.DDEEF.GAA.FHG.I.FH.JIKK..JLLL.:12',
'......BC..D.BCAAD.BEEED...FG....FGHH:13',
'.BBCCC.....DAA...DEEEFFDGHHIIIG.....:13',
'.......BB.CD.EAACDFE.GCDFHHGII..JJJ.:13',
'..BCDDEEBCFGHAA.FGH....GH.IIJJ...KKK:13',
'BCCDD.B.EFFG..EAAG...H.G..IHJJ..IKKK:13',
'.B.CCC.BDDEEAAF...GGFH.IJKKH.IJ.....:13',
'.BBCCD...EED..FAAD..FGG...FHII.JJHKK:13',
'..BCCC.DBEE.FDAAGHFI..GHFI.JK.LLLJK.:13',
'..BCCCDEB.F.DEAAFGHIJJKGHI..K...LLL.:13',
'BCCDDDB.EE..AAF..G.HF.IG.HJJI.KK..LL:13',
'BCCDDDB..EE.BAA.FGHHI.FG..IJJ....x..:14',
'BCC..DB.EF.DAAEF.D..EGHH.IIGx..JJKK.:14',
'.BCCDD.BEFFFAAE...GHHI.JGKKI.J.LLL..:14',
'BCCCDDB.EE.FGAA..FG.HHHF..IJJJKKI.LL:14',
'...BB.CDDE.FCAAEGF..HIGF..HIJJ..KKLL:14',
'.BCCDD.BE.FFAAEGHIJ.EGHIJ...KLJ.MMKL:14',
'BCCDD.BEEEFFAAGH..IJGH.KIJLLLK.JMMM.:14',
'BCCDDDBEFFGGHEAAIJHK..IJHK.LLx.MMNN.:14',
'BCCDDDBEFFGGHEAAIJHKK.IJH..LLxMMNN..:14',
'.BB.CDEFFFCDEG.AAHIG.JJHI..KLL.MMKNN:14',
'B.CC.xBDDEE.AAF.....FGH.IIIGH..JJJ..:15',
'.BBBC..DD.CEFGAACEFGHI...JHI...JHIKK:15',
'BBCCD.E..FDGEAAF.GHH.IIJ..KLLJ..K...:15',
'BBCC..DDDEFFAA.EG.H.IIG.H.JKKxLLJMM.:15',
'.BBBCCDD...EAA..FEGGHHFIJKKLLIJMMM.x:15',
'..BBCCDDDEEFAA..GFHI..GFHIJJKKHLLLMM:15',
'BCCDDEB.FFFEAA..GEHHIIG.J.KKLLJMMMNN:15',
'BCDDEEBC.FF.AAG...H.GIJ.HKKIJLMMNN.L:15',
'BC..DDBCEEFGHAAIFGH.JI.KL.JMMKLNN.OO:15',
'BCCDEEBFFD.GH.AAIGH.JJIKH.LLMKNNOOMK:15',
'.BBBCC..D.EEAAD..F..GGGF.HIIIF.HJJKK:16',
'BBCC.....DEEAA.DF.GHHHFIG.JKKIG.J...:16',
'BB.CCD..xE.DFAAEG.FHHHG.IJKKLLIJ....:16',
'...BBCDD..ECAA..ECFFGGE.HII.JJHKK.LL:16',
'B.CCDDB.EE.FAAG..FH.GIIFH.JJK.LL..K.:16',
'BCC...B.D.EFAAD.EFGHIJJFGHIK..LLLK..:16',
'.BBB..CCDDEFG.AAEFG..H.FGIIHJJ.KKLLL:16',
'BBCCCDEEFFGDAAH.GI..H..IJKLLLIJK..MM:16',
'.BBBCCDD......AAEFGGHHEFIJJKLLIMMKNN:16',
'BBCCDEFFGGDEH..AAEH..II.J.KKLLJMMMNN:16',
'BBC.....CDDDAAE..FG.EHIFGJJHI....KK.:17',
'...BB.C...DECFAADE.F..D..FGHIIJJGHKK:17',
'.B.CCC.BD.EEAAD..F..DGHFIJJGHKI.LL.K:17',
'.BBCC...DDE...AAEFGGHHEF...IJJ.KKILL:17',
'BC...DBCEEFD.AAGFHIJJGKHI.LMK.I.LM..:17',
'..BBCDEEFFCDG.AA.DG..HHHGIIJKKLL.JMM:17',
'B.CCDDBEEEFFAAG...HHGI.JKKKI.JLLMMM.:17',
'..BBCDEEFFCDGHAACDGHIJKKLMIJ..LM.NN.:17',
'BCDDEEBCx.F.AAGHF...GHIIJ.GKKLJMMNNL:17',
'BBCCDEFFGGDEH..AAEHI.JJ.KILLMMKNNNOO:17',
'BCC.DDBxEEEFAAG..F..GHI.JJJHI.......:18',
'.BCCDE.BF.DEAAF..EG...HHGIIJJJ..KKLL:18',
'B.CCDDB.EE.FAAG..FH.GIIFH.JJK.LLMMK.:18',
'BCCDD.BEEF..AAGF.H..G.IH.JKKIH.JLLMM:18',
'BBBC....DCEEAAD..FGGHH.FIJJ.KKILLMM.:18',
'B.CCDDBEEFFGAAH.IG.JH.IK.JHLLKMMNNNK:18',
'BCCD..BE.DFFGEAAHIGJJ.HIKLL.MIKNNNM.:18',
'BCCCDDBEE.FGAA..FGHIJJKKHI.LLMNNOOOM:18',
'BCCD..BE.DFFGEAAHIGJJ.HIKLL..MKNNOOM:18',
'BCCD..BE.DFFGEAAHIGJJ.HIGKK.LMNNOOLM:18',
'.BBBCx.D..CE.DFAAEGGF..E..FHIIJJJH..:19',
'BCCDDEBFF.GEAAHIGE.JHIKK.JLLL...x...:19',
'BCCDD.B.EEx.AAF..G..FHIGJJJHIG..KKLL:19',
'BC..DDBC.EEE.AAF.GHHHF.G..IJJK..ILLK:19',
'...BCCDD.BE.FAAGE.F.HGIIJ.HKKLJ..MML:19',
'...BCCDD.BE.FAAGE.F.HGIIJ.HKKLJ.MM.L:19',
'.BB..CDEE.FCDGAAFCHG.IJJHKKILL..MMNN:19',
'BCDDD.BCEFGGAAEF..HIEJJKHILLMK.NN.Mx:19',
'.BCCDDxB.EEFGH.AAFGHIIJKLLM.JK..MNN.:19',
'.BCC.D.BEEFDAAG.FHIIG..HJKKLLLJMMNNN:19',
'B.CCDDB...x.AAEF..GGEF.HIIIF.H..JJJ.:20',
'B..CDDBEEC.FAAG..F..GHHF..IJ....IJKK:20',
'.BBBCD....CD.EAACF.EGHHFIIG.JJ..KKK.:20',
'.B.CC..BDEE.AADF..G.DF.HGIIJKHGLLJK.:20',
'.BCCDE.BF.DEAAF..EGG..HHIJJKKKI.LLMM:20',
'BCDEE.BCDF.GBAAFHGIIJKH...JKL.MM..L.:20',
'BBC....DC.EFGDAAEFGH.IIF.H.JKKLLLJMM:20',
'BCCDE.BxFDEGAAF..GHHIIIJKKK..J..LLMM:20',
'..BBCDEEFFCDAA.G.DH..GIIH.JJKKHLLLMM:20',
'BCDD..BCEEFGBAAHFGIIJHKLM.JNKLM..N..:20',
'BBBCCDEEE..DAAF..GH.F.IGH.JJIG......:21',
'B.CCDDB.EFFFAAEG.....GHH.III.J.KKK.J:21',
'BBC..DEFC.GDEFAAGDxHHI...JJIKK.LLL..:21',
'.BB.C....DCEFAADCEFGHHII.GJKK.LLJ...:21',
'BCCDEEBFFD.GBHAAIG.HJJIG.HK.x.LLK...:21',
'BCCDE.B.FDEGAAF..GHHIIIJKKL..J..L.MM:21',
'BCCDDDBE.FFGBEAAHGIIJ.HG..JKKK.LL.MM:21',
'.BCCDDEB.FFFEAAG....HGIIJ.HKKLJMMM.L:21',
'..BCCCD.BEFFDAAEGH.I..GHJIKKKHJLLMMM:21',
'BC.DDEBCFG.EAAFGH.IIIJH...KJ.LMMKNNL:21',
'BBBCC...DD.EAAF..EG.FHH.GIIJK....JK.:22',
'..BBBC..DEECAAD.FGHIIJFGH..JKKLLLJx.:22',
'..B.CCDDB.EFG.AAEFG.HIIFJJHK..LLLK..:22',
'BBCCD.ExFFD.EAAG....HGIIx.HJJK..LL.K:22',
'BBC..DE.CFFDEAAG.DHH.GIIJJKKK.LLLMM.:22',
'.BCCDD.BEE.FAAG..FH.GIIFHJJKL.MM.KL.:22',
'BCDDEFBCGHEFAAGH.IJJKL.I..KLx..MM...:22',
'BC.DD.BCEFFGAAEHIGJJKHIL..KM.L...M..:22',
'.BBC...D.CEEFDAAGHFII.GHJKK.GLJMMNNL:22',
'BBC.DDEEC.F.GHAAFIGH...IGJJKKLMMNN.L:22',
'BBBCC.DEE.F.DAA.F.DGHHH..G.IJJ.KKI..:23',
'BBCCCDx.EE.D.AA.F..GHHFx.GIJJJKKI...:23',
'BBBCCDEEEF.DAAGF.HI.G.JHI.KKJH......:23',
'BBC..DEFC.GDEFAAGDH..IJJHx.Ix.KKLLL.:23',
'BxCC..B.DDEFAAGHEFI.GHJJI.KKKL..MMML:23',
'BCCDD.B.EEFG..AAFG.HHHFG..IJKKLLIJMM:23',
'BBB.CDE.FFCDE.GAAHIIG..H.JKK.H.JLLMM:23',
'BBCC..DDEFGHAAEFGHI.E..JI.KK.JLLMMMJ:23',
'BB..C.DD..C.EFAACGEFH..GIFHJKKILLJMM:23',
'.BCCDE.BFGDEAAFG..HHIGJJK.ILLMK.NN.M:23',
'..BBBC.DE..C.DEAACxFFFG.HIJJG.HIKKLL:24',
'..BBB..CCDEFAAGDEFH.GII.H.JJK.LL..K.:24',
'BBC.D...CEDFGAAEDFG.HE.I.JHKKI.J.LL.:24',
'BBBCC...DEEFAADG.FH..GIIH.JJK...LLK.:24',
'B.CDEEB.CDFGAAH.FGIIH.JJ..KKKL.MMx.L:24',
'..BBB...CDEEAACD.F..GHHFIJG.KKIJLLMM:24',
'xBBB.....CCDEAAF.DEG.FHHIGJJKLIMM.KL:24',
'.BBCCD..EF.DAAEF..GHHFIIG.JJK.LLMMK.:24',
'BBCDDEF.CGGEFAAH.EII.HJJKKLLL.MMMNN.:24',
'B.CCDDBxEFFFAAE..G....HGIII.HJ.....J:25',
'BBBCCD.EEEFDAAG.FHI.GJ.HI.GJKK.LL...:25',
'...BCCD.EB.FD.EAAFGGHHI..JKKIL.JMMIL:25',
'.BCCDE.B.FDE.AAFGHIIJ.GHK.JL..K.JLMM:25',
'BBBCCDEEEF.DAAGF.HI.G.JHI.KKJH..LLMM:25',
'BC..DDBC.EEEAA.FGHIJJFGHI.KLLHMMKNN.:25',
'BBB.CDEFGGCDEFHAAIJJH..I.KLL.I.KMMNN:25',
'BCCDEEB..DFFBAAGH.IIJGHK..JLLK.MMNN.:25',
'.BCCDD.BEEFFAAG..HIIGJKHLMMJKNL.OO.N:25',
'..BBBCD..EECDAA.FGDxHHFG..I.F.JJIKKx:26',
'BCCDD.B..xEFAA.GEFHHHGE...IJJ.KKILL.:26',
'BBB.CD.EEFCDAAGF.HI.GJJHIKKx...LL.MM:26',
'B.CCDEBFFGDEHAAGDEH..I..H.JIKKLLJMM.:26',
'BCCDD.B..EFFAA.EG.HHHIG..JKIGL.JKMML:26',
'BBBCCDEEFFGDAA..GH..IJJHK.I.LLKMM.NN:26',
'BBCCCD.EEEFD.AA.FGHHIJFGK.IJLLK.MMNN:26',
'BB.CDEF..CDEFGAADH.GIJJHK.ILL.K.MMNN:26',
'BCDDEFBCG.EF..GAAFHIIJKKH.xJ...x.LL.:27',
'BCDDEFBCG.EF.HGAAF.HIJKKx.IJ...xLL..:27',
'BCCC.DB.EFFDAAEG.D..EGHHI.JJK.ILLLK.:27',
'.B.x..CB.DEECAADFGH.IIFGH.JKKGLLJ...:27',
'.B.CC.DBEEFGDBAAFGHHIJFG..IJKK.LLMM.:27',
'.BB.CDE...CDEF.AADGF.HIIGJJHKKGLLMMM:27',
'BB.CDEF..CDEFAAGDE.HIGJJKHILL.KMMNN.:27',
'BB..CCDDEEFGAAH.FG..HIIGJKKL..JMMLNN:27',
'..xBCC..DB.EAAD..EFGGHHEFIJJK..ILLK.:28',
'...xBBCCCD..EAADFGEHIIFGxHJKKGLLJ...:28',
'BB.C.D.E.CFDGEAAFDGHHI....JIKK..JLLL:28',
'BC.DD.BCEEFGBAAHFGIIJHFG..JKK..LLMM.:28',
'BCDDEEBC.FFGBCAA.GHHIJ.G..IJKK.LLMM.:28',
'.BC.DDEBCFFGEBAA.GHHIJ.G..IJKK.LLMM.:28',
'BBCCCDEE..FDAA.GF.HIIGJJH.KLLLMMK...:28',
'BCCDDEB.FGGEAAFH..I..HJJIKKHL.MM..L.:28',
'BBB.CD..EECDAAFG..H.FGIIHJJxKKLLMM..:29',
'BBCCC.DDDEEFAAG..FHHGIJ.KLLIJxK.MMM.:29',
'.BBCCDEEE..DF.AAGHFIIJGH..KJLLMMKJ..:29',
'BBCDEF..CDEF.AAD.GHHIJJGK.I.LLK.MM..:29',
'.BCCDD.B.EFFGAAE.HGII..HJ.KLLHJ.KMMM:29',
'.BB.CDEFG.CDEFGAAHIIIJ.H..KJLLMMKNN.:29',
'BCC.DEBFG.DE.FGAAHIIIJ.H..KJLLMMKNN.:29',
'..BCDDE.BCFGEAAHFGIJJHxKI.LL.KMMNN..:29',
'BC.DDDBCEExFAAG..FHHG.IJ.KKKIJ..LLL.:30',
'BBBCDEFGGCDEF.HAAEIIH....JKKK..JLLMM:30',
'.xBBCCDDEEF.GAAHF.G.IHJJ..IKKLx.MM.L:30',
'BCCD.EBF.DGEHFAAGEHIIJG.H.KJLLMMKNN.:30',
'.BBC..DE.CFFDEAAGHIJJ.GHI.KLLHMMKNN.:30',
'BBCCCDEEEFFDAAG..H..GIIHJ..KLLJMMKNN:30',
'BBCDE...CDE.FAAGE.F.HGII..HJJK.....K:31',
'B..CCCB.DDxEAAF..EGGFHIJKKKHIJ..LLL.:31',
'BBx.....CDEEAACD..FGHHIJFG..IJKKLLIJ:31',
'BCCD.xB.EDFFAAE.GH.IJJGH.IK.LLMMK..x:31',
'BBBCCD.EEFFDAAG..HI.GJJHIKKLMHNN.LM.:31',
'.BBBCD.EEFCDAAGF.HI.GJJHI.KKLLMMNNN.:31',
'.BBCCC...DEE.AAD...FGHHI.FG.JIKKLLJI:32',
'BCCD.EBF.DGEBFAAG.HHIJG...IJKK.LLMM.:32',
'BCCD.EBF.DGEBFAAGEHHIJG...IJKK.LLMM.:32',
'BB.CDDEEECFG.HAAFG.HIJJGK.ILL.KMMNN.:32',
'BBC..DE.C.FDEGAAFHIGJJxHI..KLLMM.KNN:32',
'B..CCCB.DDxEAAFG.EHHFGIJKKKGIJ.LLL..:33',
'BCCDDEB.FGGEAAFH.....HIIJJJHK..xLLK.:33',
'B.CCDDB.E..FAAE..F.GGHHIJJJKLI.MMKL.:33',
'.BCCDD.BE...AAE..FGHHIIFGJJKLMNNNKLM:33',
'BCDDEEBC.FFGBCAAHGIIJKHG..JKLL.MMNN.:33',
'BCDDDEBC..FEBAAGFEHHIGF...IJJ..KKLL.:34',
'BCDDDEBC..FEBAAGF.HHIGF...IJJ..KKLL.:34',
'.BCCC.DB.EFFDAAE.G..HIIGJ.HKKGJ.HLLL:34',
'BCDDEEBCFFGH.CAAGHIIJKGH..JKLL.MMNN.:34',
'.BCCDDEBFFGHEBAAGHIIJKGH..JKLL.MMNN.:34',
'BCCDDDB.EFFGAAEH.G...HII.JJJK.LLMMK.:35',
'BBBCC.DDDE..AAFE.GH.FIIGH.JJKLMM..KL:35',
'...BCC.xDBEFAADGEFHH.GIJKLLLIJK.MMM.:35',
'...BCC..DBEFAADGEFHH.GIJKLLLIJK.MMM.:35',
'BBBCC....DEEAAFD.GH.FIIGH.JJKLMMNNKL:35',
'B..CDDBE.CFGHEAAFGHxIJJGKKI....LLLMM:36',
'..xBB...CDEEAACD..FGGH.IFJJHKILLMMKI:36',
'BCCD..BE.DFGBEAAFGHHIJ.G..IJKK.LLLMM:36',
'BCDDEEBCFFGHBCAAGHIIJKGH..JKLL.MMNN.:36',
'BCDDEEBCFFG.BAAHGIJJKHGI..KLLI.MMNN.:36',
'BCCD..B.EDFFGHEAAIGHJ..I..JKKLx.MMML:37',
'BCCDDDB..EFFAAGE...HGIIJ.H..KJLLMMKJ:37',
'BB.C..DE.CFGDEAAFGDHHI.G..JIKK..JLLL:38',
'BB.C...D.CEF.DAAEFGHHI.FG.JIKKG.JLLL:38',
'..BCCCDDBEFGHAAEFGHII..JKKLL.JMMNNNJ:39',
'BBCDD.E.C.F.E.AAFGHH.IxGJJ.I.GKKKLL.:40',
'B.CCDDB.EE.FAAGH.F..GHIIJJG..K.xLLLK:40',
'BB.CD.EEECDFAA.CGFH.IIGJH.KLLJMMK...:41',
'BBBCC.DDDE..AAFE.G..FHHGI.JJKLIMMMKL:41',
'.BBCD.EEECDFAA.CGFH.IIGJH.KLLJMMK...:41',
'B.CCDDBxEEEFAAGH.F..GHII.JJJKL..MMKL:43',
'B.CC..BDDDE.AA.FEGHHIFEG..IJKK.LLJ..:44',
'B.CCDDBxEEEFAAGH.F..GHII.JJJKL.MMMKL:44'
];
// ---------------------------------------------------------------- packs
const PACKS = [
  {name: 'Easy',         col: '#7cc4ff'},
  {name: 'Intermediate', col: '#ffd23f'},
  {name: 'Advanced',     col: '#ff9f43'},
  {name: 'Expert',       col: '#ff6b8b'},
  {name: 'Master',       col: '#c59bff'},
];
const PER = 50, NL = LEVELS.length;
// natural wood shades for the blocks [light, dark] (the red key block is separate)
const WOODS = [['#ecc994', '#c8995c'], ['#dba86a', '#ad7740'], ['#cc9055', '#9a6133'], ['#bb7d48', '#87522a'],
               ['#a66d40', '#714424'], ['#f3dbb0', '#d3ad79'], ['#8d5d37', '#5c391e'], ['#d3a575', '#a5774b']];
const COLS = WOODS.map(w => w[0]);
const KEYWOOD = ['#ea2c20', '#a8120d'], FRAMEWOOD = ['#d9a465', '#a8733c'], FLOORWOOD = ['#4c2e19', '#2c180b'];

// ---------------------------------------------------------------- wood grain, painted once at load
function noiseGen(seed){
  const P = new Uint8Array(512); let s = seed * 9301 + 49297;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--){ const j = rnd() * (i + 1) | 0; const t = P[i]; P[i] = P[j]; P[j] = t; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const V = new Float32Array(256); for (let i = 0; i < 256; i++) V[i] = rnd();
  const f = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = f(x - xi), yf = f(y - yi), X = xi & 255, Y = yi & 255;
    const a = V[P[X + P[Y]]], b = V[P[X + 1 + P[Y]]], c = V[P[X + P[Y + 1]]], d = V[P[X + 1 + P[Y + 1]]];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function woodTex(pal, w, h, seed, rings){  // grain runs left to right
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'), img = x.createImageData(w, h), D = img.data;
  const n = noiseGen(seed), m = noiseGen(seed + 77), L = hex(pal[0]), K = hex(pal[1]);
  const ph = (seed * 0.37) % 1;
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++){
    const warp = (n(X * 0.006, y * 0.035) - .5) * 2.2 + (n(X * 0.02 + 40, y * 0.08) - .5) * 0.5;
    let t = y / h * rings + warp + ph; t -= Math.floor(t);
    const band = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 3);          // soft rings
    const late = t > .86 ? (t - .86) / .14 : 0;                              // thin dark late-wood line
    const fib = m(X * 0.03, y * 0.9) - .5;                                   // fine fibres
    let k = .35 * band + .55 * late * late + fib * .35;
    k = Math.max(0, Math.min(1, k));
    const o = (y * w + X) * 4;
    D[o] = L[0] + (K[0] - L[0]) * k; D[o + 1] = L[1] + (K[1] - L[1]) * k; D[o + 2] = L[2] + (K[2] - L[2]) * k; D[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return cv;
}
const turn = cv => { const c = document.createElement('canvas'); c.width = cv.height; c.height = cv.width;
  const x = c.getContext('2d'); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(cv, 0, 0); return c; };
const TEX = (() => {  // TEX.h[shade][variant], TEX.v[...], plus key, frame, floor
  const out = {h: [], v: []};
  WOODS.forEach((pal, s) => { out.h[s] = []; out.v[s] = [];
    for (let k = 0; k < 2; k++){ const cv = woodTex(pal, 420, 120, 11 + s * 7 + k * 3, 3 + k);
      out.h[s].push(cv.toDataURL('image/jpeg', .9)); out.v[s].push(turn(cv).toDataURL('image/jpeg', .9)); } });
  const kc = woodTex(KEYWOOD, 300, 120, 5, 3); out.key = kc.toDataURL('image/jpeg', .9);
  out.frame = woodTex(FRAMEWOOD, 600, 600, 21, 9).toDataURL('image/jpeg', .9);
  out.floor = woodTex(FLOORWOOD, 600, 600, 33, 6).toDataURL('image/jpeg', .9);
  return out;
})();
document.querySelector('main').style.setProperty('--glframe', `url(${TEX.frame})`);
document.querySelector('main').style.setProperty('--glfloor', `url(${TEX.floor})`);
document.querySelector('main').style.setProperty('--glkey', `url(${TEX.key})`);

// ---------------------------------------------------------------- helpers
const $ = id => document.getElementById(id);
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const main = document.querySelector('main');

// The Beginner pack (first 50) was removed in Dec 2026: move old results down by 50 into the new keys.
let best = get('gridBest2', null);          // level index -> fewest moves used
if (!best){ best = {}; const old = get('gridBest', {}); for (const k in old) if (+k >= 50) best[k - 50] = old[k]; put('gridBest2', best); }
let pack = get('gridPack2', null);
if (pack == null) pack = Math.max(0, get('gridPack', 1) - 1);
pack = Math.min(PACKS.length - 1, pack);
let lvl = 0, pieces = [], walls = [], minMoves = 0;
let moves = 0, hist = [], t0 = 0, t1 = 0, timer = 0, won = false, sel = -1;
let cell = 60, pad = 10;

function parse(s){
  const [g, m] = s.split(':'), P = [], W = [], seen = {};
  for (let i = 0; i < 36; i++){
    const ch = g[i];
    if (ch === 'x'){ W.push({r: i/6|0, c: i%6}); continue; }
    if (ch === '.' || seen[ch]) continue; seen[ch] = 1;
    const h = (i%6 < 5 && g[i+1] === ch), st = h ? 1 : 6; let len = 1;
    while (g[i + len*st] === ch && (!h || (i%6) + len < 6)) len++;
    const pc = {r: i/6|0, c: i%6, len, h, key: ch === 'A'};
    if (pc.key) P.unshift(pc); else P.push(pc);
  }
  return {P, W, min: +m};
}
const packOf = i => Math.floor(i / PER);
const isOpen = i => i % PER === 0 || best[i - 1] != null;

// ---------------------------------------------------------------- picker
function showPicker(){
  stopTimer();
  main.dataset.mode = 'pick';
  const solved = Object.keys(best).length;
  $('glsolved').textContent = solved + '/' + NL;
  $('glpacks').innerHTML = PACKS.map((p, k) => {
    let n = 0; for (let i = k*PER; i < (k+1)*PER; i++) if (best[i] != null) n++;
    const lo = parse(LEVELS[k*PER]).min, hi = parse(LEVELS[Math.min(NL, (k+1)*PER) - 1]).min;
    return `<button class="gl-pack${k === pack ? ' on' : ''}" data-k="${k}" style="--pc:${p.col}">
      <b>${p.name}</b><span>${n}/${PER} solved</span><small>${lo}–${hi} moves</small>
      <i style="width:${n / PER * 100}%"></i></button>`;
  }).join('');
  let h = '';
  for (let i = pack*PER; i < Math.min(NL, (pack+1)*PER); i++){
    const open = isOpen(i), b = best[i], perfect = b != null && b <= parse(LEVELS[i]).min;
    h += `<button class="gl-lv${b != null ? ' done' : ''}${perfect ? ' perfect' : ''}${open ? '' : ' locked'}" data-i="${i}" ${open ? '' : 'disabled'} style="--pc:${PACKS[pack].col}">
      ${open ? mini(i) : '<em>🔒</em>'}<b>${i % PER + 1}</b>${b != null ? `<span>${perfect ? '★' : '✓'}</span>` : ''}</button>`;
  }
  $('gllevels').innerHTML = h;
}
function mini(i){  // a small picture of the puzzle for the level grid
  const L = parse(LEVELS[i]), u = 100 / 6;
  const box = (r, c, w, h, cls, col) => `<i class="${cls}" style="left:${c*u}%;top:${r*u}%;width:${w*u}%;height:${h*u}%${col ? ';--bc:' + col : ''}"></i>`;
  return '<div class="gl-mini">' + L.P.map((p, k) => box(p.r, p.c, p.h ? p.len : 1, p.h ? 1 : p.len, p.key ? 'k' : '', p.key ? '' : COLS[(k * 5 + i) % COLS.length])).join('')
    + L.W.map(w => box(w.r, w.c, 1, 1, 'w')).join('') + '</div>';
}
$('glpacks').addEventListener('click', e => {
  const b = e.target.closest('.gl-pack'); if (!b) return;
  pack = +b.dataset.k; put('gridPack2', pack); showPicker();
});
$('gllevels').addEventListener('click', e => {
  const b = e.target.closest('.gl-lv'); if (!b || b.disabled) return;
  start(+b.dataset.i);
});

// ---------------------------------------------------------------- board
const board = $('glboard');
function size(){
  const W = Math.min(560, board.parentElement.clientWidth || 560, PHV(230, 70) - 230);
  const s = Math.max(240, W);
  cell = Math.floor(s / 6.6); pad = Math.round(cell * .3);
  board.style.width = board.style.height = (cell * 6 + pad * 2) + 'px';
  board.style.setProperty('--cell', cell + 'px');
  board.style.setProperty('--pad', pad + 'px');
  pieces.forEach((p, i) => place(i, true));
  walls.forEach(w => { w.el.style.transform = `translate(${pad + w.c*cell}px,${pad + w.r*cell}px)`; });
}
function place(i, instant, frac){
  const p = pieces[i], el = p.el;
  const r = p.h ? p.r : (frac != null ? frac : p.r), c = p.h ? (frac != null ? frac : p.c) : p.c;
  el.style.transition = instant ? 'none' : '';
  el.style.width = ((p.h ? p.len : 1) * cell) + 'px';
  el.style.height = ((p.h ? 1 : p.len) * cell) + 'px';
  el.style.transform = `translate(${pad + c*cell}px,${pad + r*cell}px)`;
}
function occ(skip){
  const o = new Array(36).fill(0);
  walls.forEach(w => o[w.r*6 + w.c] = 1);
  pieces.forEach((p, i) => { if (i === skip) return; for (let k = 0; k < p.len; k++) o[p.h ? p.r*6 + p.c + k : (p.r + k)*6 + p.c] = 1; });
  return o;
}
function range(i){  // how far piece i can slide: [lo, hi] in cells along its axis
  const p = pieces[i], o = occ(i);
  if (p.h){ let lo = p.c, hi = p.c; while (lo > 0 && !o[p.r*6 + lo - 1]) lo--; while (hi + p.len < 6 && !o[p.r*6 + hi + p.len]) hi++; return [lo, hi]; }
  let lo = p.r, hi = p.r; while (lo > 0 && !o[(lo - 1)*6 + p.c]) lo--; while (hi + p.len < 6 && !o[(hi + p.len)*6 + p.c]) hi++; return [lo, hi];
}

function start(n){
  lvl = n; pack = packOf(n); put('gridPack2', pack);
  const L = parse(LEVELS[n]);
  minMoves = L.min;
  board.querySelectorAll('.gl-b, .gl-w, .gl-ghost').forEach(e => e.remove());
  board.classList.remove('won');
  pieces = L.P.map((p, i) => {
    const el = document.createElement('div');
    el.className = 'gl-b ' + (p.h ? 'h' : 'v') + (p.key ? ' key' : '');
    if (!p.key){ const s = (i * 5 + n) % WOODS.length; el.style.setProperty('--bc', COLS[s]); el.style.setProperty('--tex', `url(${TEX[p.h ? 'h' : 'v'][s][(i + n) % 2]})`); el.style.setProperty('--tp', ((i * 37 + n * 13) % 100) + '% ' + ((i * 61 + n * 7) % 100) + '%'); }
    el.innerHTML = '<span></span>';
    el.dataset.i = i;
    board.appendChild(el);
    return Object.assign({el, r0: p.r, c0: p.c}, p);
  });
  walls = L.W.map(w => { const el = document.createElement('div'); el.className = 'gl-w'; board.appendChild(el); return Object.assign({el}, w); });
  moves = 0; hist = []; won = false; sel = -1; t0 = 0; t1 = 0;
  stopTimer();
  $('glwin').hidden = true;
  main.dataset.mode = 'play';
  $('glpackname').textContent = PACKS[pack].name;
  $('glpn').textContent = n % PER + 1;
  $('glbest').textContent = best[n] != null ? best[n] : '--';
  $('glprev').disabled = !(n > 0 && isOpen(n - 1));
  $('glnext').disabled = !(n + 1 < NL && isOpen(n + 1));
  $('glgoal').innerHTML = `Can be solved in <b>${minMoves}</b> moves`;
  size();
  requestAnimationFrame(() => size());
  ui();
}
function ui(){
  $('glnum').textContent = (lvl + 1) + '/' + NL;
  $('glmoves').textContent = moves; $('glmv').textContent = moves;
  $('gltime').textContent = fmt(t0 ? ((t1 || Date.now()) - t0) / 1000 : 0);
  $('glundo').disabled = !hist.length || won;
  pieces.forEach((p, i) => p.el.classList.toggle('sel', i === sel));
}
function stopTimer(){ clearInterval(timer); timer = 0; }
function tick(){ if (!t0){ t0 = Date.now(); timer = setInterval(ui, 250); } }

// one "move" = one block slid any distance (keyboard steps of the same block join into one move)
function commit(i, from, to, merge){
  if (from === to) return;
  tick(); SFX('slide', {v: .6 + Math.min(4, Math.abs(to - from)) * .1});
  const last = hist[hist.length - 1];
  if (merge && last && last.i === i && last.kb){
    if (last.from === to){ hist.pop(); moves--; } // it went back where it started
  } else { hist.push({i, from, kb: !!merge}); moves++; }
  clearHint();
  ui();
  if (pieces[0].c === 4) win();
}
function setPos(i, v){ const p = pieces[i]; if (p.h) p.c = v; else p.r = v; }
const posOf = i => pieces[i].h ? pieces[i].c : pieces[i].r;

// ---------------------------------------------------------------- dragging
let drag = null;
board.addEventListener('pointerdown', e => {
  if (won) return;
  const el = e.target.closest('.gl-b'); if (!el) return;
  const i = +el.dataset.i, p = pieces[i];
  const [lo, hi] = range(i);
  drag = {i, lo, hi, start: posOf(i), x: e.clientX, y: e.clientY, moved: false, el};
  board.classList.remove('kb');
  sel = i; ui();
  el.classList.add('drag');
  el.setPointerCapture(e.pointerId);
  e.preventDefault();
});
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const p = pieces[drag.i], d = (p.h ? e.clientX - drag.x : e.clientY - drag.y) / cell;
  if (Math.abs(d) > .04) drag.moved = true;
  let v = drag.start + d;
  // a little rubber band past the ends
  if (v < drag.lo) v = drag.lo - Math.min(.12, (drag.lo - v) * .25);
  if (v > drag.hi) v = drag.hi + Math.min(.12, (v - drag.hi) * .25);
  place(drag.i, true, v);
});
function endDrag(e){
  if (!drag) return;
  const p = pieces[drag.i], d = (p.h ? e.clientX - drag.x : e.clientY - drag.y) / cell;
  let v = Math.round(Math.max(drag.lo, Math.min(drag.hi, drag.start + d)));
  drag.el.classList.remove('drag');
  setPos(drag.i, v);
  place(drag.i, false);
  const dr = drag; drag = null;
  commit(dr.i, dr.start, v, false);
}
board.addEventListener('pointerup', endDrag);
board.addEventListener('pointercancel', endDrag);

// ---------------------------------------------------------------- keys
function nudge(dx, dy){
  if (won) return;
  if (sel < 0) sel = 0;
  board.classList.add('kb');
  const p = pieces[sel];
  const d = p.h ? dx : dy; if (!d) return;
  const [lo, hi] = range(sel), from = posOf(sel), to = from + d;
  if (to < lo || to > hi){ bump(sel); return; }
  setPos(sel, to); place(sel, false);
  commit(sel, from, to, true);
}
function bump(i){ SFX('stuck'); const el = pieces[i].el; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
document.addEventListener('keydown', e => {
  if (main.dataset.mode !== 'play') return;
  const k = e.key;
  if (!$('glwin').hidden){ if (k === 'Enter' && lvl + 1 < NL && isOpen(lvl + 1)) start(lvl + 1); else if (k === 'Escape') showPicker(); return; }
  if (k === 'ArrowLeft'){ nudge(-1, 0); e.preventDefault(); }
  else if (k === 'ArrowRight'){ nudge(1, 0); e.preventDefault(); }
  else if (k === 'ArrowUp'){ nudge(0, -1); e.preventDefault(); }
  else if (k === 'ArrowDown'){ nudge(0, 1); e.preventDefault(); }
  else if (k === 'Tab'){ sel = (sel + (e.shiftKey ? pieces.length - 1 : 1)) % pieces.length; board.classList.add('kb'); ui(); e.preventDefault(); }
  else if (k === 'u' || k === 'U' || (k === 'z' && (e.ctrlKey || e.metaKey))) undo();
  else if (k === 'r' || k === 'R') start(lvl);
  else if (k === 'h' || k === 'H') hint();
  else if (k === 'Escape') showPicker();
});

function undo(){
  if (!hist.length || won) return;
  const m = hist.pop(); moves--;
  SFX('slide', {v: .6}); setPos(m.i, m.from); place(m.i, false);
  sel = m.i; clearHint(); ui();
}

// ---------------------------------------------------------------- hint: solve from here, show the best next move
function solveFrom(){
  const np = pieces.length, H = pieces.map(p => p.h), L = pieces.map(p => p.len);
  const wo = new Uint8Array(36); walls.forEach(w => wo[w.r*6 + w.c] = 1);
  const startA = pieces.map(p => p.r*6 + p.c), enc = a => String.fromCharCode.apply(null, a);
  const s0 = enc(startA), prev = new Map([[s0, null]]), Q = [s0];
  for (let q = 0; q < Q.length; q++){
    const key = Q[q], a = [], o = wo.slice();
    for (let i = 0; i < np; i++){ const p = key.charCodeAt(i); a.push(p); for (let k = 0; k < L[i]; k++) o[p + k*(H[i] ? 1 : 6)] = 1; }
    if (a[0] % 6 === 4){
      let k = key, first = null;
      while (prev.get(k)){ first = prev.get(k); k = first.from; }
      return first;
    }
    for (let i = 0; i < np; i++){
      const p = a[i], r = p/6|0, c = p%6, st = H[i] ? 1 : 6, steps = [];
      if (H[i]){ for (let c2 = c-1; c2 >= 0 && !o[r*6+c2]; c2--) steps.push(r*6+c2); for (let c2 = c+1; c2 + L[i] <= 6 && !o[r*6+c2+L[i]-1]; c2++) steps.push(r*6+c2); }
      else { for (let r2 = r-1; r2 >= 0 && !o[r2*6+c]; r2--) steps.push(r2*6+c); for (let r2 = r+1; r2 + L[i] <= 6 && !o[(r2+L[i]-1)*6+c]; r2++) steps.push(r2*6+c); }
      for (const np2 of steps){ a[i] = np2; const k2 = enc(a); if (!prev.has(k2)){ prev.set(k2, {from: key, i, to: np2}); Q.push(k2); } }
      a[i] = p;
    }
  }
  return null;
}
function clearHint(){ board.querySelectorAll('.gl-ghost').forEach(e => e.remove()); pieces.forEach(p => p.el.classList.remove('hinted')); }
function hint(){
  if (won) return;
  clearHint();
  const m = solveFrom(); if (!m) return;
  const p = pieces[m.i], r = m.to/6|0, c = m.to%6;
  const g = document.createElement('div');
  g.className = 'gl-ghost' + (p.key ? ' key' : '');
  g.style.width = ((p.h ? p.len : 1) * cell) + 'px';
  g.style.height = ((p.h ? 1 : p.len) * cell) + 'px';
  g.style.transform = `translate(${pad + c*cell}px,${pad + r*cell}px)`;
  board.appendChild(g);
  p.el.classList.add('hinted');
  sel = m.i; ui();
}

// ---------------------------------------------------------------- winning
function win(){
  SFX('out', {d: .12}); SFX('win', {d: .75}); won = true; t1 = Date.now(); stopTimer(); ui();
  const k = pieces[0];
  k.el.classList.add('out');
  k.el.style.transition = '';
  k.el.style.transform = `translate(${pad + 7.5*cell}px,${pad + k.r*cell}px)`;
  board.classList.add('won');
  const first = best[lvl] == null;
  if (first || moves < best[lvl]){ best[lvl] = moves; put('gridBest2', best); }
  $('glbest').textContent = best[lvl];
  $('glnext').disabled = !(lvl + 1 < NL);
  const perfect = moves <= minMoves, secs = (t1 - t0) / 1000;
  setTimeout(() => {
    if (!won) return;
    const next = lvl + 1 < NL;
    $('glwin').innerHTML = `<div class="sk-card gl-card">
      <h2>${perfect ? '★ Perfect! ★' : 'Puzzle solved!'}</h2>
      <p class="gl-sub">${PACKS[pack].name} · Puzzle ${lvl % PER + 1}</p>
      <ul><li>Moves: <b>${moves}</b></li><li>Time: <b>${fmt(secs)}</b></li><li>Best: <b>${best[lvl]}</b></li></ul>
      <p class="sk-min">(Least moves possible: ${minMoves})</p>
      <div class="row"><button class="btn" id="glwl">Puzzles</button><button class="btn" id="glwr">Play again</button>${next ? '<button class="btn go" id="glwn">Next puzzle</button>' : ''}</div>
    </div>`;
    $('glwin').hidden = false;
    $('glwl').onclick = showPicker;
    $('glwr').onclick = () => start(lvl);
    if (next) $('glwn').onclick = () => start(lvl + 1);
  }, 900);
}

$('glundo').onclick = undo;
$('glrestart').onclick = () => start(lvl);
$('glhint').onclick = hint;
$('gllevelsbtn').onclick = showPicker;
$('glprev').onclick = () => { if (lvl > 0 && isOpen(lvl - 1)) start(lvl - 1); };
$('glnext').onclick = () => { if (lvl + 1 < NL && isOpen(lvl + 1)) start(lvl + 1); };
window.addEventListener('resize', () => { if (main.dataset.mode === 'play') size(); });
showPicker();
