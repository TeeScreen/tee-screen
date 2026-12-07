'use client'

import React, { memo, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { resolveAccentButtonColors } from '../utils'

interface PreviewCheckInProps {
    clubName?: string
    uiColor?: string
    textColor?: string
    onClose: () => void
}

function getInitialMinutes(): number {
    const now = new Date()
    return now.getHours() * 60 + now.getMinutes()
}

function formatMinutes(totalMinutes: number): string {
    const normalized = ((totalMinutes % 1440) + 1440) % 1440
    const hours = Math.floor(normalized / 60)
    const mins = normalized % 60
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

export const PreviewCheckIn = memo(function PreviewCheckIn({
    clubName,
    uiColor = '#333333',
    textColor = 'text-white',
    onClose,
}: PreviewCheckInProps) {
    const [firstName, setFirstName] = useState('')
    const [surname, setSurname] = useState('')
    const [teeMinutes, setTeeMinutes] = useState<number>(getInitialMinutes)
    const [error, setError] = useState<string | null>(null)
    const [checkedInPlayer, setCheckedInPlayer] = useState<{
        name: string
        time: string
    } | null>(null)

    const {
        bgColor: buttonBgColor,
        textClass: buttonTextClass,
        isLight: isLightAccent,
    } = resolveAccentButtonColors(uiColor, textColor)
    const isLightUiColor = textColor === 'text-black'
    const formattedTime = formatMinutes(teeMinutes)

    const adjustTime = (deltaMinutes: number) => {
        setTeeMinutes((prev) => ((prev + deltaMinutes) % 1440 + 1440) % 1440)
    }

    const handleCheckIn = (e: React.FormEvent) => {
        e.preventDefault()
        if (!firstName.trim() || !surname.trim()) {
            setError('Please enter both your first name and surname.')
            return
        }
        setError(null)
        setCheckedInPlayer({
            name: `${firstName.trim()} ${surname.trim()}`,
            time: formattedTime,
        })
    }

    const handleReset = () => {
        setFirstName('')
        setSurname('')
        setTeeMinutes(getInitialMinutes())
        setError(null)
        setCheckedInPlayer(null)
    }

    return (
        <div
            className="w-full max-h-full bg-white rounded-[2.2vh] shadow-2xl flex flex-col p-[2.2vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <h2 className="text-[2.45vh] font-bold text-black leading-tight">
                        Check in to Tee Time
                    </h2>
                    {clubName && (
                        <p
                            className="text-[1.65vh] font-semibold leading-tight mt-[0.25vh] truncate"
                            style={{ color: isLightUiColor ? '#404040' : uiColor }}
                        >
                            {clubName}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Close Check In"
                    onClick={onClose}
                    className="w-[3.4vh] h-[3.4vh] rounded-[0.6vh] bg-[#C4C4C4] hover:bg-[#B2B2B2] border border-neutral-400 flex items-center justify-center text-neutral-700 shrink-0 transition cursor-pointer"
                >
                    <X className="w-[2.1vh] h-[2.1vh] stroke-[2.5]" />
                </button>
            </div>

            {checkedInPlayer ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-[3vh] gap-[1.6vh]">
                    <CheckCircle2
                        className="w-[6vh] h-[6vh]"
                        style={{ color: isLightUiColor ? '#16a34a' : uiColor }}
                    />
                    <div>
                        <h3 className="text-[2.2vh] font-bold text-black">
                            Check In Confirmed
                        </h3>
                        <p className="text-[1.45vh] text-neutral-700 mt-[0.5vh]">
                            {checkedInPlayer.name} — {checkedInPlayer.time}
                        </p>
                    </div>

                    <div className="flex items-center gap-[1vh] mt-[1.2vh] w-[92%]">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="flex-1 h-[4.4vh] rounded-[0.9vh] border border-neutral-400 bg-white hover:bg-neutral-50 text-black font-semibold text-[1.35vh] transition cursor-pointer"
                        >
                            Check In Another
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                backgroundColor: buttonBgColor,
                                borderColor: isLightAccent ? '#525252' : buttonBgColor,
                            }}
                            className={`flex-1 h-[4.4vh] rounded-[0.9vh] border font-semibold text-[1.35vh] transition cursor-pointer hover:brightness-95 ${buttonTextClass}`}
                        >
                            Done
                        </button>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleCheckIn} className="flex flex-col flex-1">
                    {/* Notice text */}
                    <p className="text-[1.25vh] text-neutral-800 leading-snug mt-[1.2vh]">
                        Before checking in, please ensure you have already booked and
                        purchased a tee off time from this clubs official booking system.
                    </p>

                    {/* Name inputs */}
                    <div className="mt-[2.4vh] flex flex-col items-center">
                        <label className="text-[1.5vh] font-medium text-black text-center mb-[0.9vh]">
                            Enter your name
                        </label>

                        <div className="grid grid-cols-2 gap-[1vh] w-[82%]">
                            <input
                                type="text"
                                placeholder="First Name"
                                value={firstName}
                                onChange={(e) => {
                                    setFirstName(e.target.value)
                                    if (error) setError(null)
                                }}
                                className="h-[3.8vh] rounded-[0.8vh] border border-neutral-200 bg-white px-[1.2vh] text-[1.35vh] text-black placeholder:text-neutral-400 placeholder:italic focus:outline-none focus:ring-2 focus:ring-neutral-300"
                            />
                            <input
                                type="text"
                                placeholder="Surname"
                                value={surname}
                                onChange={(e) => {
                                    setSurname(e.target.value)
                                    if (error) setError(null)
                                }}
                                className="h-[3.8vh] rounded-[0.8vh] border border-neutral-200 bg-white px-[1.2vh] text-[1.35vh] text-black placeholder:text-neutral-400 placeholder:italic focus:outline-none focus:ring-2 focus:ring-neutral-300"
                            />
                        </div>
                    </div>

                    {/* Tee time stepper */}
                    <div className="mt-[2.4vh] flex flex-col items-center">
                        <label className="text-[1.5vh] font-medium text-black text-center mb-[1vh]">
                            Select your Tee Time
                        </label>

                        <div className="flex items-center justify-center gap-[0.75vh]">
                            <button
                                type="button"
                                onClick={() => adjustTime(-10)}
                                className="h-[3.6vh] px-[0.85vh] rounded-[0.6vh] bg-[#A3A3A3] hover:bg-[#8E8E8E] active:scale-95 text-black font-normal text-[1.85vh] flex items-center justify-center transition cursor-pointer"
                            >
                                -10
                            </button>
                            <button
                                type="button"
                                onClick={() => adjustTime(-1)}
                                className="h-[3.6vh] px-[0.95vh] rounded-[0.6vh] bg-[#A3A3A3] hover:bg-[#8E8E8E] active:scale-95 text-black font-normal text-[1.85vh] flex items-center justify-center transition cursor-pointer"
                            >
                                -1
                            </button>

                            <span className="text-[2.6vh] font-normal text-neutral-800 tabular-nums px-[0.8vh] min-w-[8vh] text-center select-none">
                                {formattedTime}
                            </span>

                            <button
                                type="button"
                                onClick={() => adjustTime(1)}
                                className="h-[3.6vh] px-[0.85vh] rounded-[0.6vh] bg-[#A3A3A3] hover:bg-[#8E8E8E] active:scale-95 text-black font-normal text-[1.85vh] flex items-center justify-center transition cursor-pointer"
                            >
                                +1
                            </button>
                            <button
                                type="button"
                                onClick={() => adjustTime(10)}
                                className="h-[3.6vh] px-[0.75vh] rounded-[0.6vh] bg-[#A3A3A3] hover:bg-[#8E8E8E] active:scale-95 text-black font-normal text-[1.85vh] flex items-center justify-center transition cursor-pointer"
                            >
                                +10
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="text-[1.15vh] text-red-600 text-center mt-[1.2vh]">
                            {error}
                        </p>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        style={{
                            backgroundColor: buttonBgColor,
                            borderColor: isLightAccent ? '#525252' : buttonBgColor,
                        }}
                        className={`w-[92%] mx-auto h-[4.6vh] rounded-[0.9vh] mt-[2.4vh] font-semibold text-[1.5vh] uppercase tracking-wider hover:brightness-95 active:scale-[0.99] transition cursor-pointer ${
                            isLightAccent ? 'border' : ''
                        } ${buttonTextClass}`}
                    >
                        CHECK IN
                    </button>

                    <p className="text-[1vh] italic text-neutral-700 text-center mt-[0.9vh]">
                        Please check your details are correct before checking in.
                    </p>
                </form>
            )}
        </div>
    )
})
