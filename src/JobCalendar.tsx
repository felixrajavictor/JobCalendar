import { ReactElement, createElement, useState, useMemo, useCallback, useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import dayjs from "dayjs";
import classNames from "classnames";

import { JobCalendarContainerProps } from "../typings/JobCalendarProps";

import "./ui/Calendar.css";

// Helper function to execute Mendix action with correct parameter structure
const executeMendixAction = (action: any, contextObject: any, additionalParams?: any) => {
    if (!action) return;
   
    try {
        const actionObj = action as any;
       
        if (actionObj && actionObj.get && typeof actionObj.get === "function") {
            const actionInstance = actionObj.get(contextObject);
           
            if (actionInstance && additionalParams) {
                Object.keys(additionalParams).forEach(key => {
                    if (actionInstance[key] !== undefined) {
                        actionInstance[key] = additionalParams[key];
                    }
                });
               
                if (typeof actionInstance.execute === "function") {
                    actionInstance.execute(additionalParams);
                }
            } else if (actionInstance && typeof actionInstance.execute === "function") {
                actionInstance.execute();
            }
        } else if (typeof actionObj === "function") {
            const params = additionalParams ? { ...additionalParams, EventObject: contextObject } : { EventObject: contextObject };
            actionObj(params);
        }
    } catch (error) {
        console.error("Error executing Mendix action:", error);
    }
};

// Helper function to validate hex color
const isValidHexColor = (color: string): boolean => {
    if (!color) return false;
    const hexRegex = /^#([0-9A-F]{3}){1,2}$/i;
    const rgbRegex = /^#([0-9A-F]{4}){1,2}$/i; // Also accept RGBA
    return hexRegex.test(color) || rgbRegex.test(color);
};

// Helper function to ensure proper hex color format
const formatHexColor = (color: string | undefined): string => {
    if (!color) return "#3174ad";
    
    // If it's already a valid hex, return it
    if (isValidHexColor(color)) {
        return color;
    }
    
    // Try to add # if missing
    if (!color.startsWith("#")) {
        const withHash = "#" + color;
        if (isValidHexColor(withHash)) {
            return withHash;
        }
    }
    
    // Return default if invalid
    return "#3174ad";
};

// Custom event content renderer with info button
const renderEventContent = (eventInfo: any, viewType: string, additionalAttrs?: any, onInfoClick?: (event: any, element: HTMLElement) => void) => {
    const handleInfoClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        if (onInfoClick) {
            onInfoClick(eventInfo.event, eventInfo.el);
        }
    };

    if (viewType === "dayGridMonth") {
        return (
            <div className="fc-event-main">
                <button 
                    className="fc-event-info-button"
                    onClick={handleInfoClick}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    title="Show details"
                    aria-label="Show event details"
                >
                    i
                </button>
                <div className="fc-event-title">{eventInfo.event.title}</div>
            </div>
        );
    }
   
    return (
        <div className="fc-event-main">
            <button 
                className="fc-event-info-button"
                onClick={handleInfoClick}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                title="Show details"
                aria-label="Show event details"
            >
                i
            </button>
            <div className="fc-event-title">{eventInfo.event.title}</div>
            {additionalAttrs && (
                <div className="fc-event-attrs">
                    {additionalAttrs.attr1 && (
                        <div className="fc-event-attr fc-event-attr1">
                            {additionalAttrs.attr1}
                        </div>
                    )}
                    {additionalAttrs.attr2 && (
                        <div className="fc-event-attr fc-event-attr2">
                            {additionalAttrs.attr2}
                        </div>
                    )}
                    {additionalAttrs.attr3 && (
                        <div className="fc-event-attr fc-event-attr3">
                            {additionalAttrs.attr3}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export function JobCalendar(props: JobCalendarContainerProps): ReactElement {
    const calendarRef = useRef<any>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const [currentView, setCurrentView] = useState<string>(
        props.defaultView === "week" ? "timeGridWeek" :
        props.defaultView === "day" ? "timeGridDay" : "dayGridMonth"
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [showWorkingDaysOnly, setShowWorkingDaysOnly] = useState(props.showWorkingDaysOnly ?? false);
    // Add state for current date range
    const [currentRange, setCurrentRange] = useState("");

    // Tooltip state
    const [tooltip, setTooltip] = useState<{
        visible: boolean;
        title: string;
        start: Date;
        end?: Date;
        startFormatted: string;
        endFormatted?: string;
        backgroundColor?: string;
        borderColor?: string;
        attr1?: string;
        attr2?: string;
        attr3?: string;
        attr1Label?: string;
        attr2Label?: string;
        attr3Label?: string;
        x: number;
        y: number;
        triggeredByClick?: boolean;
    }>({
        visible: false,
        title: "",
        start: new Date(),
        startFormatted: "",
        x: 0,
        y: 0,
        triggeredByClick: false
    });

    // Track if we're on a touch device
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    useEffect(() => {
        // Detect touch device
        const checkTouchDevice = () => {
            const isTouch = 'ontouchstart' in window || 
                           navigator.maxTouchPoints > 0 || 
                           (navigator as any).msMaxTouchPoints > 0;
            setIsTouchDevice(isTouch);
        };
        
        checkTouchDevice();
        window.addEventListener('resize', checkTouchDevice);
        
        return () => {
            window.removeEventListener('resize', checkTouchDevice);
        };
    }, []);

    // Observe wrapper size changes and update calendar layout
    useEffect(() => {
        const wrapperEl = wrapperRef.current;
        if (!wrapperEl) return;

        const ro = new (window as any).ResizeObserver(() => {
            try {
                if (calendarRef.current) {
                    const api = calendarRef.current.getApi();
                    if (api && typeof api.updateSize === 'function') {
                        api.updateSize();
                    }
                }
            } catch (e) {
                // ignore
            }
        });

        ro.observe(wrapperEl);
        return () => ro.disconnect();
    }, []);

    // Initial scroll to 7 AM on mount
    useEffect(() => {
        const timer = setTimeout(() => {
            if (calendarRef.current) {
                const calendarApi = calendarRef.current.getApi();
                if (calendarApi && (currentView === "timeGridWeek" || currentView === "timeGridDay")) {
                    calendarApi.scrollToTime("07:00:00");
                    // Trigger resize to recalculate layout
                    window.dispatchEvent(new Event('resize'));
                    calendarApi.updateSize();
                }
            }
        }, 200);
        
        return () => clearTimeout(timer);
    }, [currentView]);

    // Extract attribute names from the configured attributes
    const attributeNames = useMemo(() => {
        return {
            attr1: props.attrib1Disp || getAttributeDisplayName(props.attribute1) || "Attribute 1",
            attr2: props.attrib2Disp || getAttributeDisplayName(props.attribute2) || "Attribute 2",
            attr3: props.attrib3Disp || getAttributeDisplayName(props.attribute3) || "Attribute 3"
        };
    }, [
        props.attribute1, props.attribute2, props.attribute3,
        props.attrib1Disp, props.attrib2Disp, props.attrib3Disp
    ]);

    // Helper function to extract display name from Mendix attribute
    function getAttributeDisplayName(attribute: any): string | undefined {
        if (!attribute) return undefined;
        
        try {
            if (attribute.caption) {
                return attribute.caption;
            }
            
            if (attribute.name) {
                return attribute.name;
            }
            
            if (attribute.displayName) {
                return attribute.displayName;
            }
            
            if (typeof attribute.get === 'function') {
                const attrValue = attribute.get();
                if (attrValue && attrValue.caption) {
                    return attrValue.caption;
                }
            }
            
            if (attribute.id) {
                const parts = attribute.id.split('/');
                if (parts.length > 1) {
                    return parts[parts.length - 1];
                }
                return attribute.id;
            }
            
            const stringRep = attribute.toString();
            if (stringRep && stringRep !== '[object Object]') {
                return stringRep;
            }
        } catch (error) {
            // Silently handle error
        }
        
        return undefined;
    }

    useEffect(() => {
        if (props.workdaysfilter && props.workdaystoggle) {
            setShowWorkingDaysOnly(true);
        } else if (props.workdaysfilter && !props.workdaystoggle) {
            setShowWorkingDaysOnly(false);
        } else {
            setShowWorkingDaysOnly(props.showWorkingDaysOnly ?? false);
        }
    }, [props.workdaysfilter, props.workdaystoggle, props.showWorkingDaysOnly]);

    // Transform Mendix data to calendar events
    const events = useMemo(() => {
        if (!props.dataSource || props.dataSource.status !== "available") {
            return [];
        }
       
        return props.dataSource.items?.map(item => {
            const title = props.titleAttribute?.get(item)?.value || "Untitled";
            const startDate = props.startDateAttribute?.get(item)?.value;
            const endDate = props.endDateAttribute?.get(item)?.value;
            const color = props.colorAttribute?.get(item)?.value;
            const borderColorAttr = props.BorderColorAttribute?.get(item)?.value;
           
            const attr1 = props.attribute1?.get(item)?.value;
            const attr2 = props.attribute2?.get(item)?.value;
            const attr3 = props.attribute3?.get(item)?.value;

            // Get display labels for each attribute
            const attr1Label = props.attrib1Disp || getAttributeDisplayName(props.attribute1) || "Attribute 1";
            const attr2Label = props.attrib2Disp || getAttributeDisplayName(props.attribute2) || "Attribute 2";
            const attr3Label = props.attrib3Disp || getAttributeDisplayName(props.attribute3) || "Attribute 3";
           
            // Format colors
            const formattedColor = formatHexColor(color);
            const formattedBorderColor = formatHexColor(borderColorAttr);
           
            const eventData: any = {
                id: item.id,
                title: title,
                start: startDate ? new Date(startDate) : new Date(),
                backgroundColor: formattedColor || "#3174ad",
                borderColor: formattedBorderColor || formattedColor || "#3174ad",
                textColor: "#ffffff",
                editable: props.enableDragAndDrop ?? false,
                startEditable: props.enableDragAndDrop ?? false,
                durationEditable: (props.enableDragAndDrop ?? false) && (props.enableResize ?? false),
                eventResizable: (props.enableDragAndDrop ?? false) && (props.enableResize ?? false),
                extendedProps: {
                    resource: item,
                    title: title,
                    startDate: startDate,
                    endDate: endDate,
                    color: formattedColor,
                    borderColor: formattedBorderColor,
                    attr1: attr1,
                    attr2: attr2,
                    attr3: attr3,
                    attr1Label: attr1Label,
                    attr2Label: attr2Label,
                    attr3Label: attr3Label
                }
            };

            if (endDate) {
                eventData.end = new Date(endDate);
            }

            return eventData;
        }) || [];
    }, [
        props.dataSource, 
        props.titleAttribute, 
        props.startDateAttribute,
        props.endDateAttribute, 
        props.colorAttribute,
        props.BorderColorAttribute,
        props.attribute1,
        props.attribute2,
        props.attribute3,
        props.attrib1Disp,
        props.attrib2Disp,
        props.attrib3Disp,
        props.enableResize
    ]);

    // Filter events
    const filteredEvents = useMemo(() => {
        let result = events;

        if (searchQuery) {
            result = result.filter(event =>
                event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (event.extendedProps.attr1 && event.extendedProps.attr1.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (event.extendedProps.attr2 && event.extendedProps.attr2.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (event.extendedProps.attr3 && event.extendedProps.attr3.toLowerCase().includes(searchQuery.toLowerCase()))
            );
        }

        return result;
    }, [events, searchQuery]);

    // Show tooltip function (reusable)
    const showTooltip = useCallback((event: any, element: HTMLElement, triggeredByClick: boolean = false) => {
        const rect = element.getBoundingClientRect();
        
        // Calculate tooltip position - position above the event
        const tooltipX = rect.left + (rect.width / 2);
        const tooltipY = rect.top - 10;
        
        // Format dates based on current view
        let startFormatted: string;
        let endFormatted: string | undefined;
        
        if (currentView === "dayGridMonth") {
            startFormatted = dayjs(event.start).format("ddd, MMM DD");
            if (event.end) {
                endFormatted = dayjs(event.end).format("ddd, MMM DD");
            }
        } else {
            startFormatted = dayjs(event.start).format("MMM DD, YYYY h:mm A");
            if (event.end) {
                endFormatted = dayjs(event.end).format("MMM DD, YYYY h:mm A");
            }
        }
        
        setTooltip({
            visible: true,
            title: event.title,
            start: event.start,
            end: event.end,
            startFormatted,
            endFormatted,
            backgroundColor: event.backgroundColor,
            borderColor: event.borderColor,
            attr1: event.extendedProps.attr1,
            attr2: event.extendedProps.attr2,
            attr3: event.extendedProps.attr3,
            attr1Label: event.extendedProps.attr1Label,
            attr2Label: event.extendedProps.attr2Label,
            attr3Label: event.extendedProps.attr3Label,
            x: tooltipX,
            y: tooltipY,
            triggeredByClick
        });
    }, [currentView]);

    // Handle info button click
    const handleInfoButtonClick = useCallback((event: any, element: HTMLElement) => {
        showTooltip(event, element, true);
    }, [showTooltip]);

    // Handle mouse enter on event - show tooltip on hover
    const handleEventMouseEnter = useCallback((info: any) => {
        // Show tooltip on hover for all devices
        showTooltip(info.event, info.el);
    }, [showTooltip]);

    // Handle mouse leave on event - hide tooltip
    const handleEventMouseLeave = useCallback(() => {
        // Only hide if not triggered by click (click-triggered tooltips stay open)
        setTooltip(prev => {
            if (prev.triggeredByClick) {
                return prev; // Keep visible if clicked
            }
            return { ...prev, visible: false };
        });
    }, []);

    // Handle event click (not the info button)
    const handleEventClick = useCallback((info: any) => {
        const event = info.event;
        const resource = event.extendedProps.resource;
       
        // Hide tooltip on event click (unless it was triggered by click)
        if (!tooltip.triggeredByClick) {
            setTooltip(prev => ({ ...prev, visible: false }));
        }
       
        if (resource && props.onEventClick) {
            executeMendixAction(props.onEventClick, resource);
            info.jsEvent.preventDefault();
            info.jsEvent.stopPropagation();
        }
    }, [props.onEventClick, tooltip.triggeredByClick]);

    // Handle event drop (drag and drop)
    const handleEventDrop = useCallback((info: any) => {
        const event = info.event;
        const newStart = event.start;
        let newEnd = event.end;

        const resource = event.extendedProps.resource;

        if (!newEnd) {
            const oldStart = new Date(event.extendedProps.startDate);
            const oldEnd = new Date(event.extendedProps.endDate);
            const duration = oldEnd.getTime() - oldStart.getTime();
            newEnd = new Date(newStart.getTime() + duration);
        }

        if (resource && props.onEventDrop) {
            const additionalParams = {
                NewStartDate: newStart,
                NewEndDate: newEnd
            };
            executeMendixAction(props.onEventDrop, resource, additionalParams);
        }
    }, [props.onEventDrop]);

    // Handle event resize - Only if enableResize is true
    const handleEventResize = useCallback((info: any) => {
        const event = info.event;
        const newStart = event.start;
        let newEnd = event.end;

        const resource = event.extendedProps.resource;

        if (!newEnd) {
            const oldStart = new Date(event.extendedProps.startDate);
            const oldEnd = new Date(event.extendedProps.endDate);
            const duration = oldEnd.getTime() - oldStart.getTime();
            newEnd = new Date(newStart.getTime() + duration);
        }

        if (resource && props.onEventResize) {
            const additionalParams = {
                NewStartDate: newStart,
                NewEndDate: newEnd
            };
            executeMendixAction(props.onEventResize, resource, additionalParams);
        }
    }, [props.onEventResize]);

    // Handle view change and date changes
    const handleDatesSet = useCallback((info: any) => {
        const view = info.view;
        setCurrentView(view.type);
        
        // Update current range whenever dates change
        const start = view.currentStart;
        const end = view.currentEnd;
       
        if (props.showDateRange) {
            if (view.type === "dayGridMonth") {
                setCurrentRange(dayjs(start).format("MMMM YYYY"));
            } else if (view.type === "timeGridWeek") {
                setCurrentRange(`${dayjs(start).format("MMM DD")} - ${dayjs(end).subtract(1, 'day').format("MMM DD, YYYY")}`);
            } else if (view.type === "timeGridDay") {
                setCurrentRange(dayjs(start).format("dddd, MMMM DD, YYYY"));
            }
        } else {
            setCurrentRange("");
        }
        
        // Scroll to 7 AM for time grid views
        if ((view.type === "timeGridWeek" || view.type === "timeGridDay") && calendarRef.current) {
            setTimeout(() => {
                const calendarApi = calendarRef.current?.getApi();
                if (calendarApi) {
                    calendarApi.scrollToTime("07:00:00");
                    calendarApi.updateSize();
                }
            }, 0);
        }


    }, [props.showDateRange, showWorkingDaysOnly, props.showWorkingDaysOnly, props.workdaysfilter]);

    // Map view names
    const mapViewName = useCallback((viewName: string) => {
        switch(viewName) {
            case "day": return "timeGridDay";
            case "week": return "timeGridWeek";
            case "month": return "dayGridMonth";
            default: return "timeGridWeek";
        }
    }, []);

    // Handle click outside tooltip to close it
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (tooltip.visible && tooltip.triggeredByClick) {
                if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
                    setTooltip(prev => ({ ...prev, visible: false, triggeredByClick: false }));
                }
            }
        };

        const handleTouchOutside = (event: TouchEvent) => {
            if (tooltip.visible && tooltip.triggeredByClick) {
                if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
                    setTooltip(prev => ({ ...prev, visible: false, triggeredByClick: false }));
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleTouchOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleTouchOutside);
        };
    }, [tooltip.visible, tooltip.triggeredByClick]);

    // Get calendar options
    const getCalendarOptions = useMemo(() => {
        const initialView = currentView || mapViewName(props.defaultView || "week");
       
        const eventContent = (eventInfo: any) => {
            const additionalAttrs = {
                attr1: eventInfo.event.extendedProps.attr1,
                attr2: eventInfo.event.extendedProps.attr2,
                attr3: eventInfo.event.extendedProps.attr3
            };
            return renderEventContent(eventInfo, currentView, additionalAttrs, handleInfoButtonClick);
        };
       
        const options: any = {
            plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
            initialView: initialView,
            headerToolbar: false,
            events: filteredEvents,
            eventClick: handleEventClick,
            eventMouseEnter: handleEventMouseEnter,
            eventMouseLeave: handleEventMouseLeave,
            datesSet: handleDatesSet,
            height: 600,
            nowIndicator: true,
            navLinks: true,
            editable: props.enableDragAndDrop ?? false,
            selectable: true,
            droppable: false,
            dayMaxEvents: true,
            // by default we show weekends unless the week view is active and
            // the user has requested working‑days-only via the toggle/props
            weekends: !(currentView === "timeGridWeek" && showWorkingDaysOnly && props.workdaysfilter),
            eventDisplay: "block",
            eventTimeFormat: {
                hour: "2-digit",
                minute: "2-digit",
                meridiem: "short"
            },
            dayHeaderFormat: currentView === "dayGridMonth" 
                ? { weekday: 'short' }
                : { weekday: 'short', day: '2-digit' },
            eventDrop: props.enableDragAndDrop ? handleEventDrop : undefined,
            eventContent: eventContent,
            // When drag/drop is disabled, resizing is also blocked
            eventStartEditable: props.enableDragAndDrop ?? false,
            eventDurationEditable: (props.enableDragAndDrop ?? false) && (props.enableResize ?? false),
            scrollTime: "07:00:00"
        };

        // Control resize based on enableResize
        if (props.enableDragAndDrop && props.enableResize) {
            options.eventResize = handleEventResize;
            options.eventResizableFromStart = true;
        }

        // hide weekend columns when we're in week view and the working-days
        // filter/toggle is active - use both weekends and hiddenDays to ensure
        // FullCalendar properly recalculates the layout
        if (currentView === "timeGridWeek" && showWorkingDaysOnly && props.workdaysfilter) {
            options.weekends = false;
            options.hiddenDays = [0, 6]; // 0 = Sunday, 6 = Saturday
        }

        if (currentView === "dayGridMonth") {
            options.titleFormat = { year: 'numeric', month: 'long' };
            options.fixedWeekCount = false;
            options.height = 'auto';
        }

        return options;
    }, [
        filteredEvents, 
        currentView, 
        showWorkingDaysOnly, 
        props.workdaysfilter,
        handleEventClick, 
        handleEventMouseEnter,
        handleEventMouseLeave,
        handleDatesSet, 
        props.defaultView,
        mapViewName, 
        props.enableDragAndDrop,
        handleEventDrop, 
        handleEventResize,
        props.enableResize,
        handleInfoButtonClick
    ]);


    // View change
    const changeView = useCallback((view: string) => {
        const fullCalendarView = mapViewName(view);
        if (calendarRef.current) {
            const calendarApi = calendarRef.current.getApi();
            calendarApi.changeView(fullCalendarView);
            setCurrentView(fullCalendarView);
        }
    }, [mapViewName]);

    // Navigation
    const goToToday = useCallback(() => {
        if (calendarRef.current) {
            const calendarApi = calendarRef.current.getApi();
            calendarApi.today();
        }
    }, []);

    const goToPrev = useCallback(() => {
        if (calendarRef.current) {
            const calendarApi = calendarRef.current.getApi();
            calendarApi.prev();
        }
    }, []);

    const goToNext = useCallback(() => {
        if (calendarRef.current) {
            const calendarApi = calendarRef.current.getApi();
            calendarApi.next();
        }
    }, []);

    const shouldShowWorkingDaysToggle = currentView === "timeGridWeek" && props.workdaysfilter;

    // Add CSS class based on enableResize and touch device
    const containerClasses = classNames(
        "job-calendar-container", 
        props.class, 
        { 
            'no-resize': !props.enableResize,
            'touch-device': isTouchDevice
        }
    );

    return (
        <div className={containerClasses}>
            {/* Custom Toolbar */}
            <div className="job-calendar-toolbar">
                <div className="toolbar-left">
                    <div className="navigation-buttons">
                        <button className="nav-btn tdy-clk" onClick={goToToday}>
                            Today
                        </button>
                        <button className="nav-btn" onClick={goToPrev}>
                            &lt;
                        </button>
                        <button className="nav-btn" onClick={goToNext}>
                            &gt;
                        </button>
                        {props.showDateRange && currentRange && (
                            <span className="current-range">{currentRange}</span>
                        )}
                    </div>

                    <div className="view-buttons">
                        <button
                            className={`view-btn ${currentView === "timeGridDay" ? "active" : ""}`}
                            onClick={() => changeView("day")}
                        >
                            Day
                        </button>
                        <button
                            className={`view-btn ${currentView === "timeGridWeek" ? "active" : ""}`}
                            onClick={() => changeView("week")}
                        >
                            Week
                        </button>
                        <button
                            className={`view-btn ${currentView === "dayGridMonth" ? "active" : ""}`}
                            onClick={() => changeView("month")}
                        >
                            Month
                        </button>
                    </div>

                    {/* Search moved to toolbar-right to match CSS expectations */}
                </div>

                {(shouldShowWorkingDaysToggle || props.enableSearch) && (
                    <div className="toolbar-right">
                        {props.enableSearch && (
                            <div className="search-container">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search events..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        )}

                        {shouldShowWorkingDaysToggle && (
                            <label className="working-days-toggle">
                                <input
                                    type="checkbox"
                                    checked={showWorkingDaysOnly}
                                    onChange={() => setShowWorkingDaysOnly(prev => !prev)}
                                />
                                <span className="toggle-label">Working Days Only (Mon-Fri)</span>
                            </label>
                        )}
                    </div>
                )}
            </div>

            {/* Calendar */}
            <div className="fullcalendar-wrapper" ref={wrapperRef}>
                <FullCalendar
                    ref={calendarRef}
                    {...getCalendarOptions}
                />
                
                {/* Tooltip for event details */}
                {tooltip.visible && (
                    <div 
                        ref={tooltipRef}
                        className="event-tooltip"
                        style={{
                            position: 'fixed',
                            left: tooltip.x,
                            top: tooltip.y,
                            transform: 'translateX(-50%) translateY(-100%)',
                            zIndex: 9999
                        }}
                    >
                        <div className="event-tooltip-content">
                            <div className="tooltip-header">
                                <strong>{tooltip.title}</strong>
                            </div>
                            <div className="tooltip-body">
                                <div className="tooltip-row">
                                    <span className="tooltip-label">Start:</span>
                                    <span className="tooltip-value">{tooltip.startFormatted}</span>
                                </div>
                                {tooltip.endFormatted && (
                                    <div className="tooltip-row">
                                        <span className="tooltip-label">End:</span>
                                        <span className="tooltip-value">{tooltip.endFormatted}</span>
                                    </div>
                                )}
                                {tooltip.attr1 && (
                                    <div className="tooltip-row">
                                        <span className="tooltip-label">{tooltip.attr1Label || attributeNames.attr1}:</span>
                                        <span className="tooltip-value">{tooltip.attr1}</span>
                                    </div>
                                )}
                                {tooltip.attr2 && (
                                    <div className="tooltip-row">
                                        <span className="tooltip-label">{tooltip.attr2Label || attributeNames.attr2}:</span>
                                        <span className="tooltip-value">{tooltip.attr2}</span>
                                    </div>
                                )}
                                {tooltip.attr3 && (
                                    <div className="tooltip-row">
                                        <span className="tooltip-label">{tooltip.attr3Label || attributeNames.attr3}:</span>
                                        <span className="tooltip-value">{tooltip.attr3}</span>
                                    </div>
                                )}
                                {/* Border Color Indicator
                                {tooltip.borderColor && (
                                    <div className="tooltip-border-indicator">
                                        <div 
                                            className="tooltip-border-color"
                                            style={{ 
                                                backgroundColor: tooltip.backgroundColor,
                                                borderColor: tooltip.borderColor
                                            }}
                                        />
                                        <span className="tooltip-border-label">
                                            Border: {tooltip.borderColor}
                                        </span>
                                    </div>
                                )} */}
                            </div>
                            <div className="tooltip-arrow"></div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
