import type { CameraFeed, DensityHotspot, PlatformWithPrediction } from '../types/railway';

/**
 * Vision / CCTV Integration Adapter Interface
 *
 * Currently backed by a deterministic demo simulation so the UI can display
 * representative camera panels without any live RTSP or computer-vision backend.
 * Future integration: implement `VisionProvider` using an ONNX/YOLO/Edge-CV
 * stream endpoint and swap out `SimulatedVisionProvider`.
 */
export interface VisionProvider {
  readonly mode: 'DEMO_SIMULATION' | 'LIVE_CV';
  getCameraFeeds(
    platforms: PlatformWithPrediction[],
    tickLabel: string,
  ): CameraFeed[];
}

function buildSimulatedHotspots(
  occupancyPercent: number,
  seedOffset: number,
): DensityHotspot[] {
  const zoneCount = occupancyPercent >= 80 ? 5 : occupancyPercent >= 55 ? 4 : 3;
  const baseIntensity: DensityHotspot['intensity'] =
    occupancyPercent >= 80
      ? 'high'
      : occupancyPercent >= 55
        ? 'moderate'
        : 'low';

  const anchors = [
    { x: 22, y: 54 },
    { x: 46, y: 48 },
    { x: 68, y: 58 },
    { x: 34, y: 66 },
    { x: 78, y: 44 },
  ];

  return anchors.slice(0, zoneCount).map((anchor, index) => ({
    id: `zone-${seedOffset}-${index}`,
    x: anchor.x + ((seedOffset * 3 + index * 5) % 7) - 3,
    y: anchor.y + ((seedOffset * 2 + index * 3) % 5) - 2,
    radius: occupancyPercent >= 80 ? 18 : occupancyPercent >= 55 ? 14 : 11,
    intensity:
      index === 0 && occupancyPercent >= 60 ? 'high' : baseIntensity,
  }));
}

export const simulatedVisionProvider: VisionProvider = {
  mode: 'DEMO_SIMULATION',
  getCameraFeeds(platforms, tickLabel) {
    return platforms.map(({ input, prediction }, index) => ({
      cameraId: `CAM-P${input.platformNumber}-0${index + 1}`,
      platformId: input.id,
      platformNumber: input.platformNumber,
      zoneLabel: `${input.sector} Concourse & Edge`,
      status: 'Simulated Stream',
      lastUpdated: tickLabel,
      simulatedCount: input.currentPassengers,
      isDemoSimulation: true,
      hotspots: buildSimulatedHotspots(
        prediction.currentOccupancyPercent,
        input.platformNumber,
      ),
    }));
  },
};
