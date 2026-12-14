export type OverlayType =
    | 'image'
    | 'url'
    | 'vid'
    | 'pdf'
    | 'full'
    | 'fbUrl'
    | 'fbImg'
    | 'fbPdf'
    | 'ssImage'
    | 'ssVid'
    | 'golfHole'
    | 'holeGuide'
    | 'handicap'
    | 'checkIn';

export interface OverlayContent {
    type: OverlayType;
    src: string;
    hole?: GolfHole;
    holes?: GolfHole[];
    tees?: TeeSettings;
    handicapData?: HandicapTeeData[];
    courseName?: string;
    clubName?: string;
}


export interface TeeSettings {
    TeeColourWhite: Colour,
    TeeColourYellow: Colour,
    TeeColourRed: Colour,
}

export interface CourseData {
    courseName: string;
    holeData: GolfHole[];
    handicapData: HandicapTeeData[];
    courseColour: Colour;
}

export interface Colour {
    r: number,
    g: number,
    b: number,
    a: number
}


export interface GolfHole {
    holeNumber: number;
    holePointLatLong: {
        x: number;
        y: number;
    };
    whiteTeePointLatLong: {
        x: number;
        y: number;
    };
    redTeePointLatLong: {
        x: number;
        y: number;
    };
    yellowTeePointLatLong: {
        x: number;
        y: number;
    };
    yardsToHole: number;
    redYardsToHole: number;
    yellowYardsToHole: number;
    whiteYardsToHole: number;
    parNumber: number;
    siNumber: number;
}

export interface HandicapTeeData {
    teeName: string
    displayedName: string
    gender: string
    par: number
    courseRating: number
    slopeRating: number
    frontNinePar?: number
    frontNineCourseRating?: number
    frontNineSlopeRating?: number
    backNinePar?: number
    backNineCourseRating?: number
    backNineSlopeRating?: number
}


export interface TabItem {
    active: boolean;
    name: string;
    colour?: TabColor;
    icon?: string | null;
    overlayImage?: string | null;
    urlActive?: boolean;
    url?: string;
}

export interface TabColor {
    r: number;
    g: number;
    b: number;
    a: number;

    [key: string]: number | undefined;
}


export interface NoticeColor {
    r: number;
    g: number;
    b: number;
    a: number;

    [key: string]: number | undefined;
}

export interface NoticeItem {
    active: boolean;
    text: string;
    color: NoticeColor;
    interactive?: boolean;
    urlActive?: boolean;
    url?: string;
    image?: string | null;
}

export interface ScheduleEntry {
    start: string;
    end: string;
    topNotice?: string;
    topColour?: NoticeColor | Record<string, unknown>;
    middleNotice?: string;
    middleColour?: NoticeColor | Record<string, unknown>;
    bottomNotice?: string;
    bottomColour?: NoticeColor | Record<string, unknown>;
}

export interface PreviewImages {
    backgroundImage: string | null;
    overviewImage: string | null;
    logoImage: string | null;
    homeBG: string | null;
    awayBG: string | null;
    lineUpBG: string | null;
    hideScoreBG: string | null;
    fanGuidePDF: string | null;
    backupBG: string;
}

export interface PreviewUiConfig {
    uiColor: string;
    textColor: string;
    font: string;
    brightness: number;
    showTopSection: boolean;
    setTabIconsToFill: boolean;
    isFootballClub: boolean;
    isGolfClub: boolean;
    hasCheckInFunctionality: boolean;
    hideHolesOnScreen: boolean;
    hideMatchCentre: boolean;
    replaceNews: boolean;
    golfGeniusAPI: boolean;
    footballNews: string;
    hideHandicapOnScreen: boolean;
    handicapLoginURL: string;
    hideCheckInOnScreen: boolean;

}
