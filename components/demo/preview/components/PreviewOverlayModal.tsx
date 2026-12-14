'use client'

import React, {memo} from 'react'
import Image from 'next/image'
import type {OverlayContent} from '../types'
import dynamic from "next/dynamic";
import {PreviewHandicapCalculator} from "@/components/demo/preview/components/PreviewHandicap";
import {PreviewHoleGuide} from "@/components/demo/preview/components/PreviewHoleGuide";
import {PreviewCheckIn} from "@/components/demo/preview/components/PreviewCheckIn";

const PreviewGolfMap = dynamic(() => import("./PreviewGolfMap"), {
    ssr: false,
    loading: () => <div className="p-6">Loading map…</div>,
});

interface PreviewOverlayModalProps {
    overlayContent: OverlayContent | null
    uiColor?: string
    textColor?: string
    onClose: () => void
    onClearScreensaver: () => void
    onSelectHole?: (holeNumber: number) => void
    onBackToGuide?: () => void
}

export const PreviewOverlayModal = memo(function PreviewOverlayModal({
                                                                         overlayContent,
                                                                         uiColor,
                                                                         textColor,
                                                                         onClose,
                                                                         onClearScreensaver,
                                                                         onSelectHole,
                                                                         onBackToGuide,
                                                                     }: PreviewOverlayModalProps) {
    if (!overlayContent) return null

    const getSafeUrl = (url: string) => {
        // If it's a YouTube watch URL, convert it to embed
        const ytMatch = url.match(/v=([^&]+)/);
        if (ytMatch) {
            return `https://www.youtube.com/embed/${ytMatch[1]}`;
        }

        return url; // fallback for other URLs
    };

    const requiresProxy = (url: string) => {
        try {
            const hostname = new URL(url).hostname.toLowerCase();

            const proxyDomains = [
                "www.thebelfry.com",
                "https://www.thebelfry.com",
                "www.basingstokegolfclub",
                "https://www.basingstokegolfclub.co.uk",
                "https://basingstoke.intelligentgolf",
                "https://www.headingleygolfclub.co.uk",
                "www.headingleygolfclub.co.uk",
                "https://www.hockleygolfclub.com",
                "www.hockleygolfclub.com",
                "https://wrexham.intelligentgolf",
                "https://www.wrexhamgolfclub.co.uk",
                "https://www.mytimeactive.co.uk",
                "www.mytimeactive.co.uk"

                // Add known sites that require proxying
            ];

            return proxyDomains.some(
                domain => hostname === domain || hostname.startsWith(`${domain}`)
            );
        } catch {
            return false;
        }
    };

    switch (overlayContent.type) {
        case 'url': {
            let url = overlayContent.src;

            if (requiresProxy(url)) {
                url = `/api/proxy?url=${encodeURIComponent(overlayContent.src)}`;
            }
            const [isLoading, setIsLoading] = React.useState(true);

            return (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white">
                    {/* Loading Spinner Overlay */}
                    {isLoading && (
                        <div
                            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm transition-opacity">
                            <div
                                className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                            <p className="text-sm font-medium text-gray-600">Loading website ...</p>
                        </div>
                    )}

                    <iframe
                        src={url}
                        className="w-full h-full bg-white relative z-10"
                        onLoad={() => setIsLoading(false)}
                    />

                    <button
                        className="absolute top-4 right-4 z-30 bg-red-600 text-white rounded-full h-[3.5vh] w-[3.5vh] flex items-center justify-center font-bold text-[1.5vh]"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>
            );
        }

        case 'full':
            return (
                <div className="absolute inset-0 z-50 flex items-center justify-center">
                    <Image
                        src={overlayContent.src}
                        alt="full overlay"
                        fill
                        sizes="(max-height: 1080px) 56vh, 100vh"
                        className="w-full h-full bg-white object-contain"
                    />
                    <button
                        className="absolute top-24 right-4 bg-red-600 text-white rounded-full h-[3.5vh] w-[3.5vh] flex items-center justify-center font-bold text-[1.5vh]"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>
            )

        case 'fbImg':
            return (
                <div className="absolute top-[10%] bottom-[25%] left-0 right-0 z-50 flex items-center justify-center">
                    <Image
                        src={overlayContent.src}
                        alt="full overlay"
                        fill
                        sizes="(max-height: 1080px) 56vh, 100vh"
                        className="w-full h-full bg-white object-contain"
                    />
                    <Image
                        src="/assets/demo/football/squad.png"
                        alt="squad overlay"
                        fill
                        sizes="(max-height: 1080px) 56vh, 100vh"
                        className="w-full h-full object-contain"
                    />
                    <button
                        className="absolute top-24 right-4 bg-red-600 text-white rounded-full h-[3.5vh] w-[3.5vh] flex items-center justify-center font-bold text-[1.5vh]"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>
            )

        case 'fbUrl':
            return (
                <div className="absolute top-[10%] bottom-[25%] left-0 right-0 z-50 flex items-center justify-center">
                    <iframe
                        src={overlayContent.src}
                        className="w-full h-full bg-white"
                        sandbox="allow-scripts allow-same-origin allow-forms"
                    />
                    <button
                        className="absolute top-4 right-4 bg-red-600 text-white rounded-full h-[3.5vh] w-[3.5vh] flex items-center justify-center font-bold text-[1.5vh]"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>
            )

        case 'fbPdf':
            return (
                <div className="absolute top-[10%] bottom-[25%] left-0 right-0 z-50 flex items-center justify-center">
                    <iframe
                        src={`${overlayContent.src}#toolbar=0&navpanes=0&scrollbar=0`}
                        className="absolute inset-0 w-full h-full"
                        style={{border: "none"}}
                    />
                    <button
                        className="absolute top-4 right-4 bg-red-600 text-white rounded-full h-[3.5vh] w-[3.5vh] flex items-center justify-center font-bold text-[1.5vh]"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>
            )

        case 'ssImage':
            return (
                <div className="absolute top-[10%] left-0 right-0 z-50 flex items-center justify-center px-4">
                    <div className="w-full aspect-square relative">
                        <button onClick={onClearScreensaver} className="w-full h-full block relative">
                            <Image
                                src={overlayContent.src}
                                alt="Screensaver"
                                fill
                                sizes="(max-height: 1080px) 56vh, 100vh"
                                className="object-contain"
                            />
                        </button>
                    </div>
                </div>
            )

        case 'ssVid':
            return (
                <div className="absolute top-[10%] left-0 right-0 z-50 flex items-center justify-center px-4">
                    <div className="w-full aspect-square relative">
                        <button onClick={onClearScreensaver} className="w-full h-full block relative">
                            <video
                                src={overlayContent.src}
                                autoPlay
                                muted
                                className="absolute inset-0 w-full h-full object-contain"
                            />
                        </button>
                    </div>
                </div>
            )

        case 'holeGuide':
            if (overlayContent.holes) {
                return (
                    <div
                        className="absolute top-[10%] bottom-0 left-0 right-0 z-50 bg-black/55 flex flex-col justify-end"
                        onClick={onClose}
                    >
                        <PreviewHoleGuide
                            holes={overlayContent.holes}
                            onSelectHole={(holeNumber) => onSelectHole?.(holeNumber)}
                            onClose={onClose}
                        />
                    </div>
                )
            }
            break;

        case 'golfHole':
            if (overlayContent.hole && overlayContent.tees) {
                return (
                    <div className="absolute top-[10%] bottom-0 left-0 right-0 z-50">
                        <PreviewGolfMap
                            key={overlayContent.hole.holeNumber}
                            golfHole={overlayContent.hole}
                            teeData={overlayContent.tees}
                            uiColor={uiColor}
                            textColor={textColor}
                            onClose={onClose}
                            onBackToGuide={onBackToGuide}
                        />
                    </div>
                )
            }
            break;

        case 'handicap':
            if (overlayContent.handicapData) {
                return (
                    <div
                        className="absolute top-[10%] bottom-[25%] left-0 right-0 z-50 bg-black/50 flex items-center justify-center p-[2vh]"
                        onClick={onClose}
                    >
                        <PreviewHandicapCalculator
                            handicapData={overlayContent.handicapData}
                            courseName={overlayContent.courseName}
                            uiColor={uiColor}
                            textColor={textColor}
                            onClose={onClose}
                        />
                    </div>
                )
            }
            break;

        case 'checkIn':
            return (
                <div
                    className="absolute top-[10%] bottom-[25%] left-0 right-0 z-50 bg-black/50 flex items-center justify-center p-[2vh]"
                    onClick={onClose}
                >
                    <PreviewCheckIn
                        clubName={overlayContent.clubName}
                        uiColor={uiColor}
                        textColor={textColor}
                        onClose={onClose}
                    />
                </div>
            )


        default:
            return null
    }
})
