'use client'

import React, {useCallback} from 'react'
import Image from 'next/image'
import {Card} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {ChevronRight, RotateCcw} from 'lucide-react'
import {
    OverlayContent,
    PreviewGolfCourse,
    PreviewMatchCentre,
    PreviewNoticesBoard,
    PreviewOverlayModal,
    PreviewOverview,
    PreviewTabs,
    PreviewTopBar,
    usePreviewData,
} from './preview'
import {PreviewInfo} from "@/components/demo/preview/components/PreviewInfo";
import {PreviewCourses} from "@/components/demo/preview/components/PreviewCourses";

export default function PreviewScreen() {
    const {
        userInfo,
        loading,
        images,
        uiConfig,
        tabs,
        notices,
        overlayContent,
        setOverlayContent,
        fetchData,
        clearScreensaver,
        scheduleActive,
        activeScheduleEntry,
        holeData,
        teeData,
        handicapData,
        courses,
        selectedCourse,
    } = usePreviewData()


    const handleCloseOverlay = useCallback(() => {
        setOverlayContent(null)
    }, [setOverlayContent])

    const handleOpenOverlay = useCallback((overlay: OverlayContent) => {
        setOverlayContent(overlay)
    }, [setOverlayContent])

    const handleOpenHoleGuide = useCallback(() => {
        if (!holeData) return
        setOverlayContent({type: 'holeGuide', src: '', holes: holeData})
    }, [setOverlayContent, holeData])

    const handleSelectGolfHole = useCallback((hole: number) => {
        if (!holeData) {
            return
        }

        const selectedHole = holeData.find((h) => h.holeNumber === hole) ?? holeData[hole - 1]
        if (!selectedHole) return

        setOverlayContent({type: 'golfHole', src: '', hole: selectedHole, tees: teeData})
    }, [setOverlayContent, holeData, teeData])


    return (
        <div className="flex items-center justify-center h-screen">
            <div className="aspect-[9/16] h-full max-h-screen relative">

                {/* Floating outside left */}
                <div className="absolute right-[100%]  top-0 z-[200]">
                    <PreviewInfo
                        scheduleActive={scheduleActive}
                        activeScheduleEntry={activeScheduleEntry}
                        notices={notices}
                    />
                </div>

                {/* Floating outside left bottom */}
                <div className="absolute right-[100%]  top-10 z-[200]">
                    <Button onClick={fetchData}>
                        <RotateCcw/>
                    </Button>
                </div>

                <Card className="relative w-full h-full border shadow-xl overflow-hidden rounded-none">
                    {/* Background */}
                    <div className="absolute inset-0 z-0">
                        <Image
                            src={images.backgroundImage ?? images.backupBG}
                            alt="background"
                            fill
                            priority
                            sizes="(max-height: 1080px) 56vh, 100vh"
                            className="object-cover"
                        />
                    </div>

                    {/* Foreground content pinned full screen */}
                    <div className="absolute inset-0 z-10 flex flex-col h-full">
                        {/* TOP BAR */}
                        <PreviewTopBar
                            showTopSection={uiConfig.showTopSection}
                            uiColor={uiConfig.uiColor}
                            textColor={uiConfig.textColor}
                            font={uiConfig.font}
                            logoImage={images.logoImage}
                        />

                        {uiConfig.isGolfClub && courses.length > 1 && (
                            <PreviewCourses
                                courses={courses}
                                uiColor={uiConfig.uiColor}
                                textColor={uiConfig.textColor}
                                font={uiConfig.font}
                                hideHolesOnScreen={uiConfig.hideHolesOnScreen}
                            />
                        )}

                        {/* OVERVIEW */}
                        <PreviewOverview
                            overviewImage={images.overviewImage}
                            overlayContent={overlayContent}
                            onCloseOverlay={handleCloseOverlay}
                        />

                        {/* Golf Section — Top-left Hole Guide Button */}
                        <PreviewGolfCourse
                            isGolfClub={uiConfig.isGolfClub}
                            hideHolesOnScreen={uiConfig.hideHolesOnScreen}
                            holeCount={holeData?.length || 18}
                            uiColor={uiConfig.uiColor}
                            textColor={uiConfig.textColor}
                            font={uiConfig.font}
                            onOpenHoleGuide={handleOpenHoleGuide}
                        />

                        {/* Top-right Check In Page Button */}
                        {uiConfig.hasCheckInFunctionality && !uiConfig.hideCheckInOnScreen && (
                            <button
                                type="button"
                                style={{backgroundColor: uiConfig.uiColor}}
                                onClick={() =>
                                    handleOpenOverlay({
                                        type: 'checkIn',
                                        src: '',
                                        clubName:
                                            userInfo?.clubName ||
                                            userInfo?.screenJson?.ClubName ||
                                            selectedCourse,
                                    })
                                }
                                className={`
                                    absolute top-[11.5%] right-[1.8vh] z-20
                                    w-[45%] h-[4.8vh] px-[1.2vh]
                                    ${uiConfig.textColor} hover:brightness-95 active:scale-[0.98] transition
                                    rounded-[1vh] shadow-md
                                    flex items-center gap-[1vh] text-left cursor-pointer
                                `}
                            >
                                <svg
                                    viewBox="0 0 36 36"
                                    className="w-[3vh] h-[3vh] shrink-0"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    aria-hidden="true"
                                >
                                    <ellipse
                                        cx="18"
                                        cy="28"
                                        rx="10"
                                        ry="3.8"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                    />
                                    <path
                                        d="M18 4C12.75 4 8.5 8.25 8.5 13.5C8.5 20.2 18 28 18 28C18 28 27.5 20.2 27.5 13.5C27.5 8.25 23.25 4 18 4ZM18 17C16.07 17 14.5 15.43 14.5 13.5C14.5 11.57 16.07 10 18 10C19.93 10 21.5 11.57 21.5 13.5C21.5 15.43 19.93 17 18 17Z"
                                        fill="currentColor"
                                    />
                                </svg>

                                <div className="flex flex-col justify-center min-w-0 flex-1">
                                    <span className={`${uiConfig.font} text-[1.5vh] font-bold leading-tight truncate`}>
                                        Check In Page
                                    </span>
                                    <span
                                        className={`${uiConfig.font} text-[0.95vh] font-normal opacity-80 leading-tight truncate`}>
                                        Check In for your round
                                    </span>
                                </div>

                                <ChevronRight className="w-[1.8vh] h-[1.8vh] shrink-0"/>
                            </button>
                        )}

                        {/* Handicap Banner + Tabs */}
                        <div className="relative w-full z-30 -mt-[2%]">
                            {uiConfig.isGolfClub && (
                                <div className="absolute bottom-[calc(100%+1vh)] left-2 right-2">
                                    <div className="flex gap-[0.8vh]">

                                        {uiConfig.golfGeniusAPI && (
                                            <Button
                                                type="button"
                                                style={{backgroundColor: uiConfig.uiColor}}
                                                className={`
                    flex-1 h-[5.2vh] px-[1.4vh]
                    rounded-[1vh]
                    hover:brightness-95
                    ${uiConfig.textColor} shadow-md border-0
                    flex items-center justify-between
                `}
                                            >
                                                <div className="relative h-[3.6vh] w-[3.6vh] shrink-0">
                                                    <Image
                                                        src="/assets/images/golf-genius-light.png"
                                                        alt="Handicap icon"
                                                        fill
                                                        className={`object-contain`}
                                                    />
                                                </div>

                                                <div
                                                    className="flex flex-col items-start justify-center leading-tight flex-1">
                    <span className={`${uiConfig.font} text-[1.65vh] font-bold`}>
                        Tee Times & Scores
                    </span>
                                                    <span className={`${uiConfig.font} text-[1.05vh] opacity-80`}>
                        Check Leaderboards and standings
                    </span>
                                                </div>

                                                <ChevronRight className="w-[1.8vh] h-[1.8vh] shrink-0"/>
                                            </Button>
                                        )}

                                        {!uiConfig.hideHandicapOnScreen && (
                                            <Button
                                                type="button"
                                                style={{backgroundColor: uiConfig.uiColor}}
                                                onClick={() => {
                                                    if (uiConfig.handicapLoginURL.length > 0) {
                                                        handleOpenOverlay({
                                                            type: 'url',
                                                            src: uiConfig.handicapLoginURL,
                                                            handicapData,
                                                            courseName: selectedCourse,
                                                        })
                                                    } else {
                                                        handleOpenOverlay({
                                                            type: 'handicap',
                                                            src: '',
                                                            handicapData,
                                                            courseName: selectedCourse,
                                                        })
                                                    }
                                                }}
                                                className={`
                    flex-1 h-[5.2vh] px-[1.4vh]
                    rounded-[1vh]
                    hover:brightness-95
                    ${uiConfig.textColor} shadow-md border-0
                    flex items-center justify-between
                `}
                                            >
                                                <div className="relative h-[3.6vh] w-[3.6vh] shrink-0">
                                                    <Image
                                                        src="/assets/images/handicap.png"
                                                        alt="Handicap icon"
                                                        fill
                                                        className={`object-contain`}
                                                    />
                                                </div>

                                                <div
                                                    className="flex flex-col items-start justify-center leading-tight flex-1">
                    <span className={`${uiConfig.font} text-[1.65vh] font-bold`}>
                        Handicap
                    </span>
                                                    <span className={`${uiConfig.font} text-[1.05vh] opacity-80`}>
                        Your shots today
                    </span>
                                                </div>

                                                <ChevronRight className="w-[1.8vh] h-[1.8vh] shrink-0"/>
                                            </Button>
                                        )}

                                    </div>
                                </div>)}

                            <PreviewTabs
                                tabs={tabs}
                                uiColor={uiConfig.uiColor}
                                font={uiConfig.font}
                                setTabIconsToFill={uiConfig.setTabIconsToFill}
                                onOpenOverlay={handleOpenOverlay}
                            />
                        </div>

                        {/* Bottom Section — either Football OR Notices */}
                        <div className="h-[25%] w-full flex flex-col mt-auto">
                            {uiConfig.isFootballClub ? (
                                <PreviewMatchCentre
                                    replaceNews={uiConfig.replaceNews}
                                    footballNews={uiConfig.footballNews}
                                    lineUpBG={images.lineUpBG}
                                    fanGuidePDF={images.fanGuidePDF}
                                    hideMatchCentre={uiConfig.hideMatchCentre}
                                    hideScoreBG={images.hideScoreBG}
                                    homeBG={images.homeBG}
                                    awayBG={images.awayBG}
                                    logoImage={images.logoImage}
                                    onOpenOverlay={handleOpenOverlay}
                                />
                            ) : (
                                <PreviewNoticesBoard
                                    notices={notices}
                                    font={uiConfig.font}
                                    onOpenOverlay={handleOpenOverlay}
                                />
                            )}
                        </div>
                    </div>

                    {/* Fullscreen / Partial Overlays & Screensaver */}
                    <PreviewOverlayModal
                        overlayContent={overlayContent}
                        uiColor={uiConfig.uiColor}
                        textColor={uiConfig.textColor}
                        onClose={handleCloseOverlay}
                        onClearScreensaver={clearScreensaver}
                        onSelectHole={handleSelectGolfHole}
                        onBackToGuide={handleOpenHoleGuide}
                    />

                    {/* Loading spinner overlay */}
                    {loading && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
                            <div
                                className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    )
}
