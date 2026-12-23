# Unpacks lichess_db_puzzle.csv.zst (https://database.lichess.org, CC0) to standard output without a zstd program: a one-shot local server hands it to curl, which can unpack it.
# bash tools/lichess/stream.sh FILE.zst | perl tools/lichess/pick.pl > candidates.csv
perl -MIO::Socket::INET -e '$s=IO::Socket::INET->new(LocalAddr=>"127.0.0.1",LocalPort=>8799,Listen=>1,ReuseAddr=>1) or die; $c=$s->accept; while(<$c>){last if /^\s*$/} binmode $c; print $c "HTTP/1.0 200 OK\r\nContent-Encoding: zstd\r\n\r\n"; open F,"<:raw",$ARGV[0]; while(read F,$b,1<<20){print $c $b or last}' "$1" &
sleep 1; curl -s --compressed http://127.0.0.1:8799/ 2>/dev/null
