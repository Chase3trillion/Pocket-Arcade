#!/bin/bash
# Makes the six quiz pages (run from the repo root: bash tools/trivia/pages.sh). Change the wording here, not in the pages.
mk(){ # file id title desc fonts kicker head sub more scripts
cat > "$1.html" <<H
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$3 | ThinkLab Arcade</title>
<meta name="description" content="$4">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?$5&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="quiz.css">
</head>
<body class="tq-$2">
<main class="tqw">
  <div class="bar"><a class="btn" href="index.html#trivia">Back to games</a><h1>Trivia Quizzes + Games</h1><div class="stats"><button class="btn" id="tqsound">Sound: on</button></div></div>
  <nav class="tq-nav" id="tqnav" aria-label="Quiz subjects"></nav>
  <div id="tq"></div>
  <details class="gi-box tq-help" style="--ac:#ffcf4a">
    <summary>How to play</summary>
    <ul>
      <li>Pick any quiz. <b>Classic</b> lets you finish every question. <b>One Miss</b> ends the moment you get one wrong.</li>
      <li>Medals: <b>bronze</b> for 60%, <b>silver</b> for 80%, <b>gold</b> for a perfect score. A gold ring around the medal means you did it on One Miss.</li>
      <li>Type-them-all quizzes take your answer as soon as it's right. Spelling and punctuation do not have to be perfect: a small misspelling counts once you stop typing.</li>
      <li>In-order quizzes: click the first one, then the next, and so on. You have three lives.</li>
      <li><b>Daily Ten</b> is the same ten questions for everyone today. <b>The Gauntlet</b> mixes every quiz on the page until you miss three.</li>
      <li>Keys: number keys pick an answer, Enter goes on, Esc stops. Turn the timer off on the start card if you'd rather take your time.</li>
    </ul>
  </details>
  <p class="tq-cred" id="tqcred"></p>
</main>
<script>
window.TQ_PAGE = {id: '$2', title: '$3 | ThinkLab Arcade', kicker: '$6', head: '$7', sub: '$8', more: $9};
</script>
<script src="js/daily.js"></script>
<script src="js/typo.js"></script>
<script src="js/quiz.js?v=2"></script>
${10}
<script>TQ.go(); document.getElementById('tqcred').innerHTML = TQ_CREDS + ' <a href="quiz-credits.html">Picture credits</a>';</script>
<script src="js/related.js"></script>
</body>
</html>
H
}
s(){ for f in "$@"; do echo "<script src=\"js/$f.js\"></script>"; done; }
mk movie-quizzes movies "Movie Quizzes: Oscars, Quotes, Scenes and Posters" "Free movie quizzes: pick the Oscar winner from the real nominees for every decade, guess the movie from a scene, a poster or a quote, put Marvel and Pixar films in order, and more." "family=Bebas+Neue&family=Nunito+Sans:wght@500;700;800" "Now showing" "Movie Quizzes" "Every Oscar race since 1929, plus scenes, posters, quotes and plots." "[['movies','Movie Marathon','Name every Pixar, Marvel or Bond film against the clock'],['ballpark','Ballpark','Movie lengths and other numbers: closest wins'],['classictrivia','Classic Trivia','Spin the wheel, answer six subjects']]" "$(s trivia-oscars movies-data tq-posters tq-movies)"
mk history-quizzes history "History Quizzes: Presidents, Timelines and Famous Faces" "Free history quizzes: name the US presidents, put events in order, recognise famous photos and faces, and find out who said it." "family=Libre+Caslon+Display&family=Source+Sans+3:wght@500;600;700;800" "Open today" "History Quizzes" "Presidents, monarchs, wars, inventions and the most famous photos ever taken." "[['classictrivia','Classic Trivia','Has a whole history category'],['ballpark','Ballpark','When was it? Guess the year']]" "$(s tq-history)"
mk geography-quizzes geography "Geography Quizzes: Countries, States, Capitals and Maps" "Free geography quizzes: name every country, find the US states with no outlines, match capitals, landmarks, rivers and country shapes." "family=Lilita+One&family=Jost:wght@500;600;700;800" "Bon voyage" "Geography Quizzes" "Countries, capitals, maps with no borders and a lot of places you will mix up." "[['flags','Flags of the World Test','15 flags or all 195'],['stateflags','US State Flags Test','All 50 state flags'],['capitals','Capitals of the World Test','Guess or type the capital'],['findcountry','Find the Country Test','Click it on the world map'],['findstate','Find the U.S. States','With each state\\'s flag'],['geotrivia','World Geography Trivia','Fill a passport with stamps'],['detective','Country Detective','Logic puzzles on a case board'],['namecountry','Name A Country','Letter by letter, A to Z']]" "$(s flags-data capitals-data detective-data detective-states us-map world-map tq-geography)"
mk music-quizzes music "Music Quizzes: Name That Tune, Hits by Decade, Grammys" "Free music quizzes: name that tune, who sang it by decade, Grammy winners from the real nominees, lead singers, albums and more." "family=Righteous&family=DM+Sans:wght@500;700;800" "Drop the needle" "Music Quizzes" "Name that tune, hits from every decade, and every Grammy race since the 60s." "[['ebonykeys','Only Hit The Black Keys','Play famous tunes with fast fingers'],['classictrivia','Classic Trivia','Entertainment is one of the six subjects']]" "$(s trivia-champs tq-music)"
mk sports-quizzes sports "Sports Quizzes: Teams, Champions and Legends" "Free sports quizzes: name every NFL, NBA, MLB and NHL team, pick the champions by decade, World Cup winners, athletes by picture and more." "family=Graduate&family=Barlow:wght@500;600;700;800" "Game on" "Sports Quizzes" "All the teams, every champion since the 60s, and the faces on the posters." "[['classictrivia','Classic Trivia','Has a whole sports category'],['reaction','Reaction Time Test','Are you as quick as a sprinter?']]" "$(s trivia-champs tq-sports)"
mk science-quizzes science "Science Quizzes: Elements, Space, Animals and the Body" "Free science quizzes: name all 118 elements, put the planets in order, weird animals by picture, bones, phobias, and science fact or myth." "family=Space+Grotesk:wght@500;700" "Lab is open" "Science Quizzes" "Elements, planets, bones, strange animals and a few things you believed until today." "[['mathtest','The Mental Math Test','Sums against the clock'],['ballpark','Ballpark','Animal speeds, space sizes: guess the number'],['classictrivia','Classic Trivia','Science is one of the six subjects']]" "$(s tq-science)"
