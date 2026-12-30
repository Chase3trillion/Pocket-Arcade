/* The secret words of Getting Warmer, written by hand. The daily word goes by its place in a fixed shuffle of this list, so only add words at the END of the second list (GW_MORE) and never reorder. */
window.GW_WORDS = `ocean river mountain forest desert island beach volcano storm thunder lightning rainbow snow winter summer autumn sunrise shadow moon planet star galaxy comet rocket astronaut telescope
kitchen bedroom garden garage roof window door chimney stairs furniture chair table sofa pillow blanket mattress lamp mirror carpet curtain clock candle oven fridge kettle spoon knife plate bottle basket
bread butter cheese pizza soup salad sandwich pancake chocolate cookie cake honey sugar salt pepper garlic onion tomato potato carrot lemon orange banana apple cherry grape coffee tea milk juice wine beer breakfast dinner picnic recipe
dog cat horse cow sheep goat pig chicken duck rabbit mouse tiger lion elephant monkey bear wolf fox deer whale shark dolphin turtle snake frog spider butterfly bee ant eagle owl penguin parrot dinosaur dragon
doctor nurse teacher lawyer farmer soldier pilot sailor chef baker artist painter musician singer dancer actor writer poet scientist engineer mechanic plumber carpenter detective judge thief spy king queen prince knight pirate wizard ghost monster
school library museum hospital prison castle church temple hotel restaurant bakery factory farm airport station harbor bridge tunnel tower stadium theater circus zoo cemetery village city street highway
car truck bus train airplane helicopter bicycle motorcycle ship submarine canoe engine wheel ticket passport suitcase map compass journey vacation
guitar piano violin drum trumpet flute orchestra concert song dance movie camera photograph painting sculpture statue novel poem story newspaper magazine letter envelope diary dictionary pencil
football basketball tennis golf hockey baseball boxing wrestling swimming skiing marathon race trophy referee chess puzzle dice poker
computer robot keyboard internet telephone television radio battery laser microscope calculator satellite
shirt dress skirt trousers jacket coat hat glove scarf boot shoe sock necklace ring crown jewel diamond umbrella pocket button uniform costume mask
heart brain blood bone skeleton muscle stomach lung shoulder elbow knee finger thumb tooth tongue nose eye ear hair beard skin tear smile
gold silver iron copper steel wood stone brick glass paper plastic cotton wool silk leather
money bank market shop coin wallet debt salary tax insurance treasure
birthday wedding funeral festival party gift balloon fireworks magic
love anger fear joy sadness jealousy courage patience pride shame hope dream sleep nightmare memory secret mystery luck
war battle army weapon sword shield bomb cannon peace victory crime murder poison evidence
fire smoke flame ash ice water steam wind cloud rain fog flood earthquake drought
baby child teenager parent grandmother uncle twin neighbor friend enemy stranger marriage divorce
medicine vaccine surgery fever headache cough allergy wound bandage
hammer screwdriver saw nail rope ladder shovel bucket broom needle scissors glue paint
flower rose tulip tree leaf root seed grass mushroom cactus honeycomb
number zero triangle circle square geometry history biology chemistry physics language grammar alphabet
election president government police parliament flag border citizen protest
morning evening midnight weekend calendar century future silence noise echo whisper laughter joke riddle
gravity electricity magnet shadow oxygen atom fossil experiment`.split(/\s+/).filter((w, i, a) => a.indexOf(w) === i);
window.GW_MORE = ``.split(/\s+/).filter(Boolean);
