// The world map behind the coverage globe. It is Natural Earth in 1.5 degree cells,
// run-length coded. Kinds: 0 sea, 1 land, 2 North America, 3 EMEA, 4 APAC, 5 the US,
// 6 the UK and DACH.

export const MAP_COLUMNS = 240;
export const MAP_ROWS = 120;

const ENCODED_MAP =
  "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx#^xxxxxxxxxxxxxxx*z3*zz%13xxxxxxxxxxxxxx1z:1zzHxq;x#&xx8;xxxxxxxx*%*%*3#O8zzVxTBxxxx*-xxxxxxx,x#%8O?zzVxc-xxxx8-xxxxxxx#:#,131,8%x*zz%xxxx;xF{&x1;xxxx[3x1%*%x[zlxxxq-x?{;xxxxxx?V#%#,*3#,*H#,x#zVxxxq-[-F{{IM4xxx(x[%*^F,*sqzVxxxj4M4#{{m*{xx8}/F:*%8^*A83*O[zHxx8_xc4#{{{{IM;*-M}=zA#,#,8,#:*31%#:cz,xx8{48&1{-#{{{{{mF}(zzzFOFzxxF{B*{I#{{{{{I1-8}=zze#%8O*%MVjIx?P*I8{{{{{{{-q}(zzV*,#%FA[Ox-x?P*{{{{{{{{j}6zzHc31%qAxxFW*{{{{{{{{q}6zzAjAx1,xxF_1{{{{{{m?Bx?K[(%(zz%jH*,xxxMW8{{{{{{-*&*-8-xx6xzz%jexxj0c4?{{{{{tq4xq(x?(zz3Mexxj0M-#41{{{{{{q;xxxFzzH*z,xxM)#0M)8&#{{{{{{x;xxx8%*zzA*z3xx?-#71-E{{{{{I.t[-xxxczzA#z3xxT>#-L{{{{{B<m[&xxxjzzz,#3*%xxT)14>{{{{5-<&'WJ_#&xxxxT%#}Kz:#,83xxMWL{{{W||5Ixxxxq}}z%M%xxMIS{{{P||J;xxxxq}}(^/Axxx{W*-#P1{P||X4xxxxx}}/:D*%xxx1_*_MB1{P||Q;1.xxxx[}}/,Kxxx*W?-1PTB1{I||Q&?5xxxx[}}axxx1PT-*I*;*I1{4||XM'xxxxj}}Yxxx8Ic&*4*{-*{&||C#'#.T.xxxxj}}Kxxx?Ix#-*{-1{&||5?.M'xxxxx}}=xxxT41Bq{m||u1.?5xxxxx}}=xxxT-#Wx8{;|||8.*Cxxxxx1}}(xxxTtx8{4|||'M.xxxxxT,}axxx[{48&T{B|||'F'xxxxxc%#A}6xxx[{B#{{-|||'xxxxxx8%#V=*(?(xxxT{{{*P|||'xxxxxx?%#V(c(xxxF{{B#f*P|||xxxxxxF%#O(c/xxx?{{I#_?4|||xxxxxxM%*Oxxxx1{{P*_*-M||XxxxxxxqHxxxx*{{_*{M||J*'xxxxxxjAq$xxx*{{f#{&F|*|'xxxxxxx8A?,F+xxx{{f*tc`8`*'xxxxxxxFA13[2xx[{{f*mjQMXxxxxxxxjH+xxx[{{m*_qJTX[.xxxxxxx*%*%@xxxF{{m1Ix#CjQT'xxxxxxxM@xxxF{{{#;x85qXM.xxxxxxx[+xxxF{{{-xM5x'#CxxxxxxxxF$M$#$xxc{{{1-x8.x15xxxxxxxxM+?+#GxxF{{{;x8.x8'xxxxxxxxc+#rxx?{{{4xM'q'x*.xxxxxxxxyxx?{{{-xM'x'x*'xxxxxxxxy9xx1I1{{4xxF'*.T.xxxxxxxx?y@xxx#{{xxF.#.M.xxxxxxxxFy@xxx#{txxT.#'?Cxxxxxxxx8yNxxx{fxxj58JF'xxxxxxx[ydxxj{_xxx.8Cc'xxxxxxxFyrxx[{Wxxx#51C#.M.#.xxxxxxx*yy+xxM{Pxxx*5?'1.MQxxxxxxqyy9xxF{Bxxx8.xTCxxxxxxjyy@xx?{BxxxF'*'x8Jxxxxxxjyy9xxF{;xxx[.x1<#.xxxxxxjyy+xxM{BxxxxxF.xxxxxxcyy$xxT{BxxxxxxxxxxxxFyyxxT{BxxxxT<8'xxxxxxx*yrxxT{I?&xxxq'#C1.xxxxxxx1ykxxT{I8-xxxjX15xxxxxxx8y]xxT{;8;xxxcn#5xxxxxxx?yUxxT{4?;xxx[|<xxxxxxx8yNxxc{&M-xxxT|Qxxxxxxx1yNxxc{-?4xxxF|gxxxxxxx*y@xxx{&?4xxx?|uxxxxxxx#y+xxx1{F-xxxF||xxxxxxxy+xxx1txxxx*||xxxxxxxy+xxx1txxxx*||xxxxxxqy+xxx?fxxxx8|uxxxxxxqy$xxxMWxxxx?|uxxxxxxqyxxxTPxxxxFQ?|xxxxxxqrxxx[BxxxxTCT'#`xxxxxxxdxxxxxxxxxxXxxxxxxxkxxxxxxxxxx#Qxxxxxxxdxxxxxxxxxx1<x?5xxxxxMUxxxxxxxxxxxx#.xxxxxTGxxxxxxxxxxc.x1'xxxxxcGxxxxxxxxxxc.x*.xxxxxc@xxxxxxxxxxxx.xxxxxj@xxxxxxxxxxxx5xxxxxjGxxxxxxxxxxxxxxxxxx@xxxxxxxxxxxxxxxxxx#9xxxxxxxxxxxxxxxxxx*9xxxxxxxxxxxxxxxxxx19xxxxxxxxxxxxxxxxxx19xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx8$xxxxxxxxxxxxxxxxxx1+xxxxxq9xM$T9*@1dxxxxxxxx+xxxxxMy9MyyyNxxxxxxx*Gxxxxjyr8yyyy9xxxxxxM2#9xxc$*+#yyyG*yyyyyxxxxM2x8+#9xxFyyyyyyyyyGxxx1$#NTyyxx8yyyyyyyyy@xxFyyyyxx?yyyyyyyyyGxx#+*yyykxx8yyyyyyyyyrxc$1yyyyxF9?yyyyyyyyyy9xxFyyy][$8Gcyyyyyyyyydxx8yyyy][+1yyyyyyyyyyGxx8yyyyyyyyyyyyyyyyGxT+8Gxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxq";

const KINDS = 7;

// Each character holds a run of one kind. The codes skip the backslash at 92.
function decodeMap(encoded: string): Uint8Array {
  const cells = new Uint8Array(MAP_COLUMNS * MAP_ROWS);
  let filled = 0;
  for (let i = 0; i < encoded.length; i++) {
    const code = encoded.charCodeAt(i);
    const value = code - (code > 92 ? 36 : 35);
    const run = Math.floor(value / KINDS) + 1;
    cells.fill(value % KINDS, filled, filled + run);
    filled += run;
  }
  return cells;
}

/** The kind of every map cell, row by row from the north, starting at 180 degrees west. */
export const globeCells = decodeMap(ENCODED_MAP);
