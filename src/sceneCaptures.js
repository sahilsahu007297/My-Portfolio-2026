import { domToCanvas } from "modern-screenshot";

// Rasterize the visible end of a chapter once, then share it across its echoes.
export function createSceneCaptures(refresh) {
  const entries = new Map();
  let disposed = false;

  function get(panel, height) {
    const width = panel.offsetWidth;
    const pinnedStage = panel.querySelector(":scope > .valley-still, :scope > .flight-stage");
    const source = pinnedStage || panel;
    const offset = pinnedStage ? 0 : Math.max(0, panel.offsetHeight-height);
    const key = panel;
    const ribbon = panel.querySelector(".work-ribbon");
    if (ribbon && !ribbon.dataset.painted) {
      ribbon.dispatchEvent(new Event("prepare-echo"));
      if (!ribbon.dataset.painted) return;
    }
    const signature = [width,height,document.documentElement.dataset.theme,panel.dataset.phase,
      panel.textContent,panel.querySelector("details")?.open,ribbon?.dataset.painted].join("|");
    const old = entries.get(key);
    if (old?.signature === signature && (!old.retryAt || performance.now()<old.retryAt)) return old;

    const entry = {signature, bitmap:null};
    entries.set(key,entry);
    domToCanvas(source,{
      width, height, scale:Math.min(1,1000/width), timeout:4000,
      filter:node=>!node.classList?.contains("valley-camera"),
      onCloneNode:clone=>{
        Object.assign(clone.style,{
          position:"relative", top:"0px", left:"0px", margin:"0",
          scale:"none", translate:"none", opacity:"1", clipPath:"none",
          width:width+"px", height:source.offsetHeight+"px",
          transform:offset ? "translateY(-"+offset+"px)" : "none"
        });
      }
    }).then(bitmap=>{
      if (disposed || entries.get(key)!==entry) return;
      const padding = 12;
      const framed = document.createElement("canvas");
      framed.width = bitmap.width + 2*padding;
      framed.height = bitmap.height + 2*padding;
      const brush = framed.getContext("2d");
      if (!brush) return;
      brush.drawImage(bitmap, padding, padding);
      brush.fillStyle = "rgba(4,15,31,.19)";
      brush.fillRect(padding,padding,bitmap.width,bitmap.height);
      brush.strokeStyle = "#b7eaff";
      brush.shadowColor = "#57c9ff";
      brush.shadowBlur = 7;
      brush.lineWidth = 1.5;
      brush.strokeRect(padding,padding,bitmap.width,bitmap.height);
      Object.assign(entry,{bitmap:framed,padding,contentWidth:bitmap.width,contentHeight:bitmap.height});
      refresh();
    }).catch(()=>{
      // A later visit or content change can retry an unavailable resource.
      if (entries.get(key)===entry) entry.retryAt=performance.now()+5000;
    });
    return entry;
  }

  return {get, dispose(){disposed=true; entries.clear();}};
}
