// Quotes for Cryptoquote: "quote|who|where it comes from". Only out-of-copyright works, each with its real source.
// No "internet quotes": if the source isn't known, it doesn't go in. Add new ones at the END (saved games and dailies go by line number).
const CY_QUOTES = `
It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.|Jane Austen|Pride and Prejudice, 1813
For what do we live, but to make sport for our neighbours, and laugh at them in our turn?|Jane Austen|Pride and Prejudice, 1813
I could easily forgive his pride, if he had not mortified mine.|Jane Austen|Pride and Prejudice, 1813
Vanity and pride are different things, though the words are often used synonymously.|Jane Austen|Pride and Prejudice, 1813
There are few people whom I really love, and still fewer of whom I think well.|Jane Austen|Pride and Prejudice, 1813
I declare after all there is no enjoyment like reading!|Jane Austen|Pride and Prejudice, 1813
One half of the world cannot understand the pleasures of the other.|Jane Austen|Emma, 1815
Silly things do cease to be silly if they are done by sensible people in an impudent way.|Jane Austen|Emma, 1815
The person, be it gentleman or lady, who has not pleasure in a good novel, must be intolerably stupid.|Jane Austen|Northanger Abbey, 1817
You pierce my soul. I am half agony, half hope.|Jane Austen|Persuasion, 1817
It was the best of times, it was the worst of times.|Charles Dickens|A Tale of Two Cities, 1859
It is a far, far better thing that I do, than I have ever done.|Charles Dickens|A Tale of Two Cities, 1859
There is nothing in the world so irresistibly contagious as laughter and good-humour.|Charles Dickens|A Christmas Carol, 1843
I will honour Christmas in my heart, and try to keep it all the year.|Charles Dickens|A Christmas Carol, 1843
I wear the chain I forged in life. I made it link by link, and yard by yard.|Charles Dickens|A Christmas Carol, 1843
Take nothing on its looks; take everything on evidence. There's no better rule.|Charles Dickens|Great Expectations, 1861
Annual income twenty pounds, annual expenditure nineteen nineteen and six, result happiness.|Charles Dickens|David Copperfield, 1850
Procrastination is the thief of time. Collar him!|Charles Dickens|David Copperfield, 1850
Heaven knows we need never be ashamed of our tears, for they are rain upon the blinding dust of earth.|Charles Dickens|Great Expectations, 1861
There are more things in heaven and earth, Horatio, than are dreamt of in your philosophy.|William Shakespeare|Hamlet
Neither a borrower nor a lender be; for loan oft loses both itself and friend.|William Shakespeare|Hamlet
This above all: to thine own self be true.|William Shakespeare|Hamlet
Though this be madness, yet there is method in't.|William Shakespeare|Hamlet
There is nothing either good or bad, but thinking makes it so.|William Shakespeare|Hamlet
The lady doth protest too much, methinks.|William Shakespeare|Hamlet
Give every man thy ear, but few thy voice.|William Shakespeare|Hamlet
When sorrows come, they come not single spies, but in battalions.|William Shakespeare|Hamlet
What a piece of work is a man! How noble in reason, how infinite in faculty!|William Shakespeare|Hamlet
All the world's a stage, and all the men and women merely players.|William Shakespeare|As You Like It
The fool doth think he is wise, but the wise man knows himself to be a fool.|William Shakespeare|As You Like It
Some are born great, some achieve greatness, and some have greatness thrust upon 'em.|William Shakespeare|Twelfth Night
Better a witty fool than a foolish wit.|William Shakespeare|Twelfth Night
The course of true love never did run smooth.|William Shakespeare|A Midsummer Night's Dream
Love looks not with the eyes, but with the mind.|William Shakespeare|A Midsummer Night's Dream
Though she be but little, she is fierce.|William Shakespeare|A Midsummer Night's Dream
Cowards die many times before their deaths; the valiant never taste of death but once.|William Shakespeare|Julius Caesar
The fault, dear Brutus, is not in our stars, but in ourselves, that we are underlings.|William Shakespeare|Julius Caesar
The evil that men do lives after them; the good is oft interred with their bones.|William Shakespeare|Julius Caesar
Friends, Romans, countrymen, lend me your ears; I come to bury Caesar, not to praise him.|William Shakespeare|Julius Caesar
Life's but a walking shadow, a poor player that struts and frets his hour upon the stage.|William Shakespeare|Macbeth
Double, double toil and trouble; fire burn and cauldron bubble.|William Shakespeare|Macbeth
Is this a dagger which I see before me, the handle toward my hand?|William Shakespeare|Macbeth
What's in a name? That which we call a rose by any other name would smell as sweet.|William Shakespeare|Romeo and Juliet
Parting is such sweet sorrow, that I shall say good night till it be morrow.|William Shakespeare|Romeo and Juliet
Wisely and slow; they stumble that run fast.|William Shakespeare|Romeo and Juliet
All that glisters is not gold; often have you heard that told.|William Shakespeare|The Merchant of Venice
How far that little candle throws his beams! So shines a good deed in a naughty world.|William Shakespeare|The Merchant of Venice
We are such stuff as dreams are made on, and our little life is rounded with a sleep.|William Shakespeare|The Tempest
Hell is empty, and all the devils are here.|William Shakespeare|The Tempest
Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.|William Shakespeare|Measure for Measure
Uneasy lies the head that wears a crown.|William Shakespeare|Henry IV, Part 2
How sharper than a serpent's tooth it is to have a thankless child!|William Shakespeare|King Lear
Love all, trust a few, do wrong to none.|William Shakespeare|All's Well That Ends Well
I had rather hear my dog bark at a crow than a man swear he loves me.|William Shakespeare|Much Ado About Nothing
Shall I compare thee to a summer's day? Thou art more lovely and more temperate.|William Shakespeare|Sonnet 18
Love is not love which alters when it alteration finds.|William Shakespeare|Sonnet 116
Better three hours too soon than a minute too late.|William Shakespeare|The Merry Wives of Windsor
The truth is rarely pure and never simple.|Oscar Wilde|The Importance of Being Earnest, 1895
To lose one parent, Mr. Worthing, may be regarded as a misfortune; to lose both looks like carelessness.|Oscar Wilde|The Importance of Being Earnest, 1895
I never travel without my diary. One should always have something sensational to read in the train.|Oscar Wilde|The Importance of Being Earnest, 1895
Memory, my dear Cecily, is the diary that we all carry about with us.|Oscar Wilde|The Importance of Being Earnest, 1895
I can resist everything except temptation.|Oscar Wilde|Lady Windermere's Fan, 1892
We are all in the gutter, but some of us are looking at the stars.|Oscar Wilde|Lady Windermere's Fan, 1892
Experience is the name every one gives to their mistakes.|Oscar Wilde|Lady Windermere's Fan, 1892
A man who knows the price of everything and the value of nothing.|Oscar Wilde|Lady Windermere's Fan, 1892 (what a cynic is)
There is only one thing in the world worse than being talked about, and that is not being talked about.|Oscar Wilde|The Picture of Dorian Gray, 1890
The only way to get rid of a temptation is to yield to it.|Oscar Wilde|The Picture of Dorian Gray, 1890
I can believe anything, provided that it is quite incredible.|Oscar Wilde|The Picture of Dorian Gray, 1891
There is no such thing as a moral or an immoral book. Books are well written, or badly written.|Oscar Wilde|The Picture of Dorian Gray, 1891
To love oneself is the beginning of a lifelong romance.|Oscar Wilde|An Ideal Husband, 1895
Fashion is what one wears oneself. What is unfashionable is what other people wear.|Oscar Wilde|An Ideal Husband, 1895
I always pass on good advice. It is the only thing to do with it. It is never of any use to oneself.|Oscar Wilde|An Ideal Husband, 1895
Moderation is a fatal thing, Lady Hunstanton. Nothing succeeds like excess.|Oscar Wilde|A Woman of No Importance, 1893
The only difference between the saint and the sinner is that every saint has a past, and every sinner has a future.|Oscar Wilde|A Woman of No Importance, 1893
To live is the rarest thing in the world. Most people exist, that is all.|Oscar Wilde|The Soul of Man under Socialism, 1891
Courage is resistance to fear, mastery of fear, not absence of fear.|Mark Twain|Pudd'nhead Wilson, 1894
When angry, count four; when very angry, swear.|Mark Twain|Pudd'nhead Wilson, 1894
Nothing so needs reforming as other people's habits.|Mark Twain|Pudd'nhead Wilson, 1894
Few things are harder to put up with than the annoyance of a good example.|Mark Twain|Pudd'nhead Wilson, 1894
The peach was once a bitter almond; cauliflower is nothing but cabbage with a college education.|Mark Twain|Pudd'nhead Wilson, 1894
Let us endeavor so to live that when we come to die even the undertaker will be sorry.|Mark Twain|Pudd'nhead Wilson, 1894
If you pick up a starving dog and make him prosperous, he will not bite you. This is the principal difference between a dog and a man.|Mark Twain|Pudd'nhead Wilson, 1894
Man is the only animal that blushes. Or needs to.|Mark Twain|Following the Equator, 1897
Every one is a moon, and has a dark side which he never shows to anybody.|Mark Twain|Following the Equator, 1897
Truth is stranger than fiction, but it is because fiction is obliged to stick to possibilities; truth isn't.|Mark Twain|Following the Equator, 1897
The man with a new idea is a crank until the idea succeeds.|Mark Twain|Following the Equator, 1897
Truth is the most valuable thing we have. Let us economize it.|Mark Twain|Following the Equator, 1897
Grief can take care of itself; but to get the full value of a joy you must have somebody to divide it with.|Mark Twain|Following the Equator, 1897
Work consists of whatever a body is obliged to do, and that play consists of whatever a body is not obliged to do.|Mark Twain|The Adventures of Tom Sawyer, 1876
A soft answer turneth away wrath: but grievous words stir up anger.|Proverbs 15:1|The King James Bible, 1611
Pride goeth before destruction, and an haughty spirit before a fall.|Proverbs 16:18|The King James Bible, 1611
To every thing there is a season, and a time to every purpose under the heaven.|Ecclesiastes 3:1|The King James Bible, 1611
Go to the ant, thou sluggard; consider her ways, and be wise.|Proverbs 6:6|The King James Bible, 1611
Iron sharpeneth iron; so a man sharpeneth the countenance of his friend.|Proverbs 27:17|The King James Bible, 1611
Early to bed and early to rise, makes a man healthy, wealthy and wise.|Benjamin Franklin|Poor Richard's Almanack
Three may keep a secret, if two of them are dead.|Benjamin Franklin|Poor Richard's Almanack, 1735
In this world nothing can be said to be certain, except death and taxes.|Benjamin Franklin|Letter to Jean-Baptiste Le Roy, 1789
Dost thou love life? Then do not squander time, for that's the stuff life is made of.|Benjamin Franklin|Poor Richard's Almanack, 1746
Experience keeps a dear school, yet fools will learn in no other.|Benjamin Franklin|Poor Richard's Almanack, 1743
When the well's dry, we know the worth of water.|Benjamin Franklin|Poor Richard's Almanack, 1746
Fish and visitors stink in three days.|Benjamin Franklin|Poor Richard's Almanack, 1736
A foolish consistency is the hobgoblin of little minds.|Ralph Waldo Emerson|Self-Reliance, 1841
Nothing great was ever achieved without enthusiasm.|Ralph Waldo Emerson|Circles, 1841
The only way to have a friend is to be one.|Ralph Waldo Emerson|Friendship, 1841
The reward of a thing well done, is to have done it.|Ralph Waldo Emerson|New England Reformers, 1844
What is a weed? A plant whose virtues have not yet been discovered.|Ralph Waldo Emerson|Fortune of the Republic, 1878
Nothing can bring you peace but yourself.|Ralph Waldo Emerson|Self-Reliance, 1841
The mass of men lead lives of quiet desperation.|Henry David Thoreau|Walden, 1854
Beware of all enterprises that require new clothes.|Henry David Thoreau|Walden, 1854
If a man does not keep pace with his companions, perhaps it is because he hears a different drummer.|Henry David Thoreau|Walden, 1854
I went to the woods because I wished to live deliberately.|Henry David Thoreau|Walden, 1854
Simplicity, simplicity, simplicity! I say, let your affairs be as two or three.|Henry David Thoreau|Walden, 1854
If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them.|Henry David Thoreau|Walden, 1854
Rather than love, than money, than fame, give me truth.|Henry David Thoreau|Walden, 1854
How many a man has dated a new era in his life from the reading of a book!|Henry David Thoreau|Walden, 1854
Begin at the beginning, and go on till you come to the end: then stop.|Lewis Carroll|Alice's Adventures in Wonderland, 1865
Why, sometimes I've believed as many as six impossible things before breakfast.|Lewis Carroll|Through the Looking-Glass, 1871
It's a poor sort of memory that only works backwards.|Lewis Carroll|Through the Looking-Glass, 1871
If everybody minded their own business, the world would go round a deal faster than it does.|Lewis Carroll|Alice's Adventures in Wonderland, 1865
The rule is, jam to-morrow and jam yesterday, but never jam to-day.|Lewis Carroll|Through the Looking-Glass, 1871
Take care of the sense, and the sounds will take care of themselves.|Lewis Carroll|Alice's Adventures in Wonderland, 1865
Now, here, you see, it takes all the running you can do, to keep in the same place.|Lewis Carroll|Through the Looking-Glass, 1871
It's no use going back to yesterday, because I was a different person then.|Lewis Carroll|Alice's Adventures in Wonderland, 1865
When you have eliminated the impossible, whatever remains, however improbable, must be the truth.|Sherlock Holmes|Arthur Conan Doyle, The Sign of the Four, 1890
You see, but you do not observe. The distinction is clear.|Sherlock Holmes|Arthur Conan Doyle, A Scandal in Bohemia, 1891
There is nothing more deceptive than an obvious fact.|Sherlock Holmes|Arthur Conan Doyle, The Boscombe Valley Mystery, 1891
The world is full of obvious things which nobody by any chance ever observes.|Sherlock Holmes|Arthur Conan Doyle, The Hound of the Baskervilles, 1902
My mind rebels at stagnation. Give me problems, give me work.|Sherlock Holmes|Arthur Conan Doyle, The Sign of the Four, 1890
Mediocrity knows nothing higher than itself, but talent instantly recognizes genius.|Arthur Conan Doyle|The Valley of Fear, 1915
Education never ends, Watson. It is a series of lessons with the greatest for the last.|Sherlock Holmes|Arthur Conan Doyle, The Red Circle, 1911
Mr. Holmes, they were the footprints of a gigantic hound!|Arthur Conan Doyle|The Hound of the Baskervilles, 1902
All that we see or seem is but a dream within a dream.|Edgar Allan Poe|A Dream Within a Dream, 1849
Once upon a midnight dreary, while I pondered, weak and weary.|Edgar Allan Poe|The Raven, 1845
They who dream by day are cognizant of many things which escape those who dream only by night.|Edgar Allan Poe|Eleonora, 1841
Deep into that darkness peering, long I stood there wondering, fearing.|Edgar Allan Poe|The Raven, 1845
Better sleep with a sober cannibal than a drunken Christian.|Herman Melville|Moby-Dick, 1851
It is not down in any map; true places never are.|Herman Melville|Moby-Dick, 1851
I am no bird; and no net ensnares me: I am a free human being with an independent will.|Charlotte Brontë|Jane Eyre, 1847
I would always rather be happy than dignified.|Charlotte Brontë|Jane Eyre, 1847
Life appears to me too short to be spent in nursing animosity, or registering wrongs.|Charlotte Brontë|Jane Eyre, 1847
Whatever our souls are made of, his and mine are the same.|Emily Brontë|Wuthering Heights, 1847
Beware; for I am fearless, and therefore powerful.|Mary Shelley|Frankenstein, 1818
Nothing is so painful to the human mind as a great and sudden change.|Mary Shelley|Frankenstein, 1818
Animals are such agreeable friends: they ask no questions, they pass no criticisms.|George Eliot|Mr. Gilfil's Love-Story, 1857
Blessed is the man who, having nothing to say, abstains from giving us wordy evidence of the fact.|George Eliot|Impressions of Theophrastus Such, 1879
I'm not afraid of storms, for I'm learning how to sail my ship.|Louisa May Alcott|Little Women, 1869
I'm so glad I live in a world where there are Octobers.|L. M. Montgomery|Anne of Green Gables, 1908
Isn't it nice to think that to-morrow is a new day with no mistakes in it yet?|L. M. Montgomery|Anne of Green Gables, 1908
True courage is in facing danger when you are afraid.|L. Frank Baum|The Wonderful Wizard of Oz, 1900
There is nothing, absolute nothing, half so much worth doing as simply messing about in boats.|Kenneth Grahame|The Wind in the Willows, 1908
To die will be an awfully big adventure.|J. M. Barrie|Peter Pan
To travel hopefully is a better thing than to arrive, and the true success is to labour.|Robert Louis Stevenson|Virginibus Puerisque, 1881
The world is so full of a number of things, I'm sure we should all be as happy as kings.|Robert Louis Stevenson|A Child's Garden of Verses, 1885
There is no duty we so much underrate as the duty of being happy.|Robert Louis Stevenson|An Apology for Idlers, 1877
There is no intelligence where there is no change and no need of change.|H. G. Wells|The Time Machine, 1895
If you can keep your head when all about you are losing theirs and blaming it on you.|Rudyard Kipling|If, 1910
Words are, of course, the most powerful drug used by mankind.|Rudyard Kipling|Speech in London, 1923
'Tis better to have loved and lost than never to have loved at all.|Alfred, Lord Tennyson|In Memoriam, 1850
To strive, to seek, to find, and not to yield.|Alfred, Lord Tennyson|Ulysses, 1842
In the Spring a young man's fancy lightly turns to thoughts of love.|Alfred, Lord Tennyson|Locksley Hall, 1842
Heard melodies are sweet, but those unheard are sweeter.|John Keats|Ode on a Grecian Urn, 1820
A thing of beauty is a joy for ever: its loveliness increases.|John Keats|Endymion, 1818
She walks in beauty, like the night of cloudless climes and starry skies.|Lord Byron|She Walks in Beauty, 1815
There is a pleasure in the pathless woods, there is a rapture on the lonely shore.|Lord Byron|Childe Harold's Pilgrimage, 1818
Water, water, every where, nor any drop to drink.|Samuel Taylor Coleridge|The Rime of the Ancient Mariner, 1798
I wandered lonely as a cloud that floats on high o'er vales and hills.|William Wordsworth|I Wandered Lonely as a Cloud, 1807
The road of excess leads to the palace of wisdom.|William Blake|The Marriage of Heaven and Hell, 1790
To see a World in a Grain of Sand and a Heaven in a Wild Flower.|William Blake|Auguries of Innocence
Hope is the thing with feathers that perches in the soul.|Emily Dickinson|Poems, 1891
Because I could not stop for Death, he kindly stopped for me.|Emily Dickinson|Poems, 1890
Two roads diverged in a wood, and I, I took the one less traveled by, and that has made all the difference.|Robert Frost|The Road Not Taken, 1916
I celebrate myself, and sing myself, and what I assume you shall assume.|Walt Whitman|Song of Myself
A little learning is a dangerous thing.|Alexander Pope|An Essay on Criticism, 1711
Fools rush in where angels fear to tread.|Alexander Pope|An Essay on Criticism, 1711
Hope springs eternal in the human breast: man never is, but always to be blest.|Alexander Pope|An Essay on Man, 1733
No man is an island, entire of itself; every man is a piece of the continent, a part of the main.|John Donne|Devotions Upon Emergent Occasions, 1624
Better to reign in Hell than serve in Heaven.|John Milton|Paradise Lost, 1667
The mind is its own place, and in itself can make a Heaven of Hell, a Hell of Heaven.|John Milton|Paradise Lost, 1667
When a man is tired of London, he is tired of life; for there is in London all that life can afford.|Samuel Johnson|Boswell's Life of Johnson, 1791
No man but a blockhead ever wrote, except for money.|Samuel Johnson|Boswell's Life of Johnson, 1791
Some books are to be tasted, others to be swallowed, and some few to be chewed and digested.|Francis Bacon|Of Studies, 1625
Reading maketh a full man; conference a ready man; and writing an exact man.|Francis Bacon|Of Studies, 1625
Vision is the art of seeing things invisible.|Jonathan Swift|Thoughts on Various Subjects
He was a bold man that first eat an oyster.|Jonathan Swift|Polite Conversation, 1738
If God did not exist, it would be necessary to invent him.|Voltaire|Epistle to the Author of The Three Impostors, 1768
The heart has its reasons, which reason does not know.|Blaise Pascal|Pensées, 1670
If I have seen further it is by standing on the shoulders of giants.|Isaac Newton|Letter to Robert Hooke, 1675
These are the times that try men's souls.|Thomas Paine|The American Crisis, 1776
We hold these truths to be self-evident, that all men are created equal.|Thomas Jefferson|The Declaration of Independence, 1776
Remember the ladies, and be more generous and favourable to them than your ancestors.|Abigail Adams|Letter to John Adams, 1776
With malice toward none, with charity for all, with firmness in the right.|Abraham Lincoln|Second Inaugural Address, 1865
A house divided against itself cannot stand.|Abraham Lincoln|House Divided speech, 1858
Government of the people, by the people, for the people, shall not perish from the earth.|Abraham Lincoln|The Gettysburg Address, 1863
If there is no struggle there is no progress.|Frederick Douglass|West India Emancipation speech, 1857
You have seen how a man was made a slave; you shall see how a slave was made a man.|Frederick Douglass|Narrative of the Life of Frederick Douglass, 1845
Speak softly and carry a big stick; you will go far.|Theodore Roosevelt|Speech at the Minnesota State Fair, 1901
It is not the critic who counts; not the man who points out how the strong man stumbles.|Theodore Roosevelt|Citizenship in a Republic, 1910
Such as are thy habitual thoughts, such also will be the character of thy mind; for the soul is dyed by the thoughts.|Marcus Aurelius|Meditations, translated by George Long
The best way of avenging thyself is not to become like the wrong doer.|Marcus Aurelius|Meditations, translated by George Long
The unexamined life is not worth living.|Socrates|Plato's Apology
What you do not want done to yourself, do not do to others.|Confucius|The Analects, translated by James Legge
Learning without thought is labour lost; thought without learning is perilous.|Confucius|The Analects, translated by James Legge
If you know the enemy and know yourself, you need not fear the result of a hundred battles.|Sun Tzu|The Art of War, translated by Lionel Giles
He who fights with monsters should be careful lest he thereby become a monster.|Friedrich Nietzsche|Beyond Good and Evil, translated by Helen Zimmern
Without music, life would be a mistake.|Friedrich Nietzsche|Twilight of the Idols, 1889
One must still have chaos in one, to give birth to a dancing star.|Friedrich Nietzsche|Thus Spake Zarathustra, translated by Thomas Common
Happy families are all alike; every unhappy family is unhappy in its own way.|Leo Tolstoy|Anna Karenina, translated by Constance Garnett
Taking a new step, uttering a new word, is what they fear most.|Fyodor Dostoevsky|Crime and Punishment, translated by Constance Garnett
All human wisdom is summed up in these two words, wait and hope.|Alexandre Dumas|The Count of Monte Cristo, 1846
Ignorance more frequently begets confidence than does knowledge.|Charles Darwin|The Descent of Man, 1871
A man who dares to waste one hour of time has not discovered the value of life.|Charles Darwin|Letter to his sister, 1836
He who can, does. He who cannot, teaches.|George Bernard Shaw|Man and Superman, 1903
There are two tragedies in life. One is not to get your heart's desire. The other is to get it.|George Bernard Shaw|Man and Superman, 1903
A lifetime of happiness! No man alive could bear it: it would be hell on earth.|George Bernard Shaw|Man and Superman, 1903
Love: a temporary insanity curable by marriage.|Ambrose Bierce|The Devil's Dictionary, 1911
Bore: a person who talks when you wish him to listen.|Ambrose Bierce|The Devil's Dictionary, 1911
Egotist: a person of low taste, more interested in himself than in me.|Ambrose Bierce|The Devil's Dictionary, 1911
Admiration: our polite recognition of another's resemblance to ourselves.|Ambrose Bierce|The Devil's Dictionary, 1911
Cabbage: a familiar kitchen-garden vegetable about as large and wise as a man's head.|Ambrose Bierce|The Devil's Dictionary, 1911
Patience: a minor form of despair, disguised as a virtue.|Ambrose Bierce|The Devil's Dictionary, 1911
Dentist: a prestidigitator who, putting metal into your mouth, pulls coins out of your pocket.|Ambrose Bierce|The Devil's Dictionary, 1911
I like work: it fascinates me. I can sit and look at it for hours.|Jerome K. Jerome|Three Men in a Boat, 1889
It is always the best policy to speak the truth, unless, of course, you are an exceptionally good liar.|Jerome K. Jerome|The Idler, 1892
It is impossible to enjoy idling thoroughly unless one has plenty of work to do.|Jerome K. Jerome|Idle Thoughts of an Idle Fellow, 1886
Love is like the measles; we all have to go through it.|Jerome K. Jerome|Idle Thoughts of an Idle Fellow, 1886
An inconvenience is only an adventure wrongly considered.|G. K. Chesterton|On Running After One's Hat, 1908
If a thing is worth doing, it is worth doing badly.|G. K. Chesterton|What's Wrong with the World, 1910
Angels can fly because they can take themselves lightly.|G. K. Chesterton|Orthodoxy, 1908
So we beat on, boats against the current, borne back ceaselessly into the past.|F. Scott Fitzgerald|The Great Gatsby, 1925
One cannot think well, love well, sleep well, if one has not dined well.|Virginia Woolf|A Room of One's Own, 1929
Let there be spaces in your togetherness, and let the winds of the heavens dance between you.|Kahlil Gibran|The Prophet, 1923
Listen to them, the children of the night. What music they make!|Bram Stoker|Dracula, 1897
There are two ways of spreading light: to be the candle or the mirror that reflects it.|Edith Wharton|Vesalius in Zante, 1902
I do not wish them to have power over men; but over themselves.|Mary Wollstonecraft|A Vindication of the Rights of Woman, 1792
Life is short, and Art long; the crisis fleeting; experience perilous, and decision difficult.|Hippocrates|Aphorisms, translated by Francis Adams
A sharp tongue is the only edged tool that grows keener with constant use.|Washington Irving|Rip Van Winkle, 1819
Not a creature was stirring, not even a mouse.|Clement Clarke Moore|A Visit from St. Nicholas, 1823
Give me your tired, your poor, your huddled masses yearning to breathe free.|Emma Lazarus|The New Colossus, 1883
Into each life some rain must fall, some days must be dark and dreary.|Henry Wadsworth Longfellow|The Rainy Day, 1842
Listen, my children, and you shall hear of the midnight ride of Paul Revere.|Henry Wadsworth Longfellow|Paul Revere's Ride, 1861
I am the master of my fate: I am the captain of my soul.|William Ernest Henley|Invictus, 1888
Music has charms to soothe a savage breast, to soften rocks, or bend a knotted oak.|William Congreve|The Mourning Bride, 1697
Heaven has no rage like love to hatred turned, nor hell a fury like a woman scorned.|William Congreve|The Mourning Bride, 1697
I think that I shall never see a poem lovely as a tree.|Joyce Kilmer|Trees, 1913
Laugh, and the world laughs with you; weep, and you weep alone.|Ella Wheeler Wilcox|Solitude, 1883
Power tends to corrupt and absolute power corrupts absolutely.|Lord Acton|Letter to Bishop Creighton, 1887
Those who cannot remember the past are condemned to repeat it.|George Santayana|The Life of Reason, 1905
The art of being wise is the art of knowing what to overlook.|William James|The Principles of Psychology, 1890
`;
