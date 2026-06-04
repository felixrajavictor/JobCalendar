/**
 * This file was generated from JobCalendar.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { CSSProperties } from "react";
import { ListValue, Option, ListActionValue, ListAttributeValue } from "mendix";

export type DefaultViewEnum = "day" | "week" | "month";

export interface JobCalendarContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    dataSource: ListValue;
    titleAttribute: ListAttributeValue<string>;
    startDateAttribute: ListAttributeValue<Date>;
    endDateAttribute: ListAttributeValue<Date>;
    colorAttribute: ListAttributeValue<string>;
    BorderColorAttribute: ListAttributeValue<string>;
    attribute1?: ListAttributeValue<string>;
    attribute2?: ListAttributeValue<string>;
    attribute3?: ListAttributeValue<string>;
    attrib1Disp: string;
    attrib2Disp: string;
    attrib3Disp: string;
    defaultView: DefaultViewEnum;
    workdaysfilter: boolean;
    workdaystoggle: boolean;
    enableSearch: boolean;
    enableResize: boolean;
    enableDragAndDrop: boolean;
    showWorkingDaysOnly: boolean;
    showDateRange: boolean;
    onEventClick?: ListActionValue;
    onEventDrop?: ListActionValue<{ NewStartDate: Option<Date>; NewEndDate: Option<Date> }>;
    onEventResize?: ListActionValue<{ NewStartDate: Option<Date>; NewEndDate: Option<Date> }>;
}

export interface JobCalendarPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    dataSource: {} | { caption: string } | { type: string } | null;
    titleAttribute: string;
    startDateAttribute: string;
    endDateAttribute: string;
    colorAttribute: string;
    BorderColorAttribute: string;
    attribute1: string;
    attribute2: string;
    attribute3: string;
    attrib1Disp: string;
    attrib2Disp: string;
    attrib3Disp: string;
    defaultView: DefaultViewEnum;
    workdaysfilter: boolean;
    workdaystoggle: boolean;
    enableSearch: boolean;
    enableResize: boolean;
    enableDragAndDrop: boolean;
    showWorkingDaysOnly: boolean;
    showDateRange: boolean;
    onEventClick: {} | null;
    onEventDrop: {} | null;
    onEventResize: {} | null;
}
