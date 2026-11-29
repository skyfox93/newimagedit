import React from 'react'
import { Clear, FormatColorFill } from "@mui/icons-material"
import { Box, Button, Slider, Stack, Typography } from "@mui/material"

const MaskInputs = (props) => {
  const hasColor = props.effectType === 'color' || props.effectType === 'overlay'
  return (
    <div className='image-editor-mask-inputs'>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="body2">Strength</Typography>
        <Box sx={{ flex: 1, minWidth: 80, px: 1 }}>
          <Slider
            size="small"
            min={0} max={100} defaultValue={Math.round((props.activeMask ? props.activeMask.effectStrength : 0) * 100)}
            onChange={(e, value) => props.updateEffectStrength(value / 100)}
            aria-label="Effect strength"
          />
        </Box>
      </Stack>
      {hasColor ? (
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="body2">Color</Typography>
          <input
            defaultValue={props.activeMask && props.activeMask.colorPicked ? props.activeMask.drawColor : props.defaultColor}
            type="color"
            onChange={(e) => props.updateMaskColor(props.effectType, e.target.value)}
            style={{ width: 44, height: 32, padding: 0, border: 'none', background: 'none' }}
            aria-label="Effect color"
          />
        </Stack>
      ) : null}
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1}>
        <Button size='small' variant="outlined" onClick={props.handleFill} startIcon={<FormatColorFill />}>Fill</Button>
        <Button size='small' variant="outlined" onClick={props.handleClear} startIcon={<Clear />}>Clear</Button>
      </Stack>
    </div>
  )
}

export default MaskInputs
