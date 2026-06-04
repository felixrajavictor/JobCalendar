import { ReactElement, createElement } from "react";
// import { HelloWorldSample } from "./components/HelloWorldSample";
import { JobCalendarPreviewProps } from "../typings/JobCalendarProps";
 
export function preview(props: JobCalendarPreviewProps): ReactElement {
    return (
        <div className="job-calendar-container">
            <div className="job-calendar-toolbar">
                <div className="toolbar-left">
                    {props.enableSearch && (
                        <div className="search-container">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search..."
                                disabled
                            />
                        </div>
                    )}
                </div>
                <div className="toolbar-right">
                    <label className="working-days-toggle">
                        <input type="checkbox" disabled />
                        <span className="toggle-label">Working Days Only (Mon-Fri)</span>
                    </label>
                </div>
            </div>
            </div>
    );
}
 
export function getPreviewCss(): string {
    return require("./ui/JobCalendar.css");
}