import { StyleSheet, View } from "react-native";

import { AppText } from "@/src/components/common";
import { Theme } from "@/src/constants/theme";
import type { TimelineStep } from "@/src/utils/incident-tracking";

export function IncidentTimeline({ steps: timelineSteps }: { steps: TimelineStep[] }) {
  return (
    <View style={styles.timeline}>
      {timelineSteps.map((step, idx) => (
        <View key={step.key} style={styles.timelineItem}>
          <View style={styles.timelineRail}>
            <View
              style={[
                styles.timelineDot,
                step.done ? styles.timelineDotDone : styles.timelineDotPending,
              ]}
            />
            {idx < timelineSteps.length - 1 ? (
              <View
                style={[
                  styles.timelineLine,
                  step.done ? styles.timelineLineDone : styles.timelineLinePending,
                ]}
              />
            ) : null}
          </View>
          <View style={styles.timelineCopy}>
            <AppText
              style={!step.done ? styles.pendingLabel : undefined}
              variant="bodyStrong"
            >
              {step.label}
            </AppText>
            <AppText tone="muted" variant="caption">
              {step.detail}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  timeline: {
    gap: 4,
    marginTop: 4,
  },
  timelineItem: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
    minHeight: 42,
  },
  timelineRail: {
    alignItems: "center",
    width: 14,
  },
  timelineDot: {
    borderRadius: 6,
    height: 11,
    marginTop: 4,
    width: 11,
  },
  timelineDotDone: {
    backgroundColor: Theme.colors.success,
  },
  timelineDotPending: {
    backgroundColor: Theme.colors.border,
  },
  timelineLine: {
    flex: 1,
    marginVertical: 2,
    width: 2,
  },
  timelineLineDone: {
    backgroundColor: Theme.colors.success,
  },
  timelineLinePending: {
    backgroundColor: Theme.colors.border,
  },
  timelineCopy: {
    flex: 1,
    paddingBottom: 8,
  },
  pendingLabel: {
    color: Theme.colors.textTertiary,
  },
});
