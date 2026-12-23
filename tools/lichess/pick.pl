# Reads the Lichess puzzle CSV, writes candidates for tools/lichess/check.js: "FEN,moves,rating,id", best first within each 50-point band.
# Quality: liked (popularity 88+), played a lot, settled rating. Variety: themes are dealt out in turn, one-move mates are capped, one puzzle per game.
use strict; my (%B, $n);
my @T = qw(sacrifice deflection attraction discoveredAttack doubleCheck pin skewer fork clearance interference intermezzo xRayAttack quietMove zugzwang trappedPiece capturingDefender exposedKing kingsideAttack queensideAttack promotion advancedPawn enPassant castling underPromotion smotheredMate backRankMate defensiveMove equality mateIn2 mateIn3 mateIn4 mateIn5 hangingPiece mateIn1 rookEndgame pawnEndgame queenEndgame bishopEndgame knightEndgame endgame middlegame opening);
my %rank; @rank{@T} = 0..$#T;
sub need { my $b = shift; $b < 2000 ? 3000 : $b < 2500 ? 1500 : 800 }
while (<STDIN>){ my ($id, $fen, $mv, $r, $rd, $pop, $pl, $th, $url) = split /,/; next unless $r && $r =~ /^\d+$/; $n++;
  my $b = int($r / 50) * 50; next if $b < 400 || $b > 2850; next if $b < 450 && $r < 400;
  my $easy = $b < 600 || $b >= 2600; next if $pop < ($easy ? 80 : 88) || $rd > ($easy ? 110 : 90) || $pl < ($easy ? 80 : 300);
  my $s = $pop + 5 * log($pl) / log(10) - $rd / 6; my ($g) = $url =~ m{org/(\w{8})}; push @{$B{$b}}, [$s, "$fen,$mv,$r,$id", $th, $g]; }
my %game; for my $bd (sort { $a <=> $b } keys %B){ my $want = int(need($bd) * 1.7); my %q; my @l = sort { $b->[0] <=> $a->[0] } @{$B{$bd}};
  my $cap = $bd < 800 ? .35 : $bd < 1200 ? .2 : .08;
  for my $p (@l){ my ($t) = sort { $rank{$a} <=> $rank{$b} } grep { exists $rank{$_} } split / /, $p->[2]; $t = 'mateIn1' if $p->[2] =~ /mateIn1/; push @{$q{$t || 'other'}}, $p; }
  my (@o, $m1); while (@o < $want && grep { @$_ } values %q){ for my $t (sort keys %q){ my $p = shift @{$q{$t}} or next; next if $p->[3] && $game{$p->[3]}++; if ($t eq 'mateIn1'){ next if $m1 > $cap * $want; $m1++; } push @o, $p->[1]; } }
  # one-move mates fill more turns in the easy bands, where most puzzles are that kind
  print "$_\n" for @o[0 .. ($#o < $want ? $#o : $want - 1)]; print STDERR "$bd: had " . @l . ", kept " . @o . ", mate in 1: " . ($m1 || 0) . "\n"; }
print STDERR "read $n\n";
