(function(){
  "use strict";

  const STATES=new Set(["default","hover","active","drag","disabled","loading","precision"]);
  const INTERACTIVE_SELECTOR=[
    "button",
    "a",
    "[role='button']",
    "input",
    "select",
    "textarea",
    ".clickable",
    ".card",
    ".market-item",
    ".route-node",
    "[data-cursor='hover']"
  ].join(",");
  const DISABLED_SELECTOR=[
    ":disabled",
    "[aria-disabled='true']",
    ".disabled",
    "[data-cursor='disabled']"
  ].join(",");
  const EDITABLE_SELECTOR="input,textarea,select,[contenteditable='true']";
  const STORAGE_KEY="ga_custom_cursor";

  const safeStorageGet=(key)=>{
    try{return window.localStorage.getItem(key);}
    catch(_err){return null;}
  };

  const supportsFinePointer=()=>{
    if(!window.matchMedia)return true;
    return window.matchMedia("(pointer: fine)").matches||window.matchMedia("(hover: hover)").matches;
  };

  const readCssPx=(name,fallback)=>{
    const raw=getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const value=parseFloat(raw);
    return Number.isFinite(value)?value:fallback;
  };

  const init=()=>{
    if(!supportsFinePointer())return;
    if(safeStorageGet(STORAGE_KEY)==="off")return;
    if(document.documentElement.dataset.customCursor==="off")return;

    const cursor=document.createElement("div");
    cursor.id="custom-cursor";
    cursor.dataset.state="default";
    cursor.setAttribute("aria-hidden","true");
    document.body.appendChild(cursor);
    document.documentElement.classList.add("ga-custom-cursor-enabled");

    const images=[
      new URL("../assets/cursors/cursor-default.png", import.meta.url).href,
      new URL("../assets/cursors/cursor-hover.png", import.meta.url).href,
      new URL("../assets/cursors/cursor-active.png", import.meta.url).href
    ];
    let failed=false;
    images.forEach(src=>{
      const img=new Image();
      img.onerror=()=>{failed=true;cursor.classList.add("is-fallback");};
      img.src=src;
    });

    const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let targetX=-120,targetY=-120,currentX=-120,currentY=-120;
    let baseState="default";
    let active=false;
    let hiddenForInput=false;
    let hasPointer=false;

    const hideCursor=()=>{
      cursor.classList.remove("is-visible");
      document.documentElement.classList.remove("ga-custom-cursor-visible");
    };

    const showCursor=()=>{
      if(hiddenForInput){
        hideCursor();
        return;
      }
      hasPointer=true;
      cursor.classList.add("is-visible");
      document.documentElement.classList.add("ga-custom-cursor-enabled");
      document.documentElement.classList.add("ga-custom-cursor-visible");
    };

    const setState=(state)=>{
      const next=STATES.has(state)?state:"default";
      cursor.dataset.state=active&&next!=="disabled"?"active":next;
    };

    const stateFromElement=(el)=>{
      if(!el||el===document.documentElement)return "default";
      const disabled=el.closest(DISABLED_SELECTOR);
      if(disabled)return "disabled";

      const explicit=el.closest("[data-cursor]");
      if(explicit){
        const value=explicit.getAttribute("data-cursor");
        if(STATES.has(value))return value;
      }

      const editable=el.closest(EDITABLE_SELECTOR);
      if(editable)return "precision";

      const draggable=el.closest("[draggable='true'],.draggable,[data-cursor='drag']");
      if(draggable)return "drag";

      const style=getComputedStyle(el);
      if(style.cursor==="grab"||style.cursor==="grabbing")return "drag";
      if(el.closest(INTERACTIVE_SELECTOR)||style.cursor==="pointer")return "hover";
      return "default";
    };

    const tick=()=>{
      const hotspotX=readCssPx("--cursor-hotspot-x",24);
      const hotspotY=readCssPx("--cursor-hotspot-y",4);
      if(reduceMotion){
        currentX=targetX;
        currentY=targetY;
      }else{
        currentX+=(targetX-currentX)*0.32;
        currentY+=(targetY-currentY)*0.32;
      }
      cursor.style.transform=`translate3d(${currentX-hotspotX}px,${currentY-hotspotY}px,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    document.addEventListener("mousemove",event=>{
      targetX=event.clientX;
      targetY=event.clientY;
      showCursor();
      if(hiddenForInput)return;
      baseState=stateFromElement(event.target);
      setState(baseState);
    },{passive:true});

    document.addEventListener("pointermove",event=>{
      if(event.pointerType&&event.pointerType!=="mouse")return;
      targetX=event.clientX;
      targetY=event.clientY;
      showCursor();
    },{passive:true});

    document.addEventListener("mousedown",event=>{
      if(event.button!==0)return;
      active=true;
      setState(baseState);
    },true);

    document.addEventListener("mouseup",()=>{
      active=false;
      setState(baseState);
    },true);

    document.addEventListener("mouseover",event=>{
      if(hiddenForInput)return;
      showCursor();
      baseState=stateFromElement(event.target);
      setState(baseState);
    },true);

    window.addEventListener("mouseout",event=>{
      if(event.relatedTarget || event.toElement)return;
      const outsideX=event.clientX<=0||event.clientX>=window.innerWidth;
      const outsideY=event.clientY<=0||event.clientY>=window.innerHeight;
      if(outsideX||outsideY)hideCursor();
    });

    window.addEventListener("focus",()=>{if(hasPointer)showCursor();});
    window.addEventListener("blur",hideCursor);
    window.addEventListener("pagehide",hideCursor);
    document.addEventListener("visibilitychange",()=>{
      if(document.hidden)hideCursor();
    });

    document.addEventListener("focusin",event=>{
      if(event.target&&event.target.closest(EDITABLE_SELECTOR)){
        hiddenForInput=true;
        hideCursor();
      }
    });

    document.addEventListener("focusout",()=>{
      hiddenForInput=false;
      if(hasPointer)showCursor();
    });

    const pointerQuery=window.matchMedia&&window.matchMedia("(pointer: coarse)");
    if(pointerQuery){
      pointerQuery.addEventListener("change",event=>{
        cursor.style.display=event.matches?"none":"block";
        document.documentElement.classList.toggle("ga-custom-cursor-enabled",!event.matches);
        if(event.matches||hiddenForInput||failed)hideCursor();
      });
    }
  };

  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",init,{once:true});
  }else{
    init();
  }
})();
