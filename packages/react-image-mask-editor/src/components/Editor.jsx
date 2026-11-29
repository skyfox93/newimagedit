import React, { Component } from 'react';
import CanvasCreator from '../canvasUtils/CanvasCreator';
import { attachCanvasEvents } from '../EventHandlers/MouseHandling';
import { loadImageFromFile, loadImageFromUrl } from '../canvasUtils/utils';
import { Box, Button, Stack } from '@mui/material';
import { FolderOpen as FolderOpenIcon } from '@mui/icons-material';
import EffectsPanel from './EffectsPanel';
import { applyAllMasks, createMasks, handleClear, handleFill, handleSwitchMask, redrawMainCanvas, updateEffectStrength, updateMaskColor } from '../EventHandlers/MaskHandling';
import BrushSettings from './BrushSettings';
import { Save, CloudUpload } from '@mui/icons-material';
import '../editor.css';

const CanvasContainer = React.memo((props) => {
  return (<div className='image-editor-canvas-container' ref={props.canvasRef}></div>)
}, () => true)

const DEFAULT_COLOR = '#857A7A'

/**
 * Turns whatever the host passes as `image` into an HTMLImageElement.
 * Accepts a URL string, a File/Blob, or an existing HTMLImageElement.
 */
function toImage(source) {
  if (!source) return null
  if (typeof source === 'string') return loadImageFromUrl(source)
  if (typeof Blob !== 'undefined' && source instanceof Blob) return loadImageFromFile(source)
  if (typeof HTMLImageElement !== 'undefined' && source instanceof HTMLImageElement) return source
  return null
}

class Editor extends Component {
  static defaultProps = {
    defaultColor: DEFAULT_COLOR,
    showFileControls: true,
    downloadFileName: 'edited-image.png',
    showDownloadButton: true,
    uploadLabel: 'Upload',
    uploadingLabel: 'Uploading…',
    uploadType: 'image/png',
    uploadQuality: undefined,
  }

  constructor(props) {
    super(props);
    this.editorC = React.createRef();
    this.downloadLink = React.createRef();
    this.brushPreview = React.createRef();

    // bind event handlers
    this.attachCanvasEvents = attachCanvasEvents.bind(this)
    this.handleFill = handleFill.bind(this)
    this.handleSwitchMasks = handleSwitchMask.bind(this)
    this.handleClear = handleClear.bind(this)
    this.updateMaskColor = updateMaskColor.bind(this)
    this.updateEffectStrength = updateEffectStrength.bind(this)
    this.createMasks = createMasks.bind(this)
    this.redrawMainCanvas = redrawMainCanvas.bind(this)
    this.applyAllMasks = applyAllMasks.bind(this)

    this.masks = []
    this.detachCanvasEvents = null

    this.brushState = {
      lastPoint: null,
      isDrawing: false
    }
    this.state = {
      brushSettings: {
        opacity: 1,
        size: 100
      },
      activeMask: null,
      eraseMode: false,
      uploading: false
    }
  }

  componentDidMount() {
    this.loadImage(this.props.image)
  }

  componentDidUpdate(prevProps) {
    if (prevProps.image !== this.props.image) {
      this.loadImage(this.props.image)
    }
  }

  componentWillUnmount() {
    this.unmounted = true
    if (this.detachCanvasEvents) this.detachCanvasEvents()
    if (this.editorC.current) this.editorC.current.innerHTML = ''
  }

  /** Returns the edited image as a data URL (PNG by default). */
  getDataURL = (type, quality) => {
    if (!this.canvases) return null
    return this.canvases.finalCanvas.toDataURL(type, quality)
  }

  setEraseMode = (bool) => {
    this.setState({ eraseMode: bool })
  }

  updateBrushSettings = (setting, value) => {
    this.setState({ brushSettings: { ...this.state.brushSettings, [setting]: value } })
  }

  loadImage = (source) => {
    const image = toImage(source)
    if (!image) return
    const onReady = () => {
      if (this.unmounted) return
      this.originalImage = image
      this.initEditor(image)
    }
    if (image.complete && image.naturalWidth) {
      onReady()
    } else {
      image.onload = onReady
    }
  }

  initEditor = (imageObj) => {
    if (this.detachCanvasEvents) this.detachCanvasEvents()
    this.editorC.current.innerHTML = ''
    const canvasCreator = new CanvasCreator(this.editorC.current, [imageObj.naturalWidth, imageObj.naturalHeight])
    const canvases = canvasCreator.createMainCanvases()
    this.canvases = canvases
    this.redrawMainCanvas()
    this.createMasks(canvasCreator)
    this.applyAllMasks()
    let structureMask = this.masks.find(mask => mask.effectType === 'structure')
    this.setState({ activeMask: structureMask }, () => {
      this.detachCanvasEvents = this.attachCanvasEvents(this.canvases.finalCanvas, this.applyAllMasks)
    })
    if (this.props.onImageLoad) this.props.onImageLoad(imageObj)
  }

  handleFileInput = (evt) => {
    const file = evt.target.files[0];
    if (file) {
      this.loadImage(file)
    }
  }

  handleDownload = () => {
    if (!this.canvases) return
    this.downloadLink.current.href = this.canvases.finalCanvas.toDataURL();
    this.downloadLink.current.click()
  }

  // Calls props.onUpload with the edited image as a data URL. If onUpload returns
  // a promise, the button stays disabled until it settles.
  handleUpload = () => {
    const { onUpload, uploadType, uploadQuality } = this.props
    if (!onUpload || !this.canvases || this.state.uploading) return
    const dataUrl = this.canvases.finalCanvas.toDataURL(uploadType, uploadQuality)
    const result = onUpload(dataUrl)
    if (result && typeof result.then === 'function') {
      this.setState({ uploading: true })
      const done = () => { if (!this.unmounted) this.setState({ uploading: false }) }
      result.then(done, done)
    }
  }

  renderBrushPreview = () => {
    // renders an svg circle indicating the size of the brush

    let brushPreviewSize = 10
    if (this.canvases && this.canvases.finalCanvas && this.state.brushSettings.size) {
      const canvasRatio = (this.canvases.finalCanvas.clientWidth / this.canvases.finalCanvas.width)
      brushPreviewSize = this.state.brushSettings.size * canvasRatio
    }
    return (
      <svg ref={this.brushPreview} height={brushPreviewSize + 2} width={brushPreviewSize + 2} style={{ position: 'fixed', zIndex: 30, pointerEvents: 'none', display: 'none', top: 0, left: 0 }}>
        <circle cx={1 + brushPreviewSize / 2} cy={1 + brushPreviewSize / 2} r={brushPreviewSize / 2} stroke="black" strokeWidth="2" fill='none' />
      </svg>
    )
  }

  render() {
    const {
      className, style, showFileControls, showDownloadButton, downloadFileName, defaultColor,
      onUpload, uploadLabel, uploadingLabel,
    } = this.props
    const { uploading } = this.state
    return (
      <Box
        className={className}
        sx={{ width: '100%', maxWidth: 1200, mx: 'auto', boxSizing: 'border-box', textAlign: 'left', overflowX: 'clip' }}
        style={style}
      >
        <Stack direction='row' useFlexGap flexWrap='wrap' alignItems='center' spacing={{ xs: 0.5, sm: 1 }} sx={{ mb: { xs: 1, sm: 2 } }}>
          {showFileControls ? (
            <Button component="label" startIcon={<FolderOpenIcon />}>
              <input type='file' className='image-editor-file-input' onChange={this.handleFileInput} accept='image/jpeg, image/png' />
              Open
            </Button>
          ) : null}
          {showDownloadButton ? (
            <>
              <a download={downloadFileName} ref={this.downloadLink} style={{ display: 'none' }}> Save </a>
              <Button onClick={this.handleDownload} startIcon={<Save />}>Download</Button>
            </>
          ) : null}
          {onUpload ? (
            <Button
              variant='contained'
              onClick={this.handleUpload}
              disabled={uploading || !this.state.activeMask}
              startIcon={<CloudUpload />}
              sx={{ ml: { sm: 'auto' } }}
            >
              {uploading ? uploadingLabel : uploadLabel}
            </Button>
          ) : null}
        </Stack>
        {this.renderBrushPreview()}
        <BrushSettings
          brushSize={this.state.brushSettings.size}
          updateBrushSettings={this.updateBrushSettings}
          eraseMode={this.state.eraseMode}
          setEraseMode={this.setEraseMode}
          undo={() => { if (!this.state.activeMask) return; this.state.activeMask.undo(); this.applyAllMasks() }}
          redo={() => { if (!this.state.activeMask) return; this.state.activeMask.redo(); this.applyAllMasks() }}
        />
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 1, sm: 2 },
            mt: { xs: 1, sm: 2 },
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 360px' },
            alignItems: 'start',
          }}
        >
          <Box sx={{ minWidth: 0, bgcolor: 'rgba(0,0,0,0.04)', borderRadius: 1, overflow: 'hidden' }}>
            <CanvasContainer canvasRef={this.editorC} />
          </Box>
          <EffectsPanel
            defaultColor={defaultColor}
            activeMask={this.state.activeMask}
            handleSwitchMask={this.handleSwitchMasks}
            handleFill={this.handleFill}
            handleClear={this.handleClear}
            updateEffectStrength={this.updateEffectStrength}
            updateMaskColor={this.updateMaskColor}
          />
        </Box>
      </Box>
    );
  }
}

export default Editor;
