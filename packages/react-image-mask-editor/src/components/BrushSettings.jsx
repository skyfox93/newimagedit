import React from 'react'
import { Brush, Opacity, RedoOutlined, UndoOutlined } from "@mui/icons-material"
import { Box, Button, Slider, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material"
import eraserIcon from "../assets/eraser.png"

const SliderRow = ({ icon, label, children }) => (
  <Stack direction="row" spacing={{ xs: 0.5, sm: 1.5 }} alignItems="center" sx={{ flex: '1 1 140px', minWidth: 0 }}>
    <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>{icon}</Box>
    <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{label}</Typography>
    <Box sx={{ flex: 1, minWidth: 60, px: 1 }}>{children}</Box>
  </Stack>
)

const BrushSettings = (props) => {
  return (
    <Stack direction="row" useFlexGap flexWrap="wrap" alignItems="center" spacing={{ xs: 1, sm: 2 }} rowGap={0.5}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={props.eraseMode ? 'erase' : 'brush'}
        color='primary'
        onChange={(e, value) => { if (value) props.setEraseMode(value === 'erase') }}
      >
        <ToggleButton value='brush' aria-label="Brush"><Brush /></ToggleButton>
        <ToggleButton value='erase' aria-label="Eraser">
          <img src={eraserIcon} alt="" style={{ width: 24, height: 24 }} />
        </ToggleButton>
      </ToggleButtonGroup>
      <Stack direction="row" spacing={0.5}>
        <Button size="small" color='primary' onClick={props.undo} startIcon={<UndoOutlined />}>Undo</Button>
        <Button size="small" color='primary' onClick={props.redo} startIcon={<RedoOutlined />}>Redo</Button>
      </Stack>
      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={{ xs: 1.5, sm: 2 }} rowGap={0} sx={{ flex: '1 1 300px', minWidth: 0 }}>
        <SliderRow icon={<Brush fontSize="small" />} label="Size">
          <Slider
            size="small"
            min={20} max={300}
            value={props.brushSize}
            onChange={(e, value) => props.updateBrushSettings('size', value)}
            aria-label="Brush size"
          />
        </SliderRow>
        <SliderRow icon={<Opacity fontSize="small" />} label="Opacity">
          <Slider
            size="small"
            min={0} max={100} defaultValue={100}
            onChange={(e, value) => props.updateBrushSettings('opacity', value / 100)}
            aria-label="Brush opacity"
          />
        </SliderRow>
      </Stack>
    </Stack>
  )
}

export default BrushSettings
