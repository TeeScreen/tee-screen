'use client'

import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet-rotate'
import L from 'leaflet'
import { ChevronLeft, X } from 'lucide-react'
import type { Colour, GolfHole, TeeSettings } from '../types'

interface PreviewGolfMapProps {
    golfHole: GolfHole | null
    teeData: TeeSettings | null
    uiColor?: string
    textColor?: string
    onClose: () => void
    onBackToGuide?: () => void
}

type FocusMode = 'full' | 'tee' | 'green'

const DEFAULT_TEES: TeeSettings = {
    TeeColourWhite: { r: 255, g: 255, b: 255, a: 255 },
    TeeColourYellow: { r: 255, g: 232, b: 0, a: 255 },
    TeeColourRed: { r: 255, g: 0, b: 0, a: 255 },
}

function isValidCoord(pt?: { x?: number; y?: number } | null): pt is { x: number; y: number } {
    return (
        Boolean(pt) &&
        typeof pt?.x === 'number' &&
        typeof pt?.y === 'number' &&
        !Number.isNaN(pt.x) &&
        !Number.isNaN(pt.y) &&
        (pt.x !== 0 || pt.y !== 0)
    )
}

function MapController({
    center,
    zoom,
    bearing,
}: {
    center: [number, number]
    zoom: number
    bearing: number
}) {
    const map = useMap()

    useEffect(() => {
        map.invalidateSize()
    }, [map])

    useEffect(() => {
        map.setView(center, zoom, { animate: true })
        const rotatableMap = map as L.Map & { setBearing?: (deg: number) => void }
        rotatableMap.setBearing?.(bearing)
    }, [map, center, zoom, bearing])

    return null
}

export default function PreviewGolfMap({
    golfHole,
    teeData,
    uiColor = '#ffffff',
    textColor = 'text-black',
    onClose,
    onBackToGuide,
}: PreviewGolfMapProps) {
    const [focusMode, setFocusMode] = useState<FocusMode>('full')

    const safeTees: TeeSettings = {
        TeeColourWhite: teeData?.TeeColourWhite ?? DEFAULT_TEES.TeeColourWhite,
        TeeColourYellow: teeData?.TeeColourYellow ?? DEFAULT_TEES.TeeColourYellow,
        TeeColourRed: teeData?.TeeColourRed ?? DEFAULT_TEES.TeeColourRed,
    }

    const bearing = useMemo(() => {
        if (!golfHole) return 0
        const { holePointLatLong, whiteTeePointLatLong } = golfHole
        if (!isValidCoord(whiteTeePointLatLong) || !isValidCoord(holePointLatLong)) return 0

        const midLatRad =
            ((whiteTeePointLatLong.x + holePointLatLong.x) / 2) * (Math.PI / 180)
        const dx = holePointLatLong.x - whiteTeePointLatLong.x
        const dy = (holePointLatLong.y - whiteTeePointLatLong.y) * Math.cos(midLatRad)
        if (dx === 0 && dy === 0) return 0

        const angle = Math.atan2(dy, dx) * (180 / Math.PI)
        return -angle
    }, [golfHole])

    const fullView = useMemo(() => {
        if (!golfHole) {
            return { center: [0, 0] as [number, number], zoom: 17 }
        }

        const { holePointLatLong, whiteTeePointLatLong } = golfHole
        const hasHole = isValidCoord(holePointLatLong)
        const hasTee = isValidCoord(whiteTeePointLatLong)

        if (!hasHole && !hasTee) {
            return { center: [0, 0] as [number, number], zoom: 17 }
        }
        if (hasHole && !hasTee) {
            return { center: [holePointLatLong.x, holePointLatLong.y] as [number, number], zoom: 17 }
        }
        if (!hasHole && hasTee) {
            return { center: [whiteTeePointLatLong.x, whiteTeePointLatLong.y] as [number, number], zoom: 17 }
        }

        const R = 6371000
        const toRad = (v: number) => (v * Math.PI) / 180
        const lat1 = whiteTeePointLatLong.x
        const lon1 = whiteTeePointLatLong.y
        const lat2 = holePointLatLong.x
        const lon2 = holePointLatLong.y

        const dLat = toRad(lat2 - lat1)
        const dLon = toRad(lon2 - lon1)
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
        const distanceMeters = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

        const viewportMeters = Math.max(distanceMeters, 10) * 0.85
        const rawZoom = Math.log2(40075000 / viewportMeters)
        const zoom = distanceMeters < 10 ? 17 : Math.min(Math.max(rawZoom, 15), 18.5)

        // Shift center slightly toward the tee so tee markers sit comfortably above the bottom card
        const centerLat = lat1 + 0.38 * (lat2 - lat1)
        const centerLon = lon1 + 0.38 * (lon2 - lon1)

        return { center: [centerLat, centerLon] as [number, number], zoom }
    }, [golfHole])

    const teeCenter = useMemo((): [number, number] => {
        if (!golfHole) return fullView.center
        const pts = [
            golfHole.whiteTeePointLatLong,
            golfHole.yellowTeePointLatLong,
            golfHole.redTeePointLatLong,
        ].filter(isValidCoord)

        if (pts.length === 0) return fullView.center
        const avgLat = pts.reduce((sum, p) => sum + p.x, 0) / pts.length
        const avgLon = pts.reduce((sum, p) => sum + p.y, 0) / pts.length
        return [avgLat, avgLon]
    }, [golfHole, fullView.center])

    const activeView = useMemo(() => {
        if (focusMode === 'green' && golfHole && isValidCoord(golfHole.holePointLatLong)) {
            return {
                center: [golfHole.holePointLatLong.x, golfHole.holePointLatLong.y] as [number, number],
                zoom: 18.5,
            }
        }
        if (focusMode === 'tee') {
            return {
                center: teeCenter,
                zoom: 18.5,
            }
        }
        return fullView
    }, [focusMode, golfHole, teeCenter, fullView])

    if (!golfHole || !teeData) return null

    const {
        holeNumber,
        holePointLatLong,
        whiteTeePointLatLong,
        yellowTeePointLatLong,
        redTeePointLatLong,
        whiteYardsToHole,
        yellowYardsToHole,
        redYardsToHole,
        parNumber,
        siNumber,
    } = golfHole

    const toCssRgba = (c: Colour) => `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a / 255})`

    const flagIcon = L.divIcon({
        className: '',
        html: `
            <svg width="26" height="32" viewBox="0 0 26 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 1px 2px rgba(0,0,0,0.8));">
                <rect x="4" y="2" width="2" height="27" rx="1" fill="#FFFFFF"/>
                <ellipse cx="5" cy="29.5" rx="3" ry="1.3" fill="#FFFFFF" fill-opacity="0.9"/>
                <path d="M6 3C10 2.5 14 5.5 19 4C17.5 6.8 17.5 9.2 19 12C14 13.5 10 10.5 6 11V3Z" fill="#FFFFFF"/>
            </svg>
        `,
        iconSize: [26, 32],
        iconAnchor: [5, 29],
    })

    const golferIcon = (rgba: Colour) => {
        const fill = toCssRgba(rgba)
        return L.divIcon({
            className: '',
            html: `
                <svg width="22" height="28" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 1px 2px rgba(0,0,0,0.85));">
                    <circle cx="12.5" cy="5.5" r="2.2" fill="${fill}" />
                    <path d="M12.5 8.5C10.8 8.5 9.6 9.8 9.2 11.4L7.2 15.2C6.9 15.8 7.3 16.5 8 16.5H9.2L10.3 13.5L9.8 18.2L7.5 25.5C7.3 26.2 7.8 26.8 8.5 26.8C9 26.8 9.5 26.5 9.7 26L11.8 19.8L14.2 26C14.4 26.5 14.9 26.8 15.4 26.8C16.1 26.8 16.6 26.2 16.4 25.5L14 18.2L13.8 12.2L16.5 10.4L19.8 5.2C20.1 4.7 19.9 4.1 19.4 3.8C18.9 3.5 18.3 3.7 18 4.2L15.1 8.8L12.5 8.5Z" fill="${fill}" />
                </svg>
            `,
            iconSize: [22, 28],
            iconAnchor: [11, 25],
        })
    }

    const satelliteTiles =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'

    const teeRows = [
        { key: 'white', colour: safeTees.TeeColourWhite, yards: whiteYardsToHole },
        { key: 'yellow', colour: safeTees.TeeColourYellow, yards: yellowYardsToHole },
        { key: 'red', colour: safeTees.TeeColourRed, yards: redYardsToHole },
    ]

    return (
        <div className="relative w-full h-full bg-black overflow-hidden">
            {/* Close button */}
            <button
                type="button"
                aria-label="Close Hole Map"
                onClick={onClose}
                className="absolute top-[1.5vh] right-[1.5vh] w-[3.8vh] h-[3.8vh] rounded-[0.7vh] bg-[#D6D6D2]/95 hover:bg-[#C6C6C1] shadow-md flex items-center justify-center text-neutral-700 z-[1000] transition cursor-pointer"
            >
                <X className="w-[2.2vh] h-[2.2vh] stroke-[2.5]" />
            </button>

            {/* Interactive Map */}
            <MapContainer
                center={activeView.center}
                zoom={activeView.zoom}
                maxZoom={19}
                zoomControl={false}
                attributionControl={false}
                className="w-full h-full"
                rotate={true}
                rotateControl={false}
                bearing={bearing}
            >
                <MapController
                    center={activeView.center}
                    zoom={activeView.zoom}
                    bearing={bearing}
                />

                <TileLayer url={satelliteTiles} maxZoom={19} />

                {isValidCoord(holePointLatLong) && (
                    <Marker
                        position={[holePointLatLong.x, holePointLatLong.y]}
                        icon={flagIcon}
                        interactive={false}
                    />
                )}

                {isValidCoord(whiteTeePointLatLong) && (
                    <Marker
                        position={[whiteTeePointLatLong.x, whiteTeePointLatLong.y]}
                        icon={golferIcon(safeTees.TeeColourWhite)}
                        interactive={false}
                    />
                )}

                {isValidCoord(yellowTeePointLatLong) && (
                    <Marker
                        position={[yellowTeePointLatLong.x, yellowTeePointLatLong.y]}
                        icon={golferIcon(safeTees.TeeColourYellow)}
                        interactive={false}
                    />
                )}

                {isValidCoord(redTeePointLatLong) && (
                    <Marker
                        position={[redTeePointLatLong.x, redTeePointLatLong.y]}
                        icon={golferIcon(safeTees.TeeColourRed)}
                        interactive={false}
                    />
                )}
            </MapContainer>

            {/* Bottom Floating Hole Card */}
            <div
                style={{ backgroundColor: uiColor }}
                className={`absolute bottom-[2%] left-[3%] right-[3%] z-[1000] rounded-[2vh] shadow-xl px-[1.6vh] py-[1.2vh] flex items-center justify-between gap-[1vh] ${textColor}`}
            >
                {/* Left: Hole Number + Par / SI */}
                <div className="flex items-center gap-[1vh] shrink-0">
                    <span className="text-[4.6vh] font-bold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]">
                        {holeNumber}
                    </span>
                    <div className="flex flex-col justify-center leading-tight">
                        <span className="text-[1.35vh] font-bold uppercase">
                            PAR {parNumber}
                        </span>
                        <span className="text-[1.35vh] font-bold uppercase">
                            S.I {siNumber}
                        </span>
                    </div>
                </div>

                {/* Middle: Tee Yardages */}
                <div className="flex flex-col gap-[0.55vh]">
                    {teeRows.map((row) => (
                        <div key={row.key} className="flex items-center gap-[0.8vh]">
                            <span
                                className={`w-[5vh] h-[1.2vh] rounded-[0.35vh] border shadow-xs shrink-0 ${
                                    textColor === 'text-white' ? 'border-white/25' : 'border-black/15'
                                }`}
                                style={{ backgroundColor: toCssRgba(row.colour) }}
                            />
                            <span className="text-[1.4vh] font-bold whitespace-nowrap leading-none">
                                {row.yards} Yds
                            </span>
                        </div>
                    ))}
                </div>

                {/* Right: Action Buttons (<, Tee View, Green View) */}
                <div className="flex items-center gap-[0.65vh] shrink-0">
                    <button
                        type="button"
                        aria-label="Back to Hole Guide"
                        onClick={onBackToGuide ?? onClose}
                        className="w-[4.2vh] h-[4.2vh] rounded-[0.8vh] bg-[#D4D4D0] hover:bg-[#C6C6C2] active:scale-95 transition flex items-center justify-center text-neutral-700 cursor-pointer"
                    >
                        <ChevronLeft className="w-[2.2vh] h-[2.2vh]" />
                    </button>

                    <button
                        type="button"
                        aria-label="Focus Tees"
                        onClick={() =>
                            setFocusMode((prev) => (prev === 'tee' ? 'full' : 'tee'))
                        }
                        className={`w-[4.2vh] h-[4.2vh] rounded-[0.8vh] active:scale-95 transition flex items-center justify-center cursor-pointer ${
                            focusMode === 'tee'
                                ? 'bg-[#B0B0AA] ring-2 ring-neutral-500'
                                : 'bg-[#D4D4D0] hover:bg-[#C6C6C2]'
                        }`}
                    >
                        <svg
                            viewBox="0 0 24 30"
                            className="w-[2.4vh] h-[2.8vh] text-white"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <circle cx="12.5" cy="5.5" r="2.2" />
                            <path d="M12.5 8.5C10.8 8.5 9.6 9.8 9.2 11.4L7.2 15.2C6.9 15.8 7.3 16.5 8 16.5H9.2L10.3 13.5L9.8 18.2L7.5 25.5C7.3 26.2 7.8 26.8 8.5 26.8C9 26.8 9.5 26.5 9.7 26L11.8 19.8L14.2 26C14.4 26.5 14.9 26.8 15.4 26.8C16.1 26.8 16.6 26.2 16.4 25.5L14 18.2L13.8 12.2L16.5 10.4L19.8 5.2C20.1 4.7 19.9 4.1 19.4 3.8C18.9 3.5 18.3 3.7 18 4.2L15.1 8.8L12.5 8.5Z" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        aria-label="Focus Green"
                        onClick={() =>
                            setFocusMode((prev) => (prev === 'green' ? 'full' : 'green'))
                        }
                        className={`w-[4.2vh] h-[4.2vh] rounded-[0.8vh] active:scale-95 transition flex items-center justify-center cursor-pointer ${
                            focusMode === 'green'
                                ? 'bg-[#B0B0AA] ring-2 ring-neutral-500'
                                : 'bg-[#D4D4D0] hover:bg-[#C6C6C2]'
                        }`}
                    >
                        <svg
                            viewBox="0 0 28 28"
                            className="w-[2.4vh] h-[2.4vh] text-neutral-700"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            <ellipse cx="14" cy="22" rx="7.5" ry="2.6" />
                            <rect x="12.5" y="4" width="2" height="17" rx="0.8" />
                            <path d="M14.5 4.5L23 8L14.5 11.5V4.5Z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}
