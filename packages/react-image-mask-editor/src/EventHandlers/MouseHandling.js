  /// FUNCTIONS FOR DRAWING
import { distanceBetween, angleBetween} from "../canvasUtils/utils";
import eraserCursor from "../assets/eraser.png";
import brushCursor from "../assets/editing.png";


export function attachCanvasEvents(finalCanvas, applyAllMasks){

  const mousePointsToCanvasPoints = (canvas, displayDimensions) => {
    const widthRatio =  canvas.width / canvas.clientWidth
    const heightRatio =  canvas.height /canvas.clientHeight
    return {x: displayDimensions.x * widthRatio, y: displayDimensions.y * heightRatio}
  }

  const hideMask = (activeMask) => {
    activeMask.canvases.maskCanvas.className='image-editor-hidden-canvas'  
  }

  const showBrushPreview = (visible) => {
    if (this.brushPreview.current) this.brushPreview.current.style.display = visible ? 'block' : 'none'
  }

  const startDrawing = (e)  => {
    if (e.button !== undefined && e.button !== 0) return
    if (!this.state.activeMask) return
    e.preventDefault()
    if (finalCanvas.setPointerCapture && e.pointerId !== undefined) {
      try { finalCanvas.setPointerCapture(e.pointerId) } catch (err) { /* ignore */ }
    }
    let {top, left} = finalCanvas.getBoundingClientRect()
    let lastPoint = mousePointsToCanvasPoints(finalCanvas, { x: e.clientX - left , y: e.clientY - top });
    this.brushState.lastPoint = lastPoint
    this.state.activeMask.startDrawing(this.brushState.lastPoint, this.state.brushSettings.size, this.state.brushSettings.opacity, this.state.eraseMode) 

    this.brushState.isDrawing = true
  };
  
  const  stopDrawing= (e)  => {
    if (!this.brushState.isDrawing) return
    if (this.state.activeMask) hideMask(this.state.activeMask)
    this.brushState.isDrawing = false
  }

  const moveBrushPreview = (brushPreview, x, y, brushRadius) => {
    let brushPreviewSize = 10 
    if (this.canvases && this.canvases.finalCanvas && this.state.brushSettings.size) {
      const canvasRatio = (this.canvases.finalCanvas.clientWidth / this.canvases.finalCanvas.width)
      brushPreviewSize = this.state.brushSettings.size * canvasRatio
    }
    brushPreview.style.top = `${y - brushPreviewSize/2}px`
    brushPreview.style.left = `${x - brushPreviewSize/2}px`
  }
  
  const drawToCanvas = (mouseX, mouseY, activeMask, brushState, brushSettings) => {
    const {top, left} = finalCanvas.getBoundingClientRect()

    const coordinates = mousePointsToCanvasPoints(finalCanvas,{ x: mouseX - left , y: mouseY - top })

    const dist = distanceBetween(brushState.lastPoint, coordinates);
    const angle = angleBetween(brushState.lastPoint, coordinates);
    if (dist > brushSettings.size/10) {
      for (var i = 0; i < dist; i+=brushSettings.size/10) {
        let x = brushState.lastPoint.x + (Math.sin(angle) * i);
        let y = brushState.lastPoint.y + (Math.cos(angle) * i);
        activeMask.drawToMask({x:x, y:y},brushSettings, this.state.eraseMode)
        applyAllMasks()
      }
      brushState.lastPoint = coordinates
    }
    
  }

  const  handleMouseMove  = (e) => {
    const mouseX = e.clientX
    const mouseY = e.clientY
    const brushPreview = this.brushPreview
    const brushSettings = this.state.brushSettings

    // The outline follows a mouse or pen; on touch the finger covers it, so hide it.
    if (e.pointerType === 'touch') {
      showBrushPreview(false)
    } else if (brushPreview.current) {
      showBrushPreview(true)
      moveBrushPreview(brushPreview.current, mouseX, mouseY, brushSettings.size)
    }

    if (!this.brushState.isDrawing) {
      return
    } else {
      drawToCanvas(mouseX, mouseY, this.state.activeMask, this.brushState, this.state.brushSettings)
    }
  }
  const updateBrushSize = (e) => { 
    if (e.key === ']') {
      this.setState((prevState)=>({
        brushSettings: {
        ...prevState.brushSettings,
        size: prevState.brushSettings.size + 10
      }}))
    } else if (e.key === '[') {
      this.setState((prevState)=>({
        brushSettings: {
          ...prevState.brushSettings,
        size: prevState.brushSettings.size - 10
      }}))
    }
  }

  const handlePointerLeave = (e) => {
    showBrushPreview(false)
  }

  const setCursorIcon = (e)=> {
    if (e && e.pointerType !== 'touch') showBrushPreview(true)
      if (this.state.eraseMode) {
        finalCanvas.style.cursor=`url(${eraserCursor}),auto`
      } else {
        finalCanvas.style.cursor=`url(${brushCursor}),auto`

      }
  }
    // Pointer events cover mouse, pen and touch with one set of handlers.
    const events = [
      ['pointerdown', startDrawing],
      ['pointermove', handleMouseMove],
      ['pointerup', stopDrawing],
      ['pointercancel', stopDrawing],
      ['pointerenter', setCursorIcon],
      ['pointerleave', handlePointerLeave],
    ]
    document.addEventListener('keydown', updateBrushSize)
    events.forEach(([name, fn]) => finalCanvas.addEventListener(name, fn))
    showBrushPreview(false)

    // returns a cleanup function so the editor can detach on unmount / image change
    return () => {
      document.removeEventListener('keydown', updateBrushSize)
      events.forEach(([name, fn]) => finalCanvas.removeEventListener(name, fn))
    }
}
