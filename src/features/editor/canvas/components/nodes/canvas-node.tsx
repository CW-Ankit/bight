'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Handle, Position, NodeResizer, NodeProps, useReactFlow } from '@xyflow/react'
import {
  NODE_COLORS,
  NodeShape,
  BorderStyle,
  FontSize,
  TextAlign,
  FillStyle,
  RoughnessLevel,
  EdgeRoundness,
  CanvasNode as CanvasNodeType,
} from '@/lib/canvas/types'
import { cn } from '@/lib/utils'
import { useEditorRoomReadOnly } from '@/features/editor/context/editor-room-context'
import { buildRoughShapePaths, hashNodeSeed } from '../../lib/rough-shape'
import { useNodeLabelEditing, useShiftKeyHeld } from '../../hooks/use-node-interaction'

const FONT_SIZE_MAP: Record<FontSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
}

const TEXT_ALIGN_MAP: Record<TextAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

function getShapeContentStyle(
  shape: NodeShape,
  width: number,
  height: number
): React.CSSProperties {
  if (shape === 'diamond') {
    return {
      paddingLeft: Math.max(16, Math.round(width * 0.17)),
      paddingRight: Math.max(16, Math.round(width * 0.17)),
      paddingTop: Math.max(12, Math.round(height * 0.16)),
      paddingBottom: Math.max(12, Math.round(height * 0.16)),
    }
  }
  if (shape === 'hexagon') {
    return {
      paddingLeft: Math.max(18, Math.round(width * 0.14)),
      paddingRight: Math.max(18, Math.round(width * 0.14)),
      paddingTop: 8,
      paddingBottom: 8,
    }
  }
  if (shape === 'circle') {
    const pad = Math.max(12, Math.round(Math.min(width, height) * 0.14))
    return { padding: pad }
  }
  if (shape === 'cylinder') {
    return {
      paddingTop: Math.min(28, Math.max(16, Math.round(height * 0.3))),
      paddingBottom: 8,
      paddingLeft: 14,
      paddingRight: 14,
    }
  }
  return {
    paddingLeft: 14,
    paddingRight: 14,
    paddingTop: 8,
    paddingBottom: 8,
  }
}

function resolveAdaptiveFontClass(
  shape: NodeShape,
  fontSize: FontSize,
  label: string,
  width: number,
  height: number
): string {
  const isCompactNonRect =
    (shape === 'diamond' || shape === 'circle' || shape === 'hexagon' || shape === 'cylinder') &&
    (width <= 195 || height <= 82)
  if (isCompactNonRect && label.length > 14 && fontSize === 'md') {
    return 'text-xs'
  }
  if (isCompactNonRect && label.length > 22 && fontSize === 'lg') {
    return 'text-sm'
  }
  return FONT_SIZE_MAP[fontSize]
}

function RoughNodeShape({
  id,
  shape,
  width,
  height,
  fillColor,
  strokeColor,
  fillStyle,
  borderStyle,
  strokeWidth,
  roughness,
  roundness,
  seed,
  selected,
}: {
  id: string
  shape: NodeShape
  width: number
  height: number
  fillColor: string
  strokeColor: string
  fillStyle: FillStyle
  borderStyle: BorderStyle
  strokeWidth: number
  roughness: RoughnessLevel
  roundness: EdgeRoundness
  seed?: number
  selected: boolean
}) {
  const resolvedSeed = seed ?? hashNodeSeed(id)
  // Keep `selected` out of Rough.js path generation so clicking a node never recomputes geometry.
  const paths = useMemo(
    () =>
      buildRoughShapePaths({
        shape,
        width,
        height,
        fillColor,
        strokeColor,
        fillStyle,
        borderStyle,
        strokeWidth,
        roughness,
        roundness,
        seed: resolvedSeed,
      }),
    [
      shape,
      width,
      height,
      fillColor,
      strokeColor,
      fillStyle,
      borderStyle,
      strokeWidth,
      roughness,
      roundness,
      resolvedSeed,
    ]
  )

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full overflow-visible"
    >
      {paths.map((p, idx) => {
        const isOutlineStroke =
          borderStyle !== 'none' &&
          Boolean(p.stroke) &&
          p.stroke !== 'none' &&
          p.stroke !== 'transparent' &&
          (!p.fill || p.fill === 'none') &&
          p.stroke === strokeColor
        return (
          <path
            key={idx}
            d={p.d}
            fill={p.fill || 'none'}
            stroke={selected && isOutlineStroke ? 'var(--accent-primary-text)' : p.stroke || 'none'}
            strokeWidth={
              selected && isOutlineStroke
                ? Math.max(p.strokeWidth ?? strokeWidth, 2)
                : p.strokeWidth
            }
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      })}
    </svg>
  )
}

const HANDLE_BASE_CLASS =
  'bight-node-handle !w-3 !h-3 !bg-bg-surface !border-2 !border-accent-primary-text/80 hover:!border-accent-primary-text hover:!bg-accent-primary/35 hover:!scale-125 transition-all duration-150'

function CanvasNodeComponent({ id, data, selected, width, height }: NodeProps<CanvasNodeType>) {
  const { setNodes } = useReactFlow<CanvasNodeType>()
  const isReadOnly = useEditorRoomReadOnly()
  const [text, setText] = useState(data.label)
  const [wasEditing, setWasEditing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const shape: NodeShape = data.shape || 'rectangle'
  const color = NODE_COLORS[data.color] || NODE_COLORS.default
  const fontSize: FontSize = data.fontSize || 'md'
  const textAlign: TextAlign = data.textAlign || 'center'
  const borderStyle: BorderStyle = data.borderStyle || 'solid'
  const fillStyle: FillStyle = data.fillStyle || 'solid'
  const roughness: RoughnessLevel = data.roughness ?? 1
  const roundness: EdgeRoundness = data.roundness || 'round'
  const strokeWidth: number = data.strokeWidth || 2
  const strokeColor: string = data.strokeColor || color.stroke
  const opacity = data.opacity !== undefined ? data.opacity : 100
  const locked = Boolean(data.locked)
  const [isEditing, setIsEditing] = useNodeLabelEditing({ id, isReadOnly, locked })
  const shiftHeld = useShiftKeyHeld(selected)

  if (isEditing !== wasEditing) {
    setWasEditing(isEditing)
    if (isEditing) {
      setText(data.label)
    }
  }

  const boxWidth =
    typeof width === 'number' && width > 0 ? width : shape === 'circle' ? 96 : 160
  const boxHeight =
    typeof height === 'number' && height > 0 ? height : shape === 'circle' ? 96 : 76

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
      textareaRef.current.select()
    }
  }, [isEditing])

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (isReadOnly || locked) return
    e.stopPropagation()
    setIsEditing(true)
  }

  const handleBlur = () => {
    setIsEditing(false)
    if (text !== data.label) {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === id) {
            return { ...node, data: { ...node.data, label: text } }
          }
          return node
        })
      )
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.stopPropagation()
      handleBlur()
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      setText(data.label)
      setIsEditing(false)
    }
  }

  const contentStyle = getShapeContentStyle(shape, boxWidth, boxHeight)
  const resolvedFontClass = resolveAdaptiveFontClass(
    shape,
    fontSize,
    data.label || '',
    boxWidth,
    boxHeight
  )
  const canConnectNode = !isReadOnly && !locked
  const sourceHandleClass = cn(
    HANDLE_BASE_CLASS,
    canConnectNode && 'bight-node-handle-arrow',
    'opacity-0 pointer-events-none'
  )
  const legacyTargetHandleClass = '!w-2.5 !h-2.5 !opacity-0 !pointer-events-none'

  return (
    <div
      className="relative w-full h-full group"
      style={{ opacity: opacity / 100 }}
      onDoubleClick={isReadOnly ? undefined : handleDoubleClick}
    >
      {data.diff && (
        <div
          className={cn(
            'absolute -top-3 -right-2 px-1.5 py-0.5 rounded-md text-[10px] font-semibold tracking-wider uppercase select-none shadow-md z-30 pointer-events-none transition-all duration-300 animate-in fade-in zoom-in-90',
            data.diff === 'added'
              ? 'bg-accent-primary-dim text-accent-primary-text border border-accent-primary-text/60'
              : 'bg-bg-elevated text-text-primary border border-border-subtle'
          )}
        >
          {data.diff === 'added' ? '+ New' : 'Updated'}
        </div>
      )}
      <NodeResizer
        isVisible={selected && !isReadOnly && !locked}
        minWidth={48}
        minHeight={40}
        keepAspectRatio={shiftHeld}
        handleClassName="border-accent-primary-text bg-accent-primary"
      />
      {locked && selected && (
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-text-muted uppercase tracking-wider select-none">
          Locked
        </div>
      )}
      <Handle
        id="top-target"
        type="target"
        position={Position.Top}
        isConnectable={false}
        className={legacyTargetHandleClass}
      />
      <Handle
        id="top-source"
        type="source"
        position={Position.Top}
        isConnectable={canConnectNode}
        className={sourceHandleClass}
      />
      <Handle
        id="right-target"
        type="target"
        position={Position.Right}
        isConnectable={false}
        className={legacyTargetHandleClass}
      />
      <Handle
        id="right-source"
        type="source"
        position={Position.Right}
        isConnectable={canConnectNode}
        className={sourceHandleClass}
      />
      <Handle
        id="bottom-target"
        type="target"
        position={Position.Bottom}
        isConnectable={false}
        className={legacyTargetHandleClass}
      />
      <Handle
        id="bottom-source"
        type="source"
        position={Position.Bottom}
        isConnectable={canConnectNode}
        className={sourceHandleClass}
      />
      <Handle
        id="left-target"
        type="target"
        position={Position.Left}
        isConnectable={false}
        className={legacyTargetHandleClass}
      />
      <Handle
        id="left-source"
        type="source"
        position={Position.Left}
        isConnectable={canConnectNode}
        className={sourceHandleClass}
      />

      <div
        className={cn(
          'relative w-full h-full transition-all duration-200 flex items-center justify-center text-center',
          data.diff === 'added' &&
            'ring-2 ring-accent-primary-text/65 ring-offset-2 ring-offset-bg-base rounded-xl',
          data.diff === 'modified' &&
            'ring-2 ring-accent-primary-text/60 ring-offset-2 ring-offset-bg-base rounded-xl'
        )}
      >
        <RoughNodeShape
          id={id}
          shape={shape}
          width={boxWidth}
          height={boxHeight}
          fillColor={color.fill}
          strokeColor={strokeColor}
          fillStyle={fillStyle}
          borderStyle={borderStyle}
          strokeWidth={strokeWidth}
          roughness={roughness}
          roundness={roundness}
          seed={data.seed}
          selected={selected}
        />

        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
          style={contentStyle}
        >
          {isEditing ? (
            <textarea
              ref={textareaRef}
              className={cn(
                'w-full h-full bg-transparent resize-none outline-none border-none p-1',
                resolvedFontClass,
                TEXT_ALIGN_MAP[textAlign],
                'font-medium pointer-events-auto leading-snug'
              )}
              style={{ color: color.text }}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              onMouseDown={(e) => e.stopPropagation()}
            />
          ) : (
            <span
              className={cn(
                resolvedFontClass,
                TEXT_ALIGN_MAP[textAlign],
                'font-medium whitespace-pre-wrap break-words leading-tight line-clamp-5 max-w-full overflow-hidden'
              )}
              style={{ color: color.text }}
            >
              {data.label || <span className="opacity-40 italic">New Node</span>}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export const CanvasNode = React.memo(CanvasNodeComponent)
