'use client'

import { ChevronDown } from 'lucide-react'
import { usePreviewState } from '@/stores/user-store'

interface PreviewCoursesProps {
    courses: string[]
    uiColor: string
    textColor: string
    font?: string
    hideHolesOnScreen?: boolean
}

export function PreviewCourses({
    courses,
    uiColor,
    textColor,
    font = '',
    hideHolesOnScreen = false,
}: PreviewCoursesProps) {
    const { selectedCourse, setSelectedCourse } = usePreviewState()

    const handleChange = (course: string) => {
        setSelectedCourse(course)
    }

    return (
        <div
            className={`absolute ${
                hideHolesOnScreen ? 'top-[11.5%]' : 'top-[17.2%]'
            } left-[1.8vh] z-20 max-w-[45%]`}
        >
            <div className="relative inline-flex items-center">
                <select
                    aria-label="Select golf course"
                    value={selectedCourse}
                    onChange={(e) => handleChange(e.target.value)}
                    style={{ backgroundColor: uiColor }}
                    className={`
                        appearance-none
                        h-[2.8vh] pl-[1.1vh] pr-[3vh]
                        rounded-[0.7vh] shadow-md border-0
                        ${font} ${textColor} text-[1.25vh] font-medium leading-none
                        hover:brightness-95 transition cursor-pointer
                        focus:outline-none focus:ring-2 focus:ring-white/40
                    `}
                >
                    <option value="" disabled className="bg-white text-black">
                        Select a course
                    </option>

                    {courses.map((course) => (
                        <option key={course} value={course} className="bg-white text-black">
                            {course}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    className={`pointer-events-none absolute right-[0.8vh] w-[1.5vh] h-[1.5vh] opacity-80 ${textColor}`}
                />
            </div>
        </div>
    )
}
