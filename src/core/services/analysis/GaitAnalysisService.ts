import {
  FilesetResolver,
  PoseLandmarker
} from "@mediapipe/tasks-vision";
import {
  average,
  calculateAngle,
  clamp,
  distance2D,
  type Point2D
} from "@/core/utils/angleUtils";

export type Landmark = Point2D & {
  z?: number;
  visibility?: number;
};

type PoseLandmarkerInstance = InstanceType<typeof PoseLandmarker>;

type PoseResult = {
  landmarks?: Array<
    Array<{
      x: number;
      y: number;
      z?: number;
      visibility?: number;
    }>
  >;
};

type BasePreview = {
  gaitSpeed: number;
  cadence: number;
  stepLength: number;
  balance: number;
  leftKneeAngle: number;
  rightKneeAngle: number;
  leftHipAngle: number;
  rightHipAngle: number;
  leftAnkleAngle: number;
  rightAnkleAngle: number;
  pelvicSymmetry: number;
  confidence: number;
};

type TemporalSample = {
  timeSec: number;
  landmarks: Landmark[];
  preview: BasePreview;
  heelDistance: number;
  footMidX: number;
};

export type GaitClinicalFlag = {
  id: string;
  title: string;
  description: string;
  severity: "low" | "moderate" | "high";
};

export type GaitAnalysisPreview = BasePreview & {
  flags: GaitClinicalFlag[];
  landmarks?: Landmark[];
};

type AnalyzeVideoClipOptions = {
  frameCount?: number;
  startRatio?: number;
  endRatio?: number;
};

function safeLandmark(landmark: unknown): Landmark | null {
  if (!landmark || typeof landmark !== "object") {
    return null;
  }

  const record = landmark as Record<string, unknown>;
  const x = Number(record.x);
  const y = Number(record.y);

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }

  return {
    x,
    y,
    z: Number.isFinite(Number(record.z)) ? Number(record.z) : undefined,
    visibility: Number.isFinite(Number(record.visibility))
      ? Number(record.visibility)
      : undefined
  };
}

function buildFlags(result: BasePreview): GaitClinicalFlag[] {
  const flags: GaitClinicalFlag[] = [];

  if (result.balance <= 55) {
    flags.push({
      id: "balance",
      title: "Reduced balance control",
      description:
        "The posture symmetry suggests reduced balance stability and increased need for close clinical follow-up.",
      severity: "high"
    });
  } else if (result.balance <= 70) {
    flags.push({
      id: "balance",
      title: "Moderate balance asymmetry",
      description:
        "The posture symmetry suggests moderate balance deviation that should be monitored clinically.",
      severity: "moderate"
    });
  }

  if (result.stepLength <= 0.28) {
    flags.push({
      id: "step-length",
      title: "Short step pattern",
      description:
        "The lower-limb separation suggests a shorter step pattern across the analyzed clip.",
      severity: "moderate"
    });
  }

  const kneeAsymmetry = Math.abs(result.leftKneeAngle - result.rightKneeAngle);
  if (kneeAsymmetry >= 15) {
    flags.push({
      id: "knee-asymmetry",
      title: "Knee angle asymmetry",
      description:
        "There is visible side-to-side asymmetry between left and right knee angles.",
      severity: kneeAsymmetry >= 25 ? "high" : "moderate"
    });
  }

  if (result.gaitSpeed <= 0.75) {
    flags.push({
      id: "gait-speed",
      title: "Lower gait speed estimate",
      description:
        "The clip-based estimate indicates slower forward progression and may support closer clinical review.",
      severity: "moderate"
    });
  }

  if (flags.length === 0) {
    flags.push({
      id: "stable",
      title: "No major alert in preview",
      description:
        "The analyzed clip does not show a strong abnormality signal.",
      severity: "low"
    });
  }

  return flags;
}

function round(value: number, decimals = 2): number {
  return Number(value.toFixed(decimals));
}

function averageNumbers(values: number[], fallback = 0, decimals = 2): number {
  if (!values.length) return fallback;
  return round(values.reduce((sum, value) => sum + value, 0) / values.length, decimals);
}

function clampRatio(value: number): number {
  return clamp(value, 0, 1);
}

export class GaitAnalysisService {
  private landmarker: PoseLandmarkerInstance | null = null;
  private lastTimestampMs = 0;

  private async getLandmarker(): Promise<PoseLandmarkerInstance> {
    if (this.landmarker) {
      return this.landmarker;
    }

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"
      },
      runningMode: "VIDEO",
      numPoses: 1
    });

    this.landmarker = landmarker;
    return landmarker;
  }

  private getStrictlyIncreasingTimestamp(video: HTMLVideoElement): number {
    const rawVideoTimestamp = Math.floor(video.currentTime * 1000);

    if (!Number.isFinite(rawVideoTimestamp) || rawVideoTimestamp < 0) {
      this.lastTimestampMs += 1;
      return this.lastTimestampMs;
    }

    const nextTimestamp = Math.max(rawVideoTimestamp, this.lastTimestampMs + 1);
    this.lastTimestampMs = nextTimestamp;

    return nextTimestamp;
  }

  private extractLandmarks(rawResult: PoseResult): Landmark[] {
    const firstPose = Array.isArray(rawResult.landmarks) ? rawResult.landmarks[0] : undefined;

    return Array.isArray(firstPose)
      ? firstPose
          .map((item: unknown) => safeLandmark(item))
          .filter((item): item is Landmark => item !== null)
      : [];
  }

  private buildBasePreviewFromLandmarks(landmarks: Landmark[]): BasePreview {
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftHip = landmarks[23];
    const rightHip = landmarks[24];
    const leftKnee = landmarks[25];
    const rightKnee = landmarks[26];
    const leftAnkle = landmarks[27];
    const rightAnkle = landmarks[28];
    const leftHeel = landmarks[29];
    const rightHeel = landmarks[30];
    const leftFootIndex = landmarks[31];
    const rightFootIndex = landmarks[32];

    if (
      !leftShoulder ||
      !rightShoulder ||
      !leftHip ||
      !rightHip ||
      !leftKnee ||
      !rightKnee ||
      !leftAnkle ||
      !rightAnkle ||
      !leftHeel ||
      !rightHeel ||
      !leftFootIndex ||
      !rightFootIndex
    ) {
      throw new Error(
        "Pose landmarks were not detected clearly. Use a clearer walking frame and try again."
      );
    }

    const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);

    const leftHipAngle = calculateAngle(leftShoulder, leftHip, leftKnee);
    const rightHipAngle = calculateAngle(rightShoulder, rightHip, rightKnee);

    const leftAnkleAngle = calculateAngle(leftKnee, leftAnkle, leftFootIndex);
    const rightAnkleAngle = calculateAngle(rightKnee, rightAnkle, rightFootIndex);

    const strideProxy = distance2D(leftHeel, rightHeel);
    const footProgressionProxy = distance2D(leftFootIndex, rightFootIndex);
    const shoulderTilt = Math.abs(leftShoulder.y - rightShoulder.y);
    const hipTilt = Math.abs(leftHip.y - rightHip.y);
    const centerHipY = average([leftHip.y, rightHip.y]);
    const centerShoulderY = average([leftShoulder.y, rightShoulder.y]);
    const trunkHeight = Math.abs(centerHipY - centerShoulderY);

    const stepLength = round(clamp(strideProxy * 2.2, 0.15, 1.4), 2);
    const gaitSpeed = round(clamp(0.35 + strideProxy * 2.0, 0.2, 1.8), 2);
    const cadence = Math.round(clamp(72 + footProgressionProxy * 150, 60, 135));
    const pelvicSymmetry = round(clamp(100 - hipTilt * 250, 0, 100), 0);
    const balance = round(
      clamp(
        100 - ((shoulderTilt * 180) + (hipTilt * 220) + (trunkHeight < 0.08 ? 8 : 0)),
        0,
        100
      ),
      0
    );

    const confidenceSamples = [
      leftShoulder.visibility ?? 0.5,
      rightShoulder.visibility ?? 0.5,
      leftHip.visibility ?? 0.5,
      rightHip.visibility ?? 0.5,
      leftKnee.visibility ?? 0.5,
      rightKnee.visibility ?? 0.5,
      leftAnkle.visibility ?? 0.5,
      rightAnkle.visibility ?? 0.5
    ];

    const confidence = round(average(confidenceSamples) * 100, 0);

    return {
      gaitSpeed,
      cadence,
      stepLength,
      balance,
      leftKneeAngle,
      rightKneeAngle,
      leftHipAngle,
      rightHipAngle,
      leftAnkleAngle,
      rightAnkleAngle,
      pelvicSymmetry,
      confidence
    };
  }

  private detectStepPeaks(samples: TemporalSample[]): number[] {
    if (samples.length < 3) return [];

    const distances = samples.map((sample) => sample.heelDistance);
    const avgDistance = averageNumbers(distances);
    const maxDistance = Math.max(...distances);
    const dynamicThreshold = avgDistance + (maxDistance - avgDistance) * 0.15;

    const peaks: number[] = [];

    for (let index = 1; index < distances.length - 1; index += 1) {
      const prev = distances[index - 1];
      const current = distances[index];
      const next = distances[index + 1];

      if (current >= prev && current >= next && current >= dynamicThreshold) {
        peaks.push(index);
      }
    }

    return peaks;
  }

  private buildTemporalPreview(samples: TemporalSample[]): GaitAnalysisPreview {
    if (!samples.length) {
      throw new Error("No usable gait samples were extracted from the selected clip.");
    }

    const gaitSpeedProxy = averageNumbers(samples.map((sample) => sample.preview.gaitSpeed), 0.6);
    const stepLength = averageNumbers(samples.map((sample) => sample.preview.stepLength), 0.3);
    const balance = round(averageNumbers(samples.map((sample) => sample.preview.balance), 60, 0), 0);
    const confidence = round(
      averageNumbers(samples.map((sample) => sample.preview.confidence), 50, 0),
      0
    );

    const durationSec = Math.max(
      0.1,
      samples[samples.length - 1].timeSec - samples[0].timeSec
    );

    const peaks = this.detectStepPeaks(samples);
    let cadence = averageNumbers(samples.map((sample) => sample.preview.cadence), 90, 0);

    if (peaks.length >= 2) {
      const stepsPerSecond = peaks.length / durationSec;
      cadence = round(clamp(stepsPerSecond * 60, 60, 135), 0);
    }

    const startFootMidX = samples[0].footMidX;
    const endFootMidX = samples[samples.length - 1].footMidX;
    const travelPerSecond = Math.abs(endFootMidX - startFootMidX) / durationSec;

    const gaitSpeed = round(
      clamp((travelPerSecond * 1.8) + (stepLength * 0.45) + (cadence / 300), 0.2, 1.8),
      2
    );

    const leftKneeAngle = averageNumbers(samples.map((sample) => sample.preview.leftKneeAngle));
    const rightKneeAngle = averageNumbers(samples.map((sample) => sample.preview.rightKneeAngle));
    const leftHipAngle = averageNumbers(samples.map((sample) => sample.preview.leftHipAngle));
    const rightHipAngle = averageNumbers(samples.map((sample) => sample.preview.rightHipAngle));
    const leftAnkleAngle = averageNumbers(samples.map((sample) => sample.preview.leftAnkleAngle));
    const rightAnkleAngle = averageNumbers(samples.map((sample) => sample.preview.rightAnkleAngle));
    const pelvicSymmetry = round(
      averageNumbers(samples.map((sample) => sample.preview.pelvicSymmetry), 70, 0),
      0
    );

    const bestLandmarks =
      [...samples].sort((a, b) => b.preview.confidence - a.preview.confidence)[0]?.landmarks ?? [];

    const previewWithoutFlags: BasePreview = {
      gaitSpeed: Math.max(gaitSpeed, gaitSpeedProxy * 0.7),
      cadence,
      stepLength,
      balance,
      leftKneeAngle,
      rightKneeAngle,
      leftHipAngle,
      rightHipAngle,
      leftAnkleAngle,
      rightAnkleAngle,
      pelvicSymmetry,
      confidence
    };

    return {
      ...previewWithoutFlags,
      flags: buildFlags(previewWithoutFlags),
      landmarks: bestLandmarks
    };
  }

  resetTimestamp(): void {
    this.lastTimestampMs = 0;
  }

  async analyzeVideoFrame(video: HTMLVideoElement): Promise<GaitAnalysisPreview> {
    const landmarker = await this.getLandmarker();
    const timestampMs = this.getStrictlyIncreasingTimestamp(video);

    const rawResult = landmarker.detectForVideo(video, timestampMs) as PoseResult;
    const landmarks = this.extractLandmarks(rawResult);
    const previewWithoutFlags = this.buildBasePreviewFromLandmarks(landmarks);

    return {
      ...previewWithoutFlags,
      flags: buildFlags(previewWithoutFlags),
      landmarks
    };
  }

  async analyzeVideoClip(
    video: HTMLVideoElement,
    options: AnalyzeVideoClipOptions = {}
  ): Promise<GaitAnalysisPreview> {
    const landmarker = await this.getLandmarker();

    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      throw new Error("The selected video is not ready for clip analysis.");
    }

    const frameCount = Math.max(5, options.frameCount ?? 7);
    const startRatio = clampRatio(options.startRatio ?? 0.15);
    const endRatio = clampRatio(options.endRatio ?? 0.85);

    const safeStartRatio = Math.min(startRatio, endRatio - 0.05);
    const safeEndRatio = Math.max(endRatio, safeStartRatio + 0.05);

    const startTime = video.duration * safeStartRatio;
    const endTime = video.duration * safeEndRatio;
    const stepSize = frameCount > 1 ? (endTime - startTime) / (frameCount - 1) : 0;

    const originalTime = video.currentTime;
    const samples: TemporalSample[] = [];

    for (let index = 0; index < frameCount; index += 1) {
      const targetTime = Math.min(endTime, startTime + stepSize * index);

      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener("seeked", onSeeked);
          resolve();
        };

        video.addEventListener("seeked", onSeeked);
        video.currentTime = targetTime;
      });

      const timestampMs = this.getStrictlyIncreasingTimestamp(video);
      const rawResult = landmarker.detectForVideo(video, timestampMs) as PoseResult;
      const landmarks = this.extractLandmarks(rawResult);

      try {
        const preview = this.buildBasePreviewFromLandmarks(landmarks);
        const leftHeel = landmarks[29];
        const rightHeel = landmarks[30];
        const leftFootIndex = landmarks[31];
        const rightFootIndex = landmarks[32];

        if (!leftHeel || !rightHeel || !leftFootIndex || !rightFootIndex) {
          continue;
        }

        samples.push({
          timeSec: targetTime,
          landmarks,
          preview,
          heelDistance: distance2D(leftHeel, rightHeel),
          footMidX: average([leftFootIndex.x, rightFootIndex.x])
        });
      } catch {
        continue;
      }
    }

    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        video.removeEventListener("seeked", onSeeked);
        resolve();
      };

      video.addEventListener("seeked", onSeeked);
      video.currentTime = originalTime;
    });

    if (!samples.length) {
      throw new Error(
        "Pose landmarks were not detected clearly across the selected clip. Use a clearer walking video and try again."
      );
    }

    return this.buildTemporalPreview(samples);
  }

  getPriorityFromPreview(preview: GaitAnalysisPreview): "low" | "moderate" | "high" {
    if (preview.balance <= 55) return "high";
    if (preview.balance <= 70) return "moderate";
    return "low";
  }
}

export const gaitAnalysisService = new GaitAnalysisService();