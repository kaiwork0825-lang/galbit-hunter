export const lengths={
 crane:.218,duck:.104,pheasant:.115,swan:.147,waterdeer:.131,deer:.161,
 moose:.23,ibex:.165,mouflon:.159,reindeer:.216,boar:.172,buffalo:.247,
 rabbit:.221,snowhare:.274,squirrel:.103,badger:.124,fox:.119,raccoon:.127,
 lynx:.182,wolf:.193,leopard:.212,bear:.26,tiger:.244,moon:.244,otter:.134,
 beaver:.163,croc:.198
};

// The paper album and the snow layer use the same 24-cell footprint.
export function printLength(kind,scale=1){
 if(!Object.hasOwn(lengths,kind))return;
 return Math.max(.092,Math.min(.35,lengths[kind]*(scale||1)))
}
