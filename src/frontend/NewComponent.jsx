import React, { useEffect } from "react";
import HolidayCalendar from "./components/HolidayCalendar";
import "./holiday.css";

function NewComponent(props) {
  useEffect(() => {
    /**
     * Notify HyperDart platform that this component is ready.
     */
    if (props?.messageHandlers?.componentLoaded) {
      props.messageHandlers.componentLoaded();
    }
  }, [props?.messageHandlers]);

  // Default fallback searchData if running standalone without prop
  const searchData = props?.searchData || {
    query: "Is December 25 a holiday in UK 2026",
    entities: [
      {
        word: "United Kingdom",
        collectionType: "HD_LOCATION",
        entityType: "LOCATION",
        entityInfo: {
          geo: {
            country: "United Kingdom",
            countryCode: "GB"
          },
          hdLabel: "United Kingdom"
        }
      }
    ]
  };

  return (
    <HolidayCalendar
      searchData={searchData}
      format={props?.format || searchData?.suggestedPlace || 'mainline'}
      theme={props?.theme || 'light'}
      onLoaded={() => {
        if (props?.messageHandlers?.componentLoaded) {
          props.messageHandlers.componentLoaded();
        }
      }}
    />
  );
}

export default NewComponent;