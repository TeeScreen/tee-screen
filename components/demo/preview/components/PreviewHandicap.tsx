'use client'

import React, { memo, useState } from 'react'
import { X } from 'lucide-react'
import type { HandicapTeeData } from '../types'
import { resolveAccentButtonColors } from '../utils'

interface PreviewHandicapCalculatorProps {
    handicapData: HandicapTeeData[]
    courseName?: string
    uiColor?: string
    textColor?: string
    onClose: () => void
}

type HoleMode = 'F9' | 'B9' | '18'

export const PreviewHandicapCalculator = memo(function PreviewHandicapCalculator({
    handicapData,
    courseName,
    uiColor = '#333333',
    textColor = 'text-white',
    onClose,
}: PreviewHandicapCalculatorProps) {
    const [handicapInput, setHandicapInput] = useState<string>('')
    const [holes, setHoles] = useState<HoleMode>('18')
    const [rounded, setRounded] = useState<boolean>(true)
    const [allowance, setAllowance] = useState<number>(100)

    const parsedIndex = parseFloat(handicapInput)
    const hasValidIndex =
        handicapInput.trim() !== '' &&
        handicapInput.trim() !== '-' &&
        handicapInput.trim() !== '.' &&
        !Number.isNaN(parsedIndex)

    const getTeeMetrics = (tee: HandicapTeeData) => {
        if (holes === 'F9') {
            return {
                par: Number(tee.frontNinePar) || 0,
                courseRating: Number(tee.frontNineCourseRating) || 0,
                slopeRating: Number(tee.frontNineSlopeRating) || 0,
                isNineHole: true,
            }
        }
        if (holes === 'B9') {
            return {
                par: Number(tee.backNinePar) || 0,
                courseRating: Number(tee.backNineCourseRating) || 0,
                slopeRating: Number(tee.backNineSlopeRating) || 0,
                isNineHole: true,
            }
        }
        return {
            par: Number(tee.par) || 0,
            courseRating: Number(tee.courseRating) || 0,
            slopeRating: Number(tee.slopeRating) || 0,
            isNineHole: false,
        }
    }

    const formatCalculated = (tee: HandicapTeeData) => {
        if (!hasValidIndex) return ''
        const { par, courseRating, slopeRating, isNineHole } = getTeeMetrics(tee)
        if (par <= 0 || slopeRating <= 0 || courseRating <= 0) return '-'

        const effectiveIndex = isNineHole ? parsedIndex / 2 : parsedIndex
        const base = effectiveIndex * (slopeRating / 113) + (courseRating - par)
        const allowed = base * (allowance / 100)

        return rounded ? String(Math.round(allowed)) : allowed.toFixed(2)
    }

    const {
        bgColor: activeBgColor,
        textClass: activeTextClass,
        isLight: isLightUiColor,
    } = resolveAccentButtonColors(uiColor, textColor)

    const getSelectedButtonStyle = (active: boolean): React.CSSProperties | undefined =>
        active
            ? {
                  backgroundColor: activeBgColor,
                  borderColor: isLightUiColor ? '#525252' : activeBgColor,
              }
            : undefined

    return (
        <div
            className="w-full max-h-full bg-white rounded-[2.2vh] shadow-2xl flex flex-col p-[2vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <h2 className="text-[2.4vh] font-bold text-black leading-tight">
                        Handicap Calculator
                    </h2>
                    {courseName && (
                        <p className="text-[1.65vh] font-medium text-neutral-600 leading-tight mt-[0.2vh] truncate">
                            {courseName}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Close Handicap Calculator"
                    onClick={onClose}
                    className="w-[3.4vh] h-[3.4vh] rounded-[0.6vh] bg-[#C4C4C4] hover:bg-[#B2B2B2] border border-neutral-400 flex items-center justify-center text-neutral-700 shrink-0 transition cursor-pointer"
                >
                    <X className="w-[2.1vh] h-[2.1vh] stroke-[2.5]" />
                </button>
            </div>

            {/* Hole Selection */}
            <div className="grid grid-cols-3 gap-[0.4vh] mt-[1vh] shrink-0">
                {(
                    [
                        { id: 'F9', label: 'Front 9' },
                        { id: 'B9', label: 'Back 9' },
                        { id: '18', label: '18 Holes' },
                    ] as const
                ).map((item) => {
                    const active = holes === item.id

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setHoles(item.id)}
                            style={getSelectedButtonStyle(active)}
                            className={`py-[0.55vh] rounded-[0.7vh] border text-[1.5vh] font-medium transition cursor-pointer ${
                                active
                                    ? `${activeTextClass} ${isLightUiColor ? 'font-semibold ring-1 ring-black/30' : ''}`
                                    : 'bg-white text-black border-neutral-500 hover:bg-neutral-50'
                            }`}
                        >
                            {item.label}
                        </button>
                    )
                })}
            </div>

            {/* Handicap Index Input */}
            <div className="flex flex-col items-center mt-[1.1vh] shrink-0">
                <label className="text-[1.5vh] font-medium text-black text-center mb-[0.5vh]">
                    Enter your Handicap Index
                    <sup className="text-[0.95vh] ml-[0.1vh]">®</sup>
                </label>

                <input
                    type="text"
                    inputMode="decimal"
                    maxLength={6}
                    placeholder="0.00"
                    value={handicapInput}
                    onChange={(e) => {
                        const v = e.target.value
                        if (/^-?\d*\.?\d*$/.test(v)) {
                            setHandicapInput(v)
                        }
                    }}
                    className="w-[62%] h-[4.4vh] rounded-[0.7vh] border border-neutral-500 bg-white text-center text-[2.3vh] text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400"
                />
            </div>

            {/* Handicap Allowance */}
            <div className="flex items-center justify-center gap-[0.7vh] mt-[1.1vh] shrink-0">
                <span className="text-[1.4vh] font-medium text-black mr-[0.3vh]">
                    Handicap Allowance
                </span>

                <button
                    type="button"
                    aria-label="Decrease allowance"
                    onClick={() => setAllowance((a) => Math.max(0, a - 5))}
                    className="w-[3vh] h-[3vh] rounded-[0.5vh] bg-[#D9D9D9] hover:bg-[#CACACA] text-neutral-700 font-bold text-[1.8vh] flex items-center justify-center transition cursor-pointer"
                >
                    -
                </button>

                <button
                    type="button"
                    aria-label="Increase allowance"
                    onClick={() => setAllowance((a) => Math.min(200, a + 5))}
                    className="w-[3vh] h-[3vh] rounded-[0.5vh] bg-[#D9D9D9] hover:bg-[#CACACA] text-neutral-700 font-bold text-[1.8vh] flex items-center justify-center transition cursor-pointer"
                >
                    +
                </button>

                <input
                    type="number"
                    min={0}
                    max={200}
                    value={allowance}
                    onChange={(e) => {
                        const val = parseInt(e.target.value, 10)
                        if (Number.isNaN(val)) {
                            setAllowance(0)
                        } else {
                            setAllowance(Math.min(200, Math.max(0, val)))
                        }
                    }}
                    className="w-[5.5vh] h-[3vh] rounded-[0.6vh] border border-neutral-500 bg-white text-center text-[1.45vh] font-medium text-black focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />

                <span className="text-[1.45vh] font-medium text-black">%</span>
            </div>

            {/* Rounded / Unrounded */}
            <div className="grid grid-cols-2 gap-[0.5vh] mt-[1vh] shrink-0">
                <button
                    type="button"
                    onClick={() => setRounded(true)}
                    style={getSelectedButtonStyle(rounded)}
                    className={`py-[0.5vh] rounded-[0.7vh] border text-[1.5vh] font-medium transition cursor-pointer ${
                        rounded
                            ? `${activeTextClass} ${isLightUiColor ? 'font-semibold ring-1 ring-black/30' : ''}`
                            : 'bg-white text-black border-neutral-500 hover:bg-neutral-50'
                    }`}
                >
                    Rounded
                </button>

                <button
                    type="button"
                    onClick={() => setRounded(false)}
                    style={getSelectedButtonStyle(!rounded)}
                    className={`py-[0.5vh] rounded-[0.7vh] border text-[1.5vh] font-medium transition cursor-pointer ${
                        !rounded
                            ? `${activeTextClass} ${isLightUiColor ? 'font-semibold ring-1 ring-black/30' : ''}`
                            : 'bg-white text-black border-neutral-500 hover:bg-neutral-50'
                    }`}
                >
                    Unrounded
                </button>
            </div>

            {/* Table Header */}
            <div className="bg-[#333333] text-white rounded-[0.7vh] px-[0.8vh] py-[0.5vh] grid grid-cols-[1.05fr_1fr_0.65fr_1.1fr_1.1fr_1.1fr] items-center text-center text-[1.1vh] font-semibold leading-tight mt-[1.1vh] shrink-0">
                <span>Tee</span>
                <span>Gender</span>
                <span>Par</span>
                <span>
                    Course
                    <br />
                    Rating
                </span>
                <span>
                    Slope
                    <br />
                    Rating
                </span>
                <span>Calculated</span>
            </div>

            {/* Table Rows */}
            <div className="flex-1 overflow-y-auto mt-[0.55vh] space-y-[0.5vh] min-h-0 scrollbar-hide">
                {handicapData.map((tee, idx) => {
                    const { par, courseRating, slopeRating } = getTeeMetrics(tee)
                    const calculated = formatCalculated(tee)

                    return (
                        <div
                            key={`${tee.displayedName}-${tee.gender}-${idx}`}
                            className="bg-[#E6E6E6] rounded-full px-[0.8vh] py-[0.55vh] grid grid-cols-[1.05fr_1fr_0.65fr_1.1fr_1.1fr_1.1fr] items-center text-center text-[1.1vh] text-neutral-800"
                        >
                            <span className="truncate px-[0.2vh]">{tee.displayedName}</span>
                            <span className="truncate px-[0.2vh]">{tee.gender}</span>
                            <span>{par}</span>
                            <span>{courseRating.toFixed(1)}</span>
                            <span>{slopeRating}</span>
                            <span className="font-bold text-black">{calculated}</span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
})
