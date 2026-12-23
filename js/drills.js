"use strict";
/* ---------- Drills: short exercises for one skill at a time, from easy to hard ---------- */
const SKILLS=[['place','Hand position'],['fingers','Finger strength'],['scales','Scales'],['chords','Chords'],['arps','Broken chords'],['rhythm','Rhythm'],['two','Both hands'],['jumps','Moving around'],['pads','Drum pads']];
const LVL=['','First steps','Easy','Growing','Harder','Advanced'];
/* notes are written as names: C4 is middle C, + joins a chord, - is a rest. Fingers go the same way. Lengths are in sixteenth notes: 4 is a beat */
const NAME={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midiOf=t=>{const m=/^([A-G])([#b]?)(\d)$/.exec(t);return NAME[m[1]]+(m[2]==='#'?1:m[2]?-1:0)+12*(+m[3]+1)};
function ln(hand,notes,fs,d=4,s=0){
 const N=notes.trim().split(/\s+/),F=fs.trim().split(/\s+/),L=String(d).trim().split(/\s+/).map(Number),o=[];let j=0;
 N.forEach((t,i)=>{const v=L[i%L.length];if(t!=='-'){const f=F[j++].split('+');t.split('+').forEach((x,q)=>o.push({s,n:midiOf(x),d:v-(v>2?.5:.25),inst:'piano',hand,f:+f[q]}))}s+=v});if(j!==F.length)throw Error('fingers: '+notes);return o}
const R=(...a)=>ln('r',...a),L_=(...a)=>ln('l',...a);
const drums=(a,n=2)=>tile(a.map(([s,p])=>D(s,p)),16,16*n);
const DRILLS=[];
/* id, skill, level, name, beats a minute, what to watch, notes, three beats to a bar. The id is saved with your progress, so it never changes */
const add_=(id,k,l,t,bpm,tip,ev,three)=>{const e=Math.max(...ev.map(x=>x.s+x.d));DRILLS.push({id,k,l,t,bpm,tip,ev,len:(three?[24,48,96]:[32,64,128]).find(n=>n>=e)})};

add_('home-r','place',1,'Right hand at home',72,'Thumb on middle C, one finger on each white key. Keep the fingers curved, as if holding a ball.',R('C4 D4 E4 F4 G4 F4 E4 D4 C4','1 2 3 4 5 4 3 2 1','4 4 4 4 4 4 4 4 16'));
add_('home-l','place',1,'Left hand at home',72,'Little finger on the C below middle C, thumb on G. The numbers mirror your right hand: the thumb is always 1.',L_('C3 D3 E3 F3 G3 F3 E3 D3 C3','5 4 3 2 1 2 3 4 5','4 4 4 4 4 4 4 4 16'));
add_('step-r','place',1,'Neighbours, right hand',76,'Only the finger that plays moves. The others rest on their keys.',R('C4 D4 C4 D4 E4 F4 E4 F4 G4 F4 G4 F4 E4 D4 C4','1 2 1 2 3 4 3 4 5 4 5 4 3 2 1','4 4 4 4 4 4 4 4 4 4 4 4 4 4 8'));
add_('step-l','place',1,'Neighbours, left hand',76,'Let the wrist stay loose and level.',L_('G3 F3 G3 F3 E3 D3 E3 D3 C3 D3 C3 D3 E3 F3 G3','1 2 1 2 3 4 3 4 5 4 5 4 3 2 1','4 4 4 4 4 4 4 4 4 4 4 4 4 4 8'));
add_('skip-r','place',2,'Skips, right hand',80,'Every other finger. Feel the distance instead of looking down.',R('C4 E4 D4 F4 E4 G4 F4 D4 C4','1 3 2 4 3 5 4 2 1','4 4 4 4 4 4 4 4 16'));
add_('skip-l','place',2,'Skips, left hand',80,'Every other finger, starting from the little one.',L_('C3 E3 D3 F3 E3 G3 F3 D3 C3','5 3 4 2 3 1 2 4 5','4 4 4 4 4 4 4 4 16'));
add_('g-place','place',2,'A new home on G',80,'The same shape, five keys higher: thumb on G.',R('G4 A4 B4 C5 D5 B4 C5 A4 G4','1 2 3 4 5 3 4 2 1','4 4 4 4 4 4 4 4 16'));
add_('d-place','place',2,'One black key',80,'Thumb on D. The third finger lands on F sharp, a black key, so let the hand sit a little further in.',R('D4 E4 F#4 G4 A4 G4 F#4 E4 D4','1 2 3 4 5 4 3 2 1','4 4 4 4 4 4 4 4 16'));
add_('minor-place','place',3,'The minor shape',84,'The third finger moves down to E flat, and the mood changes.',R('C4 D4 Eb4 F4 G4 Eb4 F4 D4 C4','1 2 3 4 5 3 4 2 1','4 4 4 4 4 4 4 4 16').concat(L_('C3 D3 Eb3 F3 G3 Eb3 F3 D3 C3','5 4 3 2 1 3 2 4 5','4 4 4 4 4 4 4 4 16',64)));

add_('twice-r','fingers',1,'Every finger twice, right',80,'Both notes equally loud, even with the weaker fourth and fifth fingers.',R('C4 C4 D4 D4 E4 E4 F4 F4 G4 G4 F4 F4 E4 D4 C4','1 1 2 2 3 3 4 4 5 5 4 4 3 2 1','4 4 4 4 4 4 4 4 4 4 4 4 4 4 8'));
add_('twice-l','fingers',1,'Every finger twice, left',80,'Your left hand may feel clumsy at first. That is normal.',L_('C3 C3 D3 D3 E3 E3 F3 F3 G3 G3 F3 F3 E3 D3 C3','5 5 4 4 3 3 2 2 1 1 2 2 3 4 5','4 4 4 4 4 4 4 4 4 4 4 4 4 4 8'));
add_('weak-r','fingers',2,'Fourth and fifth, right',84,'The two weakest fingers. Play softly and evenly, and stop if the hand gets tired.',R('E4 F4 E4 F4 G4 F4 G4 F4 E4 F4 G4 F4 E4','3 4 3 4 5 4 5 4 3 4 5 4 3','4 4 4 4 4 4 4 4 4 4 4 4 16'));
add_('weak-l','fingers',2,'Fourth and fifth, left',84,'Keep the little finger curved, so it stands on its tip.',L_('E3 D3 E3 D3 C3 D3 C3 D3 E3 D3 C3 D3 E3','3 4 3 4 5 4 5 4 3 4 5 4 3','4 4 4 4 4 4 4 4 4 4 4 4 16'));
add_('mix-r','fingers',3,'Mixed fingers',88,'No finger plays twice in a row, and the hand stays where it is.',R('C4 F4 D4 G4 E4 C4 F4 D4 G4 E4 F4 D4 E4 C4 D4 C4','1 4 2 5 3 1 4 2 5 3 4 2 3 1 2 1','2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2'));
const hanon=(hand,base,k,o=0)=>{const w=[0,2,3,4,5,4,3,2],f=hand==='r'?'1 2 3 4 5 4 3 2':'5 4 3 2 1 2 3 4',N='CDEFGAB';return Array.from({length:k},(_,b)=>ln(hand,w.map(x=>N[(b+x)%7]+(base+Math.floor((b+x)/7))).join(' '),f,2,b*16+o)).flat()};
add_('hanon1-r','fingers',3,'Hanon no. 1, right hand',66,'A classic from 1873. The pattern climbs one key each time.',hanon('r',4,4));
add_('hanon1-l','fingers',3,'Hanon no. 1, left hand',66,'The same pattern for the left hand.',hanon('l',2,4));
add_('thirds','fingers',4,'Pairs of fingers',72,'Two keys at exactly the same moment: 1 and 3, 2 and 4, 3 and 5.',R('C4+E4 D4+F4 E4+G4 D4+F4 C4+E4 E4+G4 D4+F4 C4+E4','1+3 2+4 3+5 2+4 1+3 3+5 2+4 1+3','4 4 4 4 4 4 4 4'));
add_('hanon1-b','fingers',4,'Hanon no. 1, both hands',66,'An octave apart, moving the same way. Listen for one sound, not two.',[...hanon('r',4,4),...hanon('l',3,4)]);
add_('trill','fingers',5,'Slow trill',60,'Two fingers in turn, four notes to a beat. Light and close to the keys.',R('D4 E4 D4 E4 D4 E4 D4 E4 E4 F4 E4 F4 E4 F4 E4 F4 D4 E4 D4 E4 D4 E4 D4 E4 D4','2 3 2 3 2 3 2 3 3 4 3 4 3 4 3 4 2 3 2 3 2 3 2 3 2','1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 8'));

const SC_R='1 2 3 1 2 3 4 5 4 3 2 1 3 2 1',SC_L='5 4 3 2 1 3 2 1 2 3 1 2 3 4 5',back=s=>{const a=s.split(' ');return[...a,...a.slice(0,-1).reverse()].join(' ')},EIGHT='4 4 4 4 4 4 4 4 4 4 4 4 4 4 8';
add_('under-r','scales',2,'Thumb under, right',72,'The secret of every scale: while the third finger plays E, the thumb slides under it to F.',R('C4 D4 E4 F4 G4 F4 E4 D4 C4','1 2 3 1 2 1 3 2 1','4 4 4 4 4 4 4 4 16'));
add_('under-l','scales',2,'Over the thumb, left',72,'After the thumb plays G, the third finger crosses over it to A.',L_('E3 F3 G3 A3 B3 A3 G3 F3 E3','3 2 1 3 2 3 1 2 3','4 4 4 4 4 4 4 4 16'));
add_('c-r','scales',2,'C major, right hand',76,'Thumb under after 3 on the way up, 3 over the thumb on the way down.',R(back('C4 D4 E4 F4 G4 A4 B4 C5'),SC_R,EIGHT));
add_('c-l','scales',2,'C major, left hand',76,'Five fingers first, then 3 crosses over the thumb.',L_(back('C3 D3 E3 F3 G3 A3 B3 C4'),SC_L,EIGHT));
add_('g-r','scales',3,'G major, right hand',80,'One sharp: F sharp, played by the fourth finger.',R(back('G4 A4 B4 C5 D5 E5 F#5 G5'),SC_R,EIGHT));
add_('g-l','scales',3,'G major, left hand',80,'F sharp falls under the second finger.',L_(back('G2 A2 B2 C3 D3 E3 F#3 G3'),SC_L,EIGHT));
add_('f-r','scales',3,'F major, right hand',80,'The exception: play four fingers, 1 2 3 4, before the thumb goes under, so the thumb misses the black key.',R(back('F4 G4 A4 Bb4 C5 D5 E5 F5'),back('1 2 3 4 1 2 3 4'),EIGHT));
add_('f-l','scales',3,'F major, left hand',80,'The usual left-hand fingers, with B flat under the second.',L_(back('F2 G2 A2 Bb2 C3 D3 E3 F3'),SC_L,EIGHT));
add_('d-r','scales',3,'D major, right hand',80,'Two sharps: F sharp and C sharp.',R(back('D4 E4 F#4 G4 A4 B4 C#5 D5'),SC_R,EIGHT));
add_('am-r','scales',3,'A minor, right hand',80,'All white keys, starting from A, with the same fingers as C major.',R(back('A3 B3 C4 D4 E4 F4 G4 A4'),SC_R,EIGHT));
add_('am-l','scales',3,'A minor, left hand',80,'All white keys, with the same fingers as C major.',L_(back('A2 B2 C3 D3 E3 F3 G3 A3'),SC_L,EIGHT));
add_('c-mirror','scales',3,'C major, hands apart',76,'Both thumbs start on a C and the hands move away from each other, so both use the same fingers at the same time.',[...R(back('C4 D4 E4 F4 G4 A4 B4 C5'),SC_R,EIGHT),...L_(back('C3 B2 A2 G2 F2 E2 D2 C2'),SC_R,EIGHT)]);
add_('c-both','scales',4,'C major, hands together',72,'The thumbs go under at different moments. Learn each hand by itself first.',[...R(back('C4 D4 E4 F4 G4 A4 B4 C5'),SC_R,EIGHT),...L_(back('C3 D3 E3 F3 G3 A3 B3 C4'),SC_L,EIGHT)]);
add_('g-both','scales',4,'G major, hands together',72,'The same fingers as C major, with F sharp in both hands.',[...R(back('G4 A4 B4 C5 D5 E5 F#5 G5'),SC_R,EIGHT),...L_(back('G2 A2 B2 C3 D3 E3 F#3 G3'),SC_L,EIGHT)]);
add_('am-harm','scales',4,'A harmonic minor',80,'G sharp makes the wide, wistful step from F.',R(back('A3 B3 C4 D4 E4 F4 G#4 A4'),SC_R,EIGHT));
add_('bb-r','scales',4,'B flat major, right hand',76,'It starts on a black key, with the second finger. The thumb always lands on white: C, then F.',R(back('Bb3 C4 D4 Eb4 F4 G4 A4 Bb4'),back('2 1 2 3 1 2 3 4'),EIGHT));
add_('bb-l','scales',4,'B flat major, left hand',76,'Start with the third finger. The thumb plays D and A.',L_(back('Bb2 C3 D3 Eb3 F3 G3 A3 Bb3'),back('3 2 1 4 3 2 1 3'),EIGHT));
add_('c2-r','scales',5,'C major, two octaves, right',72,'Two notes to a beat. Groups of three and four fingers in turn.',R(back('C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6'),back('1 2 3 1 2 3 4 1 2 3 1 2 3 4 5'),'2 '.repeat(28)+'8'));
add_('c2-l','scales',5,'C major, two octaves, left',72,'After the thumb, 3 crosses over, then 4, then 3.',L_(back('C2 D2 E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4'),back('5 4 3 2 1 3 2 1 4 3 2 1 3 2 1'),'2 '.repeat(28)+'8'));
add_('chrom-r','scales',5,'Every key, right hand',72,'All twelve notes. The third finger takes every black key, and the second fills in on F and C.',R(back('C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5'),back('1 3 1 3 1 2 3 1 3 1 3 1 2'),'2 '.repeat(24)+'8'));
add_('chrom-l','scales',5,'Every key, left hand',72,'The third finger takes every black key, and the second plays E and B.',L_(back('C3 C#3 D3 D#3 E3 F3 F#3 G3 G#3 A3 A#3 B3 C4'),back('1 3 1 3 2 1 3 1 3 1 3 2 1'),'2 '.repeat(24)+'8'));

add_('two-keys','chords',1,'Two keys at once',72,'Drop the hand as one piece, so both keys sound together.',R('C4+E4 C4+G4 C4+E4 C4+G4','1+3 1+5 1+3 1+5',8));
add_('triad-r','chords',2,'First chord, right hand',72,'C major: thumb, middle and little finger. The other two hover.',R('C4 E4 G4 C4+E4+G4 C4 E4 G4 C4+E4+G4','1 3 5 1+3+5 1 3 5 1+3+5','4 4 4 4 4 4 4 4'));
add_('triad-l','chords',2,'First chord, left hand',72,'The same chord, little finger on C.',L_('C3 E3 G3 C3+E3+G3 C3 E3 G3 C3+E3+G3','5 3 1 5+3+1 5 3 1 5+3+1','4 4 4 4 4 4 4 4'));
add_('three-r','chords',2,'Three chords, right hand',72,'C, F and G, enough for hundreds of songs. Each chord shares a key with C, so the hand hardly moves.',R('C4+E4+G4 C4+F4+A4 C4+E4+G4 B3+D4+G4 C4+E4+G4','1+3+5 1+3+5 1+3+5 1+2+5 1+3+5','8 8 8 8 16'));
add_('three-l','chords',2,'Three chords, left hand',72,'C, F and G. Find the key that stays, and keep that finger down.',L_('C3+E3+G3 C3+F3+A3 C3+E3+G3 B2+D3+G3 C3+E3+G3','5+3+1 5+2+1 5+3+1 5+3+1 5+3+1','8 8 8 8 16'));
add_('invert-r','chords',3,'One chord, three shapes, right',72,'The lowest key jumps to the top each time. The middle shape uses the second finger.',R('C4+E4+G4 E4+G4+C5 G4+C5+E5 E4+G4+C5 C4+E4+G4','1+3+5 1+2+5 1+3+5 1+2+5 1+3+5','8 8 8 8 16'));
add_('invert-l','chords',3,'One chord, three shapes, left',72,'In the left hand it is the top shape that uses the second finger.',L_('C3+E3+G3 E3+G3+C4 G3+C4+E4 E3+G3+C4 C3+E3+G3','5+3+1 5+3+1 5+2+1 5+3+1 5+3+1','8 8 8 8 16'));
add_('pop','chords',3,'The four-chord song',80,'C, G, A minor, F: the most used chords in pop, with the smallest moves between them.',R('C4+E4+G4 B3+D4+G4 C4+E4+A4 C4+F4+A4','1+3+5 1+2+5 1+2+5 1+3+5',16));
add_('minor-ch','chords',3,'Minor chords',76,'A minor, D minor and E major. G sharp pulls you back home.',R('A3+C4+E4 A3+D4+F4 G#3+B3+E4 A3+C4+E4','1+3+5 1+3+5 1+2+5 1+3+5',8));
add_('seventh','chords',4,'Four-note chords',69,'The jazz classic: D minor 7, G7, C major 7. All four fingers land together.',R('D4+F4+A4+C5 D4+F4+G4+B4 C4+E4+G4+B4','1+2+3+5 1+2+3+5 1+2+3+5','16 16 32'));
add_('pump','chords',4,'Pulsing chords',88,'One chord on every beat. Keep the wrist loose and the fingers close to the keys.',R(['C4+E4+G4','B3+D4+G4','C4+E4+A4','C4+F4+A4'].map(x=>(x+' ').repeat(4)).join(''),['1+3+5','1+2+5','1+2+5','1+3+5'].map(x=>(x+' ').repeat(4)).join('')));

add_('broken-r','arps',2,'Broken C chord, right',80,'The notes of a chord, one at a time. Fingers 2 and 4 rest.',R('C4 E4 G4 E4 C4 E4 G4 E4','1 3 5 3 1 3 5 3',4));
add_('broken-l','arps',2,'Broken C chord, left',80,'Little finger first.',L_('C3 E3 G3 E3 C3 E3 G3 E3','5 3 1 3 5 3 1 3',4));
add_('alberti','arps',3,'Mozart’s left hand',80,'Low, high, middle, high: the pattern under hundreds of classical tunes. Keep it soft.',L_('C3 G3 E3 G3 C3 G3 E3 G3 C3 A3 F3 A3 C3 A3 F3 A3 B2 G3 D3 G3 B2 G3 D3 G3 C3 G3 E3 G3 C3 G3 E3 G3','5 1 3 1 5 1 3 1 5 1 2 1 5 1 2 1 5 1 3 1 5 1 3 1 5 1 3 1 5 1 3 1',2));
add_('arp-c-r','arps',3,'C across an octave, right',76,'A wider stretch: 1 2 3 5. Turn the wrist a little towards the little finger.',R('C4 E4 G4 C5 G4 E4 C4','1 2 3 5 3 2 1','4 4 4 4 4 4 8'));
add_('arp-c-l','arps',3,'C across an octave, left',76,'Fingers 5 4 2 1. Let the arm carry the hand.',L_('C3 E3 G3 C4 G3 E3 C3','5 4 2 1 2 4 5','4 4 4 4 4 4 8'));
add_('arp-am','arps',4,'A minor, both hands in turn',80,'The left hand climbs and passes the line to the right.',[...L_('A2 C3 E3 A3','5 4 2 1',4),...R('A3 C4 E4 A4 E4 C4 A3','1 2 3 5 3 2 1','4 4 4 4 4 4 8',16)]);
add_('arp-g','arps',4,'G and D, right hand',80,'The F sharp in the D chord sits under the second finger.',R('G4 B4 D5 G5 D5 B4 G4 - D4 F#4 A4 D5 A4 F#4 D4','1 2 3 5 3 2 1 1 2 3 5 3 2 1','4 4 4 4 4 4 4 4 4 4 4 4 4 4 8'));
add_('wide-l','arps',4,'Wide left hand',84,'Root, fifth, octave, fifth, as in film music. Rock gently from side to side.',L_('C3 G3 C4 G3 A2 E3 A3 E3 F2 C3 F3 C3 G2 D3 G3 D3','5 2 1 2 5 2 1 2 5 2 1 2 5 2 1 2',4));
add_('arp-2r','arps',5,'C across two octaves, right',66,'The thumb travels under the third finger to the next C.',R('C4 E4 G4 C5 E5 G5 C6 G5 E5 C5 G4 E4 C4','1 2 3 1 2 3 5 3 2 1 3 2 1','2 2 2 2 2 2 2 2 2 2 2 2 8'));
add_('arp-2l','arps',5,'C across two octaves, left',66,'The fourth finger crosses over the thumb.',L_('C2 E2 G2 C3 E3 G3 C4 G3 E3 C3 G2 E2 C2','5 4 2 1 4 2 1 2 4 1 2 4 5','2 2 2 2 2 2 2 2 2 2 2 2 8'));

add_('halves','rhythm',1,'Long and short',76,'Two beats, two beats, then one, one, two. Count aloud: one, two, three, four.',R('C4 E4 D4 E4 C4','1 3 2 3 1','8 8 4 4 8'));
add_('eighths','rhythm',2,'Two to a beat',80,'Count one and two and. The quick notes fill the space evenly.',R('C4 D4 E4 E4 D4 E4 F4 D4 E4 E4 C4','1 2 3 3 2 3 4 2 3 3 1','4 4 2 2 4 4 4 2 2 2 2'));
add_('rests','rhythm',2,'Playing silence',80,'Lift the finger exactly when the rest begins. Keep counting through it.',R('C4 - E4 - G4 G4 - E4 C4','1 3 5 5 3 1','4 4 4 4 4 4 4 2 2'));
add_('waltz','rhythm',2,'Three beats',96,'Strong, light, light. Lean on the first beat of each bar.',R('C4 E4 G4 D4 F4 G4 E4 G4 E4 C4','1 3 5 2 4 5 3 5 3 1','4 4 4 4 4 4 4 4 4 12'),true);
add_('dotted','rhythm',3,'Long, then quick',80,'One and a half beats, then a half. Say: one, two, and.',R('E4 F4 G4 G4 F4 E4 D4 C4','3 4 5 5 4 3 2 1','6 2 4 4 6 2 4 4'));
add_('sync','rhythm',4,'Off the beat',84,'The long notes fall between the clicks. Tap your foot on the beat and play against it.',R('C4 E4 G4 E4 C4 D4 F4 G4 F4 E4','1 3 5 3 1 2 4 5 4 3','2 4 4 4 2 2 4 4 4 2'));
add_('gallop','rhythm',5,'Gallop',72,'One longer, two quick, on every beat.',R('C4 C4 D4 E4 E4 F4 G4 F4 E4 E4 D4 C4 C4 D4 E4 C4','1 1 2 3 3 4 5 4 3 3 2 1 1 2 3 1','2 1 1 2 1 1 4 4'));

add_('turns','two',1,'Taking turns',76,'The left hand asks, the right hand answers. Both rest on their keys the whole time.',[...L_('C3 D3 E3 G3','5 4 3 1',4),...R('C4 D4 E4 G4','1 2 3 5',4,16),...L_('G3 F3 E3 D3','1 2 3 4',4,32),...R('G4 E4 D4 C4','5 3 2 1',4,48)]);
add_('mirror','two',2,'Mirror',72,'Both thumbs, then both second fingers, and so on. The hands do the same thing in opposite directions, which is the easiest way to play together.',[...R('C4 D4 E4 F4 G4 F4 E4 D4 C4','1 2 3 4 5 4 3 2 1','4 4 4 4 4 4 4 4 16'),...L_('G3 F3 E3 D3 C3 D3 E3 F3 G3','1 2 3 4 5 4 3 2 1','4 4 4 4 4 4 4 4 16')]);
add_('hold','two',2,'One holds, one plays',76,'The left hand holds two keys for a whole bar while the right hand walks.',[...L_('C3+G3 C3+G3','5+1 5+1',16),...R('C4 D4 E4 F4 G4 E4 C4','1 2 3 4 5 3 1','4 4 4 4 4 4 8')]);
add_('parallel','two',3,'Side by side',69,'Both hands go the same way, so the fingers differ: 1 with 5, 2 with 4.',[...R('C4 D4 E4 F4 G4 F4 E4 D4 C4','1 2 3 4 5 4 3 2 1','4 4 4 4 4 4 4 4 16'),...L_('C3 D3 E3 F3 G3 F3 E3 D3 C3','5 4 3 2 1 2 3 4 5','4 4 4 4 4 4 4 4 16')]);
add_('chord-tune','two',3,'Chords and a tune',72,'Left-hand chords under a tune that starts like Ode to Joy. Let the tune be a little louder.',[...L_('C3+E3+G3 C3+E3+G3 B2+D3+G3 C3+E3+G3','5+3+1 5+3+1 5+3+1 5+3+1',16),...R('E4 E4 F4 G4 G4 F4 E4 D4 D4 D4 E4 F4 E4 D4 C4','3 3 4 5 5 4 3 2 2 2 3 4 3 2 1','4 4 4 4 4 4 4 4 4 4 4 4 4 4 8')]);
add_('two-one','two',4,'Two against one',72,'The right hand plays twice as often. The left hand is the clock.',[...L_('C3 E3 G3 E3 C3 E3 G3 C3','5 3 1 3 5 3 1 5',4),...R('C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4 G4 E4 C4','1 2 3 4 5 4 3 2 1 2 3 4 5 3 1','2 2 2 2 2 2 2 2 2 2 2 2 2 2 4')]);
add_('alb-tune','two',4,'Moving left, singing right',76,'Keep the left hand soft and even. The right hand sings.',[...L_('C3 G3 E3 G3 C3 G3 E3 G3 B2 G3 D3 G3 B2 G3 D3 G3 C3 A3 F3 A3 C3 A3 F3 A3 C3 G3 E3 G3 C3 G3 E3 G3','5 1 3 1 5 1 3 1 5 1 3 1 5 1 3 1 5 1 2 1 5 1 2 1 5 1 3 1 5 1 3 1',2),...R('E4 G4 F4 D4 C4 F4 E4 C4','3 5 4 2 1 4 3 1','8 8 8 8 8 8 8 8')]);
add_('c-both8','two',5,'C major in quick notes',72,'Hands together, two notes to a beat. Slow down until it is even, then speed up.',[...R(back('C4 D4 E4 F4 G4 A4 B4 C5'),SC_R,'2 2 2 2 2 2 2 2 2 2 2 2 2 2 4'),...L_(back('C3 D3 E3 F3 G3 A3 B3 C4'),SC_L,'2 2 2 2 2 2 2 2 2 2 2 2 2 2 4')]);

add_('octave-r','jumps',2,'Octaves, right hand',72,'Thumb and little finger, eight keys apart. Open the hand, then let it relax.',R('C4 C5 D4 D5 E4 E5 D4 D5','1 5 1 5 1 5 1 5',4));
add_('octave-l','jumps',3,'Octaves, left hand',76,'A strong bass line. Aim with the little finger.',L_('C3 C4 A2 A3 F2 F3 G2 G3','5 1 5 1 5 1 5 1',4));
add_('move','jumps',3,'Moving house',76,'Use the rest to move the whole hand from C to G. Look at the new thumb key first.',R('C4 E4 G4 - G4 B4 D5 - C4 E4 G4 - G4','1 3 5 1 3 5 1 3 5 1','4 4 4 4 4 4 4 4 4 4 4 4 16'));
add_('stride','jumps',4,'Bass, chord, bass, chord',69,'Ragtime in slow motion: the left hand leaps from a low note to a chord and back.',L_('C2 E3+G3+C4 G2 E3+G3+C4 C2 E3+G3+C4 G2 F3+G3+B3 C2 E3+G3+C4 G2 E3+G3+C4 G2 F3+G3+B3 C2 E3+G3+C4','5 5+3+1 5 5+3+1 5 5+3+1 5 4+3+1 5 5+3+1 5 5+3+1 5 4+3+1 5 5+3+1',4));
add_('leap','jumps',5,'Three octaves of C',72,'The same shape in three places. Move early, land softly.',R('C4+E4+G4 C5+E5+G5 C6+E6+G6 C5+E5+G5 C4+E4+G4 C6+E6+G6 C5+E5+G5 C4+E4+G4','1+3+5 1+3+5 1+3+5 1+3+5 1+3+5 1+3+5 1+3+5 1+3+5',4));

add_('kick','pads',1,'Kick on the beat',84,'One finger, straight down, on every click.',drums([[0,0],[4,0],[8,0],[12,0]]));
add_('kick-snare','pads',1,'Kick and snare',84,'Left index finger on the kick, right index finger on the snare, in turn.',drums([[0,0],[4,1],[8,0],[12,1]]));
add_('hats','pads',2,'Steady hats',84,'Two hats to a beat. Take turns with two fingers so neither gets tired.',drums([0,2,4,6,8,10,12,14].map(s=>[s,2])));
add_('rock','pads',3,'First rock beat',80,'Right hand keeps the hat going, left hand plays kick and snare.',drums([...[0,2,4,6,8,10,12,14].map(s=>[s,2]),[0,0],[4,1],[8,0],[12,1]]));
add_('claps','pads',3,'Off-beat claps',88,'Kick on the beat, clap between the beats.',drums([[0,0],[2,4],[4,0],[6,4],[8,0],[10,4],[12,0],[14,4]]));
add_('funk','pads',4,'A kick that moves',80,'The second kick comes early. Count: one, two, and, four.',drums([...[0,2,4,6,8,10,12,14].map(s=>[s,2]),[0,0],[4,1],[6,0],[10,0],[12,1]]));
add_('fill','pads',5,'Beat and fill',80,'One bar of beat, then a run down the drums that ends on the crash when it comes round.',[...[0,2,4,6,8,10,12,14].map(s=>D(s,2)),D(0,0),D(4,1),D(8,0),D(12,1),D(0,10),D(16,1),D(18,1),D(20,1),D(21,1),D(22,1),D(24,7),D(26,7),D(28,6),D(29,6),D(30,6)]);
DRILLS.forEach(grouped);

/* three steps for each drill: 1 played slowly, 2 in time, 3 at full speed */
const DONE=['Not started','Learned slowly','In time','At full speed'],drAt=d=>cfg.drill[d.id]||0;
const dr={d:null,st:'learn',i:0,y:0,got:new Set(),hits:new Map(),slips:0,here:0,known:false,fb:'',fl:0,k:'all',l:0,q:'',top:0};
const drUse=d=>d.ev.some(e=>e.drum)?'Pads':[...new Set(d.ev.map(e=>e.hand))].length>1?'Both hands':d.ev[0].hand==='l'?'Left hand':'Right hand';
/* the next thing worth doing: the easiest level first, and within it the skill you have done least */
function drNext(not){
 const sum=Object.fromEntries(SKILLS.map(([k])=>[k,DRILLS.filter(d=>d.k===k&&drAt(d)>1).length])),o=DRILLS.filter(d=>d!==not&&drAt(d)<2);if(!o.length)return DRILLS.filter(d=>d!==not).sort((a,b)=>drAt(a)-drAt(b))[0];
 const l=Math.min(...o.map(d=>d.l));return o.filter(d=>d.l===l).sort((a,b)=>sum[a.k]-sum[b.k])[0]}
const drNote=e=>e.drum||inPorts.length||e.n in kEl?e.n:onScreen(e.n),drId=e=>(e.drum?'d':'')+e.n;
const drHands=()=>{const d=dr.d;if(d.ev[0].drum||d.ev.every(e=>e.drum))return{};const h=handsOf(d,d.ev);if(dr.st!=='play')return bothOf(h,d.g[Math.min(dr.i,d.g.length-1)].s,dr.st==='learn');const p=(heard()-tr.t0)/SD;return bothOf(h,p<0?0:near(h,p%LEN),'near')};
const drOpenNotes=()=>mode==='drills'&&dr.d&&dr.st==='learn'?dr.d.g[dr.i].ev.filter(e=>!dr.got.has(drId(e))):[];
function drReady(){dr.d=null;drUi()}
function drOpen(id){
 const d=DRILLS.find(x=>x.id===id);if(!d)return;if(tr.on)go(false);demo=false;dr.d=d;setTempo(Math.round(d.bpm*(drAt(d)>1?1:.7)));setLen(d.len);
 /* put the notes on screen when only part of the keyboard fits */
 if(!full&&!d.ev[0].drum){const n=d.ev.map(e=>e.n),c_=[48,60,36].map(s=>[s,n.filter(x=>x>=s&&dia(x)<dia(s)+whites).length]).sort((a,b)=>b[1]-a[1])[0][0];if(c_!==start){start=c_;buildKeys(true)}}
 drStage('learn');drUi();drSay();ctl();hint()}
function drStage(st){dr.st=st;dr.i=0;dr.y=dr.d.g[0].s-8;dr.got.clear();dr.hits.clear();dr.slips=0;dr.here=0;if(st==='learn')dr.known=false}
function drSay(){
 if(!dr.d)return say('Short exercises for one skill at a time. Start with the one suggested, or choose your own.');
 say(dr.st==='learn'?`${drUse(dr.d)}. ${dr.d.tip}`:dr.st==='play'?`In time now, at ${bpm} beats a minute. Eight in ten counts.`:drDoneSay())}
const drDoneSay=()=>drAt(dr.d)>2?`${dr.d.t} is done, at full speed. Come back to it now and then to keep it.`:`You played it in time. Next, try it at full speed, ${dr.d.bpm} beats a minute.`;
function drMark(v){if(demo)return;if(v>drAt(dr.d)){cfg.drill[dr.d.id]=v;saveCfg()}}
function drHit(n,v,drum=false){
 if(!dr.d)return;const same=e=>!!e.drum===drum&&(e.n===n||drNote(e)===n),pick=a=>{const x=a.filter(e=>e.n===n);return x.length?x:a};
 if(dr.st==='learn'){const g=dr.d.g[dr.i],m=pick(g.ev.filter(same));
  if(!m.length){if(!!g.ev[0].drum!==drum)return;dr.slips++;dr.here++;const w=drOpenNotes(),e=w[0]||g.ev[0],h=handsOf(dr.d,dr.d.ev),f=e.f&&` with finger ${w.length>1?w.map(x=>x.f).join(' and '):e.f}`;
   say(drum?`That was ${PADS[n].toLowerCase()}. The light is on ${w.map(x=>PADS[x.n].toLowerCase()).join(' and ')}.`:pc(n)===pc(e.n)?`The right note in the wrong place. Play it ${n<e.n?'higher':'lower'},${f}.`:`That was ${nm(n)}. Play ${w.map(x=>nm(x.n)).join(' and ')}${f}.`);return}
  m.forEach(e=>dr.got.add(drId(e)));if(g.ev.every(e=>dr.got.has(drId(e)))){dr.got.clear();dr.here=0;dr.i++;
   if(dr.i===dr.d.g.length){const s=dr.slips;dr.i=0;dr.y=dr.d.g[0].s-10;dr.slips=0;if(!demo){dr.known=true;drMark(1);say(s?`You reached the end, with ${plural(s,'slip')}. Go round again, or play it in time.`:'Not one slip. Now play it in time.')}ctl()}}
  return hint()}
 if(dr.st!=='play'||!tr.on)return;
 const pos=(heard()-tr.t0)/SD,k0=Math.floor(pos/LEN);let best=null;
 for(let k=Math.max(0,k0-1);k<=k0+1;k++)for(const g of dr.d.g){const a=g.s+k*LEN,off_=(pos-a)*SD;if(Math.abs(off_)>=.17)continue;for(const e of pick(g.ev.filter(same))){const id=a+':'+drId(e);if(!dr.hits.has(id)&&(!best||Math.abs(off_)<Math.abs(best.o)))best={id,o:off_}}}
 dr.fl=1;dr.fb=!best?'':Math.abs(best.o)<.06?'On time':best.o<0?'A touch early':'A touch late';if(best){dr.hits.set(best.id,best.o);steady(best.o)}}
function drPlay(fast){if(tr.on)go(false);if(fast)setTempo(dr.d.bpm);drStage('play');go(true,barOf(LEN));drSay();hint()}
function drFire(s,t,step){
 if(!dr.d||dr.st!=='play')return;if(s%4===0)click(t,s%barOf(LEN)===0);
 if(demo)dr.d.g.forEach(g=>{if(g.s===s)setTimeout(()=>{if(demo&&mode==='drills')g.ev.forEach(e=>e.drum?pad(e.n,.8,true):auto(drNote(e),e.d*SD*900))},Math.max(0,(t-now())*1000))});
 const g_=Math.max(2,Math.ceil((late()+.17)/SD));if(step<LEN||step%LEN!==g_)return;
 const k=Math.floor(step/LEN)-1,all=dr.d.ev.length,h=[...dr.hits].filter(([id])=>Math.floor(parseInt(id)/LEN)===k),lean=h.reduce((a,[,o])=>a+o,0)/(h.length||1);
 if(h.length>=all*.8){if(demo)return;go(false);drMark(bpm>=dr.d.bpm?3:2);dr.st='done';drSay();ctl();hint()}
 else say(h.length?`${h.length} of ${all} in time${Math.abs(lean)>.05?`, mostly a little ${lean<0?'early':'late'}`:''}. Keep going, or choose Slower.`:'Listen to one round, then join in as each light reaches the line.')}
function drCtl(b,sel){
 const d=dr.d;if(!d)return'';const tempo=b('slow','Slower')+`<span id="bpm">${bpm} BPM</span>`+b('fast','Faster'),n=drNext(d);
 return(demo?'':dr.st==='learn'?b('dplay','Play it in time',dr.known?'main':'')+tempo:dr.st==='play'?b('dlearn','Practise it slowly')+tempo:
  (bpm<d.bpm?b('dfast','Try full speed','main'):b('dnext',`Next: ${n.t}`,'main'))+b('dplay','Play it again')+(bpm<d.bpm?b('dnext',`Next: ${n.t}`):''))+b('dall','All drills')}
const DF={dplay:()=>drPlay(),dfast:()=>drPlay(true),dlearn:()=>{go(false);drStage('learn');drSay()},dnext:()=>drOpen(drNext(dr.d).id),dall:()=>{if(tr.on)go(false);demo=false;drReady();drSay()}};
function drDemo(){if(dr.d&&dr.st==='learn'&&dr.d.g[dr.i])dr.d.g[dr.i].ev.forEach(e=>e.drum?pad(e.n,.8,true):auto(drNote(e)))}
/* the list */
const drFound=()=>DRILLS.filter(d=>(dr.k==='all'||d.k===dr.k)&&(!dr.l||d.l===dr.l));
const dots=n=>`<i class="dots" aria-hidden="true">${[1,2,3].map(i=>`<b${n>=i?' class="on"':''}></b>`).join('')}</i>`;
const drCard=(d,x='')=>`<button class="dc ${x}" data-d="${d.id}"><strong>${d.t}</strong><small>${LVL[d.l]} · ${drUse(d)}</small>${dots(drAt(d))}<span class="sr">${DONE[drAt(d)]}</span></button>`;
function drUi(){
 const el=$('#drl'),on=mode==='drills'&&!dr.d;$('h1').textContent=mode!=='drills'?$('h1').textContent:dr.d?dr.d.t:TT.drills;el.hidden=!on;handSize();if(!on)return;
 const n=drNext(),a=drFound(),sk=dr.k==='all'?SKILLS.filter(([k])=>a.some(d=>d.k===k)):SKILLS.filter(([k])=>k===dr.k);
 el.innerHTML=`<div class="pick"><button class="next" data-d="${n.id}"><small>Next for you</small><strong>${n.t}</strong><span>${SKILLS.find(([k])=>k===n.k)[1]}, ${LVL[n.l].toLowerCase()}. ${drUse(n)}.</span></button>
<div class="f"><label>Skill <select id="dsk"><option value="all">All skills</option>${SKILLS.map(([k,t])=>`<option value="${k}"${dr.k===k?' selected':''}>${t}</option>`).join('')}</select></label><label>Level <select id="dlv"><option value="0">All levels</option>${LVL.slice(1).map((t,i)=>`<option value="${i+1}"${dr.l===i+1?' selected':''}>${t}</option>`).join('')}</select></label></div></div>
${sk.map(([k,t])=>{const q=a.filter(d=>d.k===k).sort((x,y)=>x.l-y.l),w=DRILLS.filter(d=>d.k===k);return q.length?`<section><h2>${t}<small>${w.filter(d=>drAt(d)>1).length} of ${w.length} in time</small></h2><div class="g">${q.map(d=>drCard(d)).join('')}</div></section>`:`<section><h2>${t}</h2><p>Nothing at this level. Choose another one.</p></section>`}).join('')}`;el.scrollTop=dr.top}
$('#drl').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;audio();dr.top=$('#drl').scrollTop;drOpen(b.dataset.d);$('#ctl button')?.focus({preventScroll:true})};
$('#drl').onchange=e=>{if(e.target.id==='dsk')dr.k=e.target.value;else if(e.target.id==='dlv')dr.l=+e.target.value;dr.top=0;const id=e.target.id;drUi();$('#'+id).focus()};
function dDrills(dt){
 fall([0,'#1d2620'],[1,'#0f1512']);if(!dr.d)return;const rh=H-T,d=dr.d,play=dr.st==='play';glow(W*.5,H,W*.5,'#b9c79a',.13);
 const y0=H-24,pps=rh*.05;dr.y=ease(dr.y,d.g[Math.min(dr.i,d.g.length-1)].s,dt,6);const pos=play?(heard()-tr.t0)/SD:dr.y,BR=barOf(LEN);
 for(let q=Math.ceil(pos/4)*4;q<pos+rh/pps;q+=4){c.strokeStyle=IVORY;c.globalAlpha=q%BR?.05:.14;c.lineWidth=1;const y=y0-(q-pos)*pps;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.globalAlpha=1;
 if(play){c.strokeStyle='#b9c79a';c.lineWidth=1.5;c.beginPath();c.moveTo(0,y0);c.lineTo(W,y0);c.stroke()}
 const px=d.ev[0].drum&&PADS.map((_,i)=>padX(i)),at_=e=>px?px[e.n]:keyX(drNote(e));
 /* three steps, on the side where the notes are not */
 const lf=d.ev.reduce((a,e)=>a+at_(e),0)/d.ev.length>W*.5,sx=lf?24:W-24,q_=lf?1:-1;if(W>700)for(let i=1;i<4;i++){const y=T+20+(i-1)*28,ok=drAt(d)>=i;ok?circ(sx+q_*6,y,6,'#b9c79a'):ring(sx+q_*6,y,6,'#8c977c',1.3);txt(DONE[i],sx+q_*22,y+1,15,ok?IVORY:'#aab39d',lf?'left':'right')}
 if(dr.st==='done'){c.globalAlpha=1;txt(drAt(d)>2?'At full speed':'In time',W/2,T+rh*.42,W>700?52:34,IVORY,'center',SERIF);return}
 const k=play?Math.max(0,Math.floor(pos/LEN)-(pos%LEN<3?1:0)):0,seen=play?[0,1,2].flatMap(j=>d.g.map(g=>[g.s+(k+j)*LEN,g])):d.g.slice(dr.i).map(g=>[g.s,g]);
 for(const[s,g]of seen){const y=y0-(s-pos)*pps;if(y<T||s<pos-2.5)continue;const on=!play&&g===d.g[dr.i],fade=clamp((y-T)/50,0,1)*(s<pos?clamp(1-(pos-s)/2.5,0,1):1);
  const xs=g.ev.map(at_);if(xs.length>1){c.globalAlpha=fade*(on?.6:.3);c.strokeStyle=IVORY;c.lineWidth=1;c.beginPath();c.moveTo(Math.min(...xs),y);c.lineTo(Math.max(...xs),y);c.stroke();c.globalAlpha=1}
  g.ev.forEach((e,j)=>{if(play?dr.hits.has(s+':'+drId(e)):on&&dr.got.has(drId(e)))return;const x=xs[j],r=on||play?14:12,col=e.drum?PC[e.n]:e.hand==='l'?'#93bcc0':'#e0a884';if(on)glow(x,y,56,IVORY,.3);c.globalAlpha=fade*(on||play?1:.75);
   if(e.d>4){c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x,y-r);c.lineTo(x,Math.max(T,y-(e.d-1)*pps));c.stroke()}
   circ(x,y,r,on?IVORY:col);if(on&&!e.drum)ring(x,y,r+4,col,3,fade);if(on&&e.drum)txt(PADS[e.n],x,y-r-15,15,IVORY);if(!e.drum){txt(nm(e.n),x,y+1,nm(e.n).length>1?13:16,'#1b211d','center',SERIF);fnum(x,y,e.f,on)}c.globalAlpha=1})}
 dr.fl=Math.max(0,dr.fl-dt*1.1);if(play&&pos<0)txt(String(Math.min(BR/4,Math.ceil(-pos/4))),W/2,T+rh*.42,64,IVORY,'center',SERIF);else if(dr.fl>0&&dr.fb){c.globalAlpha=Math.min(1,dr.fl*2);txt(dr.fb,W/2,T+rh*.22,24,IVORY,'center',SERIF);c.globalAlpha=1}
}
