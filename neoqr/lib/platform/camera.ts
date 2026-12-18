/**
 * Platform-agnostic Camera abstraction.
 * Web uses navigator.mediaDevices.getUserMedia; Capacitor can swap in @capacitor/camera or MLKit.
 */
export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

export async function requestCameraStream(
  deviceId?: string
): Promise<{ stream?: MediaStream; error?: string }> {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    !navigator.mediaDevices.getUserMedia
  ) {
    return {
      error: "Camera API is unavailable. Ensure you are using HTTPS or localhost.",
    };
  }

  try {
    const constraints: MediaStreamConstraints = {
      video: deviceId
        ? { deviceId: { exact: deviceId } }
        : { facingMode: { ideal: "environment" } },
      audio: false,
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    return { stream };
  } catch (err) {
    if (err instanceof DOMException) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        return { error: "Camera permission was denied. Please allow camera access in browser settings." };
      }
      if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        return { error: "No camera device was detected on this device." };
      }
      if (err.name === "NotReadableError") {
        return { error: "Camera is currently in use by another application." };
      }
    }
    return {
      error: err instanceof Error ? err.message : "Could not access camera.",
    };
  }
}

export async function listVideoCameras(): Promise<CameraDeviceInfo[]> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
    return [];
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices
      .filter((d) => d.kind === "videoinput")
      .map((d, idx) => ({
        deviceId: d.deviceId,
        label: d.label || `Camera ${idx + 1}`,
      }));
  } catch {
    return [];
  }
}

export function stopCameraStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}
