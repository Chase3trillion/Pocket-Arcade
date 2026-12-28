/* Never Have I Ever: every line finishes "Never have I ever ..." */
window.GKD_NEVER = [
{id: 'day', name: 'Everyday life', icon: '🏠', w: `worn my clothes inside out all day without noticing
laughed so hard that a drink came out of my nose
eaten food that fell on the floor
walked into a glass door
sent a message to the wrong person
pretended to be asleep
forgotten the name of somebody I was talking to
re-gifted a present
used somebody else's toothbrush
locked myself out of the house
talked to a pet as if it could answer
eaten a whole pizza by myself
cut my own hair and regretted it
waved back at somebody who was waving at someone else
fallen asleep on the bus or train and missed my stop
put salt in something instead of sugar
stayed in my pyjamas for a whole weekend
looked for my phone while I was holding it
burned something so badly that the smoke alarm went off
gone back to check whether I locked the door, twice
laughed at a joke I didn't understand
worn odd socks on purpose
said "you too" when a waiter told me to enjoy my meal
eaten dessert before dinner
broken something and blamed somebody else`},
{id: 'brave', name: 'Adventures', icon: '🧗', w: `been on a plane
seen a shark in real life
slept outside under the stars
ridden a horse
been on television
broken a bone
swum in the sea at night
got lost in a foreign country
climbed a mountain to the very top
been on a roller coaster that goes upside down
held a snake
met somebody famous
been in a helicopter
been chased by an animal
learned to say hello in five languages
gone a whole week without the internet
won a trophy
been skiing or snowboarding
eaten something still moving or looking at me
jumped off something higher than my own house into water
been to another continent
found money on the street and kept it
driven a boat
seen a volcano
been on stage in front of more than fifty people`},
{id: 'school', name: 'School days', icon: '🎒', w: `copied somebody's homework
been sent out of the classroom
fallen asleep in class
called a teacher "Mum" or "Dad"
got a perfect score on a test
forgotten that there was a test
pretended to be ill to stay home
passed secret notes in class
tripped in front of the whole school
written an essay the night before
cried at school
been the last one picked for a team
eaten in class without being caught
laughed when everybody had to be quiet
had a crush on a teacher
won a school race
lost my schoolbag
signed something with my parents' name
skipped a lesson
eaten glue or paper
been in a school play
broken something at school and said nothing
read the summary instead of the book
wished it would snow so school would close
stayed friends with somebody from my very first class`},
{id: 'oops', name: 'Embarrassing', icon: '🙈', w: `had food stuck in my teeth for hours and nobody told me
walked into the wrong toilet
farted in public and looked at somebody else
fallen over while trying to look cool
sung out loud with headphones on and been heard
liked a very old photo by accident
forgotten my own phone number
said "love you" at the end of a work or school call by accident
split my trousers in public
talked about somebody who was standing right behind me
practised a conversation in the mirror
cried at a cartoon
been caught picking my nose
walked out with toilet paper on my shoe
knocked something over in a shop
sent a voice message I deeply regretted
clapped at the wrong moment
got stuck in a piece of clothing in a changing room
pretended to know a song and been caught
looked up my own name on the internet
danced alone in the lift
been scared by my own reflection
asked for help and it was right in front of me
gone to a party on the wrong day
got somebody's name wrong for months`},
{id: 'food', name: 'Food', icon: '🌮', w: `eaten breakfast for dinner
drunk milk straight from the carton
tried insects as a snack
eaten so much that I had to lie down
licked the plate clean
put pineapple on a pizza and loved it
hidden sweets from my family
eaten something past its date and hoped for the best
set off to buy one thing and come home with ten snacks
tried to cook something from a video and failed
eaten baby food as a grown-up or big kid
cried because of a hot pepper
eaten cake for breakfast
spat out food into a napkin
taken food off a stranger's plate
finished somebody's leftovers without asking
eaten ice cream straight from the tub
dipped chips in ice cream
made a sandwich in the middle of the night
sent food back in a restaurant
lied about liking somebody's cooking
drunk something thinking it was something else
baked bread
eaten an entire jar of something with a spoon
gone a day without eating anything sweet`},
{id: 'phone', name: 'Phones + internet', icon: '📱', w: `dropped my phone in the toilet
dropped my phone on my own face
spent more than five hours in a day on my phone
pretended to be on the phone to avoid somebody
read a message and "forgot" to answer for a week
taken over twenty photos to get one good selfie
posted something and deleted it a minute later
bought something online in the middle of the night
fallen for a fake story on the internet
played a game until the sun came up
muted a group chat with people in this room
used the same password for everything
looked at somebody's phone over their shoulder
walked into something while looking at my phone
broken a phone screen
sent a screenshot to the very person it was about
watched a whole series in one weekend
got angry at a video game and thrown something
talked to a robot voice as if it were a person
made a video hoping that it would go viral
argued with a stranger online
searched for an illness and scared myself
turned my camera off so nobody saw I was in bed
joined a video call without trousers
saved a funny picture just to send it to somebody here`},
{id: 'grown', name: 'Grown-ups', icon: '🍸', adult: 1, w: `gone on a blind date
texted an ex late at night
been thrown out of a bar
had a hangover that lasted two days
kissed somebody and not known their name
lied on my CV
called in sick when I wasn't
fallen asleep at a party
dated two people at the same time
been in love with a friend and said nothing
kissed somebody in this room
gone to work without sleeping at all
got a tattoo I regret
sneaked out of somebody's house in the morning
drunk-dialled my boss or a parent
walked out in the middle of a date
faked a phone call to escape a date
checked a partner's phone
quit a job without telling anybody first
been skinny-dipping
flirted my way out of trouble
gone back to an ex
cried in the toilet at a party
told a secret I had promised to keep
said "I love you" without meaning it`}
].map(p => ({...p, w: p.w.split('\n')}));
