// group: 0 = card games, 1 = games that came only with the app, 2 = things to feed Boxer.
// ink: d = dark text on the card colour, l = light text. face: picture on Boxer's screen.
const GROUPS=['Games','App games','Feed Boxer'];
const CARDS=[
 {id:'soccer',code:0x1000,name:'Soccer',group:0,bg:'#4CC38A',ink:'d',face:'ball',does:'Boxer lines up behind a ball and pushes it at the goal.',need:'A small ball, and something for a goal',how:'Put the ball in front of him, facing the goal.'},
 {id:'bowling',code:0x1020,name:'Bot Bowling',group:0,bg:'#FF8A5C',ink:'d',face:'mad',does:'Boxer becomes the bowling ball and charges at the pins.',need:'Light pins or empty bottles',how:'Stand the pins up, then point him at them.'},
 {id:'dj',code:0x1040,name:'DJ Bot',group:0,bg:'#B79BFF',ink:'d',face:'note',does:'Boxer plays music and you do the mixing.',how:'Tilt him, turn him over, or move your hand in front of his face to change the sound.'},
 {id:'paddle',code:0x1050,name:'Paddle Bot',group:0,bg:'#FFC629',ink:'d',face:'wide',does:'Boxer is the ball. He rolls back and forth between two hands.',need:'Two hands, or a second player',how:'Hold a hand up on each side and send him back.'},
 {id:'kart',code:0x1060,name:'Go Kart',group:0,bg:'#6CC4FF',ink:'d',face:'flag',remote:1,does:'Boxer turns into a race car.',need:'His remote, and a track',how:'Put him on the track and drive with the remote.'},
 {id:'stunt',code:0x1080,name:'Stunt Show',group:0,bg:'#A9DB4B',ink:'d',face:'star',does:'Boxer flips, spins and pulls wheelies.',how:'Give him plenty of floor, away from stairs and table edges.'},
 {id:'sling',code:0x1010,name:'Sling Shot',group:0,bg:'#FF9CC2',ink:'d',face:'mad',does:'Pull Boxer back, let go, and he shoots forward.',need:'Plastic cups to knock over',how:'Stack the cups, pull him back, then let go.'},
 {id:'crossbow',code:0x1030,name:'Crossbow',group:1,bg:'#FFB13D',ink:'d',face:'target',does:'Aim Boxer and fire him at a target.',need:'A target drawn on paper',how:'Pull him back, line him up, and let go. Try to stop him on the bullseye.'},
 {id:'tank',code:0x1090,name:'Laser Tank',group:1,bg:'#C9D86A',ink:'d',face:'mad',remote:1,does:'Boxer becomes a tank that fires pretend lasers.',need:'His remote',how:'Drive and fire with the remote.'},
 {id:'fire',code:0x10A0,name:'Fire Truck',group:1,bg:'#7FD6E8',ink:'d',face:'flame',remote:1,does:'Boxer races off to an emergency.',need:'His remote',how:'Drive him with the remote.'},
 {id:'fortune',code:0x10B0,name:'Fortune Teller',group:1,bg:'#5A3FC0',ink:'l',face:'huh',does:'Boxer answers your questions.',how:'Ask him something out loud, then pick him up and give him a shake.'},
 {id:'luck',code:0x10C0,name:'Game of Luck',group:1,bg:'#FFD75A',ink:'d',face:'seven',does:'Boxer turns into a lucky-dip machine.',how:'Pick him up, give him a shake, and see what comes up on his face.'},
 {id:'dance',code:0x10E0,name:'Dance Party',group:1,bg:'#FF86B6',ink:'d',face:'note',does:'Boxer plays a tune and dances to it.',how:'Clear a space for him.'},
 {id:'sing',code:0x10F0,name:'Singing Lessons',group:1,bg:'#8FA8FF',ink:'d',face:'note',does:'Boxer warms up his voice and sings.',how:'Sit back and listen.'},
 {id:'trick',code:0x1100,name:'Trick Designer',group:1,bg:'#3CC7B4',ink:'d',face:'star',does:'Teach Boxer a trick and he plays it back.',how:'Move him by hand to show him the trick, then let go and watch.'},
 {id:'snake',code:0x1190,name:'Robo Snake',group:1,bg:'#A9DB4B',ink:'d',face:'snake',remote:1,does:'The classic snake game, played on Boxer’s face.',need:'His remote',how:'Steer the snake with the remote.'},
 {id:'tennis',code:0x11A0,name:'Robo Tennis',group:1,bg:'#FFA48F',ink:'d',face:'pong',does:'Bat and ball, played on Boxer’s face.',how:'Move your hand in front of him to move the bat.'},
 {id:'bricks',code:0x11B0,name:'Bricks',group:1,bg:'#B9A6FF',ink:'d',face:'bricks',does:'Break all the bricks on Boxer’s face.',how:'Move your hand in front of him to move the bat.'},
 {id:'chips',code:0x1110,name:'Micro Chips',group:2,bg:'#6CC4FF',ink:'d',face:'happy',does:'A robot’s favourite snack.'},
 {id:'helium',code:0x1120,name:'Helium',group:2,bg:'#9ADCF5',ink:'d',face:'wide',does:'A gulp of balloon gas for Boxer.'},
 {id:'pepper',code:0x1130,name:'Spicy Pepper',group:2,bg:'#FFB98A',ink:'d',face:'flame',does:'Too hot to handle.'},
 {id:'soda',code:0x1140,name:'Super Soda',group:2,bg:'#FF7D6B',ink:'d',face:'bolt',does:'A big fizzy burst of energy.'},
 {id:'burrito',code:0x1150,name:'Bean Burrito',group:2,bg:'#F2A65A',ink:'d',face:'dizzy',does:'You know what beans do.'},
 {id:'icecream',code:0x1160,name:'Ice Cream',group:2,bg:'#7C5CE0',ink:'l',face:'snow',does:'Watch out for brain freeze.'},
 {id:'oil',code:0x1170,name:'Motor Oil',group:2,bg:'#FFE08A',ink:'d',face:'happy',does:'A smooth drink for squeaky wheels.'},
 {id:'poison',code:0x1180,name:'Poison',group:2,bg:'#34406F',ink:'l',face:'dead',does:'Pretend poison. Poor Boxer.'}
];
// 16 x 8 pictures for Boxer's screen.
const F=s=>s.trim().split('\n').map(r=>r.trim());
const mirror=rows=>rows.map(r=>r+[...r].reverse().join(''));
const centre=rows=>rows.map(r=>r.padStart(Math.floor((16-r.length)/2)+r.length,'.').padEnd(16,'.'));
const FACES={
 open:mirror(F(`........\n..###...\n..###...\n..###...\n..###...\n..###...\n........\n........`)),
 blink:mirror(F(`........\n........\n........\n..###...\n........\n........\n........\n........`)),
 happy:mirror(F(`........\n...#....\n..###...\n.##.##..\n.#...#..\n........\n......##\n.......#`)),
 wide:mirror(F(`..####..\n.######.\n.##..##.\n.##..##.\n.######.\n..####..\n........\n.......#`)),
 mad:mirror(F(`.#......\n.###....\n.#####..\n.#####..\n..###...\n........\n......##\n........`)),
 dead:mirror(F(`........\n.#...#..\n..#.#...\n...#....\n..#.#...\n.#...#..\n........\n......##`)),
 dizzy:mirror(F(`........\n..####..\n.#....#.\n.#.##.#.\n.#..#.#.\n.#.#..#.\n..####..\n........`)),
 ball:centre(F(`.####.\n######\n##..##\n#.##.#\n##..##\n######\n.####.\n......`)),
 note:centre(F(`..######\n..######\n..#....#\n..#....#\n..#....#\n###..###\n###..###\n........`)),
 flag:centre(F(`#..##..##.\n#..##..##.\n###..##..#\n###..##..#\n#..##..##.\n#.........\n#.........\n#.........`)),
 star:centre(F(`...##...\n...##...\n########\n.######.\n..####..\n.######.\n.##..##.\n........`)),
 target:centre(F(`.######.\n#......#\n#.####.#\n#.#..#.#\n#.#..#.#\n#.####.#\n#......#\n.######.`)),
 flame:centre(F(`...#...\n...##..\n..###..\n.####.#\n###.###\n##..###\n##...##\n.#####.`)),
 huh:centre(F(`.####.\n##..##\n....##\n...##.\n..##..\n......\n..##..\n......`)),
 seven:centre(F(`####.####.####\n...#....#....#\n..#....#....#.\n..#....#....#.\n.#....#....#..\n.#....#....#..\n..............\n##############`)),
 snake:F(`................\n.........#####..\n.........#...#..\n....######......\n....#.........#.\n....#...........\n.####...........\n................`),
 pong:F(`.#..............\n.#..............\n.#......#.......\n..............#.\n..............#.\n..............#.\n................\n................`),
 bricks:F(`###.###.###.###.\n................\n.###.....###.###\n................\n.......#........\n................\n................\n.....#####......`),
 bolt:centre(F(`...###\n..###.\n.###..\n######\n..###.\n.###..\n.##...\n.#....`)),
 snow:centre(F(`...#...\n.#.#.#.\n..###..\n#######\n..###..\n.#.#.#.\n...#...\n.......`))
};
