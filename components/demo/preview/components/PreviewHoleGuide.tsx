'use client'

import React, { memo } from 'react'
import { X } from 'lucide-react'
import type { GolfHole } from '../types'

interface PreviewHoleGuideProps {
    holes: GolfHole[]
    onSelectHole: (holeNumber: number) => void
    onClose: () => void
}

export const PreviewHoleGuide = memo(function PreviewHoleGuide({
    holes,
    onSelectHole,
    onClose,
}: PreviewHoleGuideProps) {
    const sortedHoles = [...(holes ?? [])].sort((a, b) => a.holeNumber - b.holeNumber)
    const frontNine = sortedHoles.filter((h) => h.holeNumber >= 1 && h.holeNumber <= 9)
    const backNine = sortedHoles.filter((h) => h.holeNumber >= 10 && h.holeNumber <= 18)

    const renderHoleCard = (hole: GolfHole) => (
        <button
            key={hole.holeNumber}
            type="button"
            onClick={() => onSelectHole(hole.holeNumber)}
            className="bg-[#F2F2EF] hover:bg-[#E6E6E1] active:scale-95 transition rounded-[0.8vh] py-[1.1vh] px-[0.2vh] flex flex-col items-center justify-center gap-[0.5vh] cursor-pointer"
        >
            <span className="text-[2.3vh] font-medium text-black leading-none">
                {hole.holeNumber}
            </span>
            <span className="text-[1vh] font-normal text-neutral-700 leading-none whitespace-nowrap">
                Par {hole.parNumber || 4}
            </span>
        </button>
    )

    return (
        <div
            className="w-full bg-white rounded-t-[2.5vh] px-[2vh] pt-[2vh] pb-[2.2vh] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-[1.6vh]">
                <h2 className="text-[2.6vh] font-bold text-black leading-none">
                    Hole Guide
                </h2>
                <button
                    type="button"
                    aria-label="Close Hole Guide"
                    onClick={onClose}
                    className="w-[3.6vh] h-[3.6vh] rounded-[0.8vh] bg-[#EBEBE7] hover:bg-[#DFDFDA] flex items-center justify-center text-neutral-700 transition cursor-pointer"
                >
                    <X className="w-[2.1vh] h-[2.1vh] stroke-[2.5]" />
                </button>
            </div>

            {/* Front Nine */}
            {frontNine.length > 0 && (
                <div>
                    <p className="text-[1.25vh] font-semibold tracking-wide text-neutral-500 uppercase mb-[0.8vh]">
                        FRONT NINE - OUT
                    </p>
                    <div className="grid grid-cols-9 gap-[0.5vh]">
                        {frontNine.map(renderHoleCard)}
                    </div>
                </div>
            )}

            {/* Back Nine */}
            {backNine.length > 0 && (
                <div className="mt-[1.8vh]">
                    <p className="text-[1.25vh] font-semibold tracking-wide text-neutral-500 uppercase mb-[0.8vh]">
                        BACK NINE - IN
                    </p>
                    <div className="grid grid-cols-9 gap-[0.5vh]">
                        {backNine.map(renderHoleCard)}
                    </div>
                </div>
            )}

            {/* Footer prompt */}
            <p className="text-center text-[1.2vh] text-neutral-600 mt-[1.8vh]">
                Tap a hole for the layout, yardages and interactive map
            </p>
        </div>
    )
})
