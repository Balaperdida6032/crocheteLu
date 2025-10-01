"use client";

import { PageViewTracker } from "./page-view-tracker";
import { InteractionTracker } from "./interaction-tracker";

export function AnalyticsProvider() {
  return (
    <>
      <PageViewTracker />
      <InteractionTracker />
    </>
  );
}
