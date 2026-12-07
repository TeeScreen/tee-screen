'use client'

import React, { memo } from 'react'
import { ChevronRight } from 'lucide-react'

interface PreviewGolfCourseProps {
    isGolfClub: boolean
    hideHolesOnScreen: boolean
    holeCount?: number
    uiColor: string
    textColor: string
    font?: string
    onOpenHoleGuide: () => void
}

export const PreviewGolfCourse = memo(function PreviewGolfCourse({
    isGolfClub,
    hideHolesOnScreen,
    holeCount = 18,
    uiColor,
    textColor,
    font = '',
    onOpenHoleGuide,
}: PreviewGolfCourseProps) {
    if (!isGolfClub || hideHolesOnScreen) {
        return null
    }

    const displayMax = holeCount > 0 ? holeCount : 18
    const isDarkBg = textColor === 'text-white'

    return (
        <button
            type="button"
            onClick={onOpenHoleGuide}
            style={{ backgroundColor: uiColor }}
            className={`
                absolute top-[11.5%] left-[1.8vh] z-20
                w-[45%] h-[4.8vh] px-[1.2vh]
                ${textColor} hover:brightness-95 active:scale-[0.98] transition
                rounded-[1vh] shadow-md
                flex items-center gap-[1vh] text-left cursor-pointer
            `}
        >
            {/* Golf hole & flag icon */}
            <svg
                viewBox="0 0 40 36"
                className="w-[3.2vh] h-[2.9vh] shrink-0"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <ellipse cx="18" cy="27" rx="14" ry="6.5" fill="currentColor" />
                <ellipse
                    cx="18"
                    cy="27"
                    rx="3.2"
                    ry="1.5"
                    fill={isDarkBg ? 'black' : 'white'}
                    fillOpacity={isDarkBg ? 0.35 : 0.45}
                />
                <rect x="16.5" y="4" width="3" height="23" rx="1" fill="currentColor" />
                <path d="M19.5 4.5L34 10L19.5 15.5V4.5Z" fill="currentColor" />
            </svg>

            <div className="flex flex-col justify-center min-w-0 flex-1">
                <span className={`${font} text-[1.55vh] font-bold leading-tight truncate`}>
                    Hole Guide
                </span>
                <span className={`${font} text-[0.95vh] font-normal opacity-80 leading-tight truncate`}>
                    Holes 1 - {displayMax}
                </span>
            </div>

            <ChevronRight className="w-[1.8vh] h-[1.8vh] shrink-0" />
        </button>
    )
})
