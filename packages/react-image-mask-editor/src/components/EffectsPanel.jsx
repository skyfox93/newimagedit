import React from 'react'
import { Box, ButtonBase, Card, Typography } from "@mui/material";
import { Brightness6, AutoFixHigh, Lightbulb, Palette } from "@mui/icons-material";
import MaskInputs from "./MaskInputs";

const EFFECTS = [
    { effectType: 'brightness', label: 'Brightness', icon: <Brightness6 /> },
    { effectType: 'structure', label: 'Details', icon: <AutoFixHigh /> },
    { effectType: 'overlay', label: 'Lighting', icon: <Lightbulb /> },
    { effectType: 'color', label: 'Color', icon: <Palette /> },
]

// Stable per-mask keys, so the controls remount (and re-read strength/color)
// when switching effects or after a new image creates fresh masks.
const maskKeys = new WeakMap()
let nextMaskKey = 0
const keyFor = (mask) => {
    if (!maskKeys.has(mask)) maskKeys.set(mask, `mask-${nextMaskKey++}`)
    return maskKeys.get(mask)
}

const EffectTile = ({ effect, selected, onSelect }) => (
    <ButtonBase
        onClick={onSelect}
        aria-pressed={selected}
        sx={{
            flexDirection: 'column',
            gap: 0.5,
            py: { xs: 1, sm: 1.25 },
            px: 0.5,
            minWidth: 0,
            borderRadius: 1,
            border: '1px solid',
            borderColor: selected ? 'primary.main' : 'divider',
            bgcolor: selected ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
            color: selected ? 'primary.main' : 'text.secondary',
            transition: 'background-color 120ms, border-color 120ms, color 120ms',
            '&:hover': { bgcolor: selected ? 'rgba(25, 118, 210, 0.12)' : 'action.hover' },
        }}
    >
        {effect.icon}
        <Typography
            variant='caption'
            sx={{ fontWeight: selected ? 700 : 500, lineHeight: 1.2, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
            {effect.label}
        </Typography>
    </ButtonBase>
)

// Four effect tiles in a row; the selected effect's controls sit underneath.
const EffectsPanel = (props) => {
    const { activeMask } = props
    const activeType = activeMask && activeMask.effectType
    const active = EFFECTS.find((e) => e.effectType === activeType)

    return (
        <Card className='image-editor-effects-panel' variant='outlined' sx={{ width: '100%', boxSizing: 'border-box', p: { xs: 1.5, sm: 2 } }}>
            <Typography variant='subtitle1' className="image-editor-effects-title" sx={{ fontWeight: 700, mb: 1 }}>
                Effects
            </Typography>
            <Box role='group' aria-label='Effect' sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1 }}>
                {EFFECTS.map((effect) => (
                    <EffectTile
                        key={effect.effectType}
                        effect={effect}
                        selected={effect.effectType === activeType}
                        onSelect={() => props.handleSwitchMask(effect.effectType)}
                    />
                ))}
            </Box>
            {active ? (
                <Box sx={{ mt: { xs: 1.5, sm: 2 }, textAlign: 'left' }}>
                    <MaskInputs
                        key={keyFor(activeMask)}
                        effectType={active.effectType}
                        activeMask={activeMask}
                        defaultColor={props.defaultColor}
                        updateEffectStrength={props.updateEffectStrength}
                        updateMaskColor={props.updateMaskColor}
                        handleFill={props.handleFill}
                        handleClear={props.handleClear}
                    />
                </Box>
            ) : null}
        </Card>
    )
}

export default EffectsPanel
