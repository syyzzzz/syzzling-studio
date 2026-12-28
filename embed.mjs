if(parent!==window && location.search==='?embed=1'){
 const style=document.createElement('style')
 style.textContent='body{padding:0;margin:0;background:transparent;color:#191b16;font:16px/1.45 Arial}header,h1,body>p:not([id]),body:has(#midiTab) article:last-of-type,footer{display:none}section,article{margin:10px 0;padding:12px}button,input,select,textarea{border-radius:0;max-width:100%}button{cursor:pointer}h2{font-size:24px}body>b,body>a{color:inherit}body:has(#slider){background:#171914;color:white;padding:16px}nav{justify-content:flex-start}small{letter-spacing:0}'
 document.head.append(style)
 new ResizeObserver(()=>parent.postMessage({height:document.body.offsetHeight+40},location.origin)).observe(document.body)
}
